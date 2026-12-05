// Users in a JSON file (the default when DATABASE_URL is not set). Same interface as pgUsers.js.
import { jsonFile } from '../jsonFile.js'
const f = jsonFile('users.json')
export const conflict = (what) => Object.assign(new Error(what === 'email' ? 'That email is already registered.' : 'That username is taken.'),
  { status: 409, fields: { [what]: what === 'email' ? 'Already registered. Try logging in.' : 'Username is taken.' } })
export const notFound = () => Object.assign(new Error('User not found.'), { status: 404 })
export default {
  list: () => f.read(),
  listAlarmUsers: async () => (await f.read()).filter(u => u.settings?.alarm?.enabled === true),
  getById: async (id) => (await f.read()).find(u => u.id === id),
  getByEmail: async (email) => (await f.read()).find(u => u.email === email),
  getByUsername: async (lower) => (await f.read()).find(u => u.username.toLowerCase() === lower),
  insert: (doc) => f.lock(async () => {
    const all = await f.read()
    if (all.some(u => u.email === doc.email)) throw conflict('email')
    if (all.some(u => u.username.toLowerCase() === doc.username.toLowerCase())) throw conflict('username')
    all.push(doc); await f.write(all); return doc
  }),
  // fn changes the user in place. If fn throws, nothing is saved.
  mutate: (id, fn) => f.lock(async () => {
    const all = await f.read(); const u = all.find(x => x.id === id); if (!u) throw notFound()
    const out = fn(u); await f.write(all); return out
  }),
}

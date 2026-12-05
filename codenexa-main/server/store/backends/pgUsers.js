// Users in PostgreSQL (used when DATABASE_URL is set). Same interface as jsonUsers.js.
import { query, withTx } from '../../db/pool.js'
import { conflict, notFound } from './jsonUsers.js'
const docs = (r) => r.rows.map(x => x.doc)
export default {
  list: async () => docs(await query('SELECT doc FROM users ORDER BY created_at')),
  listAlarmUsers: async () => docs(await query(`SELECT doc FROM users WHERE doc #>> '{settings,alarm,enabled}' = 'true'`)),
  getById: async (id) => (await query('SELECT doc FROM users WHERE id = $1', [id])).rows[0]?.doc,
  getByEmail: async (email) => (await query('SELECT doc FROM users WHERE email = $1', [email])).rows[0]?.doc,
  getByUsername: async (lower) => (await query('SELECT doc FROM users WHERE username_lower = $1', [lower])).rows[0]?.doc,
  insert: async (doc) => {
    try { await query('INSERT INTO users (id, email, username_lower, created_at, doc) VALUES ($1, $2, $3, $4, $5)', [doc.id, doc.email, doc.username.toLowerCase(), doc.createdAt, doc]); return doc }
    catch (e) { if (e.code === '23505') throw conflict(String(e.constraint || '').includes('email') ? 'email' : 'username'); throw e }
  },
  // The row is locked (FOR UPDATE) while fn changes it, so two requests can never overwrite each other.
  mutate: (id, fn) => withTx(async (c) => {
    const r = await c.query('SELECT doc FROM users WHERE id = $1 FOR UPDATE', [id]); if (!r.rows[0]) throw notFound()
    const doc = r.rows[0].doc; const out = fn(doc); await c.query('UPDATE users SET doc = $2 WHERE id = $1', [id, doc]); return out
  }),
}

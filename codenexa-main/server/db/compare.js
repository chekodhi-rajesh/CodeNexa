// Compares one account in users.json with the same account in PostgreSQL. Pure and read-only.
// It reports only the NAMES of fields that differ, never their values, so passwords and emails are never shown.
const sortKeys = (v) => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : v
const same = (a, b) => JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b))
export function compareUser(fromJson, fromDb) {
  if (!fromDb) return ['not found in the database']
  const problems = ['id', 'username', 'email', 'passwordHash', 'createdAt', 'progress', 'settings', 'interview', 'pushSubscriptions'].filter(f => !same(fromJson[f], fromDb[f])).map(f => `${f} differs`)
  if (!problems.length && !same(fromJson, fromDb)) problems.push('another field differs')
  return problems
}
// Harmless summary to eyeball: no secrets.
export const describeUser = (u) => ({ xp: u.progress?.xp ?? 0, daysCompleted: Object.values(u.progress?.days || {}).filter(d => d.completed).length })

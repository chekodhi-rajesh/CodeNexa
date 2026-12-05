// Usage: npm run db:verify
// Read-only check: compares every account in server/data/users.json with PostgreSQL and prints PASS or FAIL for each.
// Prints usernames, XP and day counts only (never passwords, hashes or emails). Run it right after the import, before you use the app.
import '../loadEnv.js'
import { jsonFile } from '../store/jsonFile.js'
import { getPool } from './pool.js'
import { compareUser, describeUser } from './compare.js'
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is not set. Put it in server/.env first.'); process.exit(1) }
const jsonUsers = await jsonFile('users.json').read()
const pool = await getPool()
try {
  const dbUsers = new Map((await pool.query('SELECT doc FROM users')).rows.map(r => [r.doc.id, r.doc]))
  let failed = 0
  for (const u of jsonUsers) {
    const problems = compareUser(u, dbUsers.get(u.id)), s = describeUser(u)
    if (problems.length) failed++
    console.log(`${problems.length ? 'FAIL' : 'PASS'}  ${u.username}  (XP ${s.xp}, ${s.daysCompleted} days completed)${problems.length ? '  -> ' + problems.join(', ') : ''}`)
  }
  const jsonIds = new Set(jsonUsers.map(u => u.id)), onlyInDb = [...dbUsers.keys()].filter(id => !jsonIds.has(id)).length
  console.log(`\nAccounts in users.json: ${jsonUsers.length}. Accounts in PostgreSQL: ${dbUsers.size}${onlyInDb ? ` (${onlyInDb} created after the import)` : ''}.`)
  console.log(failed ? `RESULT: ${failed} account(s) do NOT match. Do not use the database yet.` : 'RESULT: every account in users.json is in PostgreSQL and identical.')
  process.exitCode = failed ? 1 : 0
} finally { await pool.end() }

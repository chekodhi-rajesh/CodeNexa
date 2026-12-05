import '../loadEnv.js'
// Usage:  DATABASE_URL=postgres://... node db/migrate.js [--import-users]
// Creates the tables. With --import-users it copies the accounts from server/data/users.json into PostgreSQL.
// It never deletes or changes users.json, and accounts that already exist in the database are skipped.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPool } from './pool.js'
if (!process.env.DATABASE_URL) { console.error('Set DATABASE_URL first, for example: postgres://user:password@localhost:5432/codenexa'); process.exit(1) }
const pool = await getPool()
try {
  await pool.query(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'schema.sql'), 'utf8'))
  console.log('Database tables are ready.')
  if (process.argv.includes('--import-users')) {
    const { jsonFile } = await import('../store/jsonFile.js'); const users = await jsonFile('users.json').read(); let added = 0, skipped = 0
    for (const u of users) {
      const r = await pool.query('INSERT INTO users (id, email, username_lower, created_at, doc) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING',
        [u.id, u.email, u.username.toLowerCase(), u.createdAt || new Date().toISOString(), u]); r.rowCount ? added++ : skipped++
    }
    console.log(`Imported ${added} account(s), skipped ${skipped} that already existed. users.json was not changed.`)
  }
} finally { await pool.end() }

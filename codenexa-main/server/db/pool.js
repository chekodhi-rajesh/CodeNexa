// PostgreSQL connection pool. The "pg" package is loaded only when DATABASE_URL is set.
let pool = null
export async function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
    const { default: pg } = await import('pg')
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: Number(process.env.DATABASE_POOL_MAX) || 10,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined })
    pool.on('error', (e) => console.error('[db] idle connection error:', e.message))
  }
  return pool
}
export const setPoolForTests = (p) => { pool = p }
export const query = async (text, params) => (await getPool()).query(text, params)
// Runs fn(client) inside one transaction: everything is saved together, or nothing is.
export async function withTx(fn) {
  const client = await (await getPool()).connect()
  try { await client.query('BEGIN'); const out = await fn(client); await client.query('COMMIT'); return out }
  catch (e) { try { await client.query('ROLLBACK') } catch { /* connection already gone */ } throw e }
  finally { client.release() }
}

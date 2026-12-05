// Picks the storage: PostgreSQL when DATABASE_URL is set, otherwise the JSON file.
const impl = process.env.DATABASE_URL ? await import('./resetStore.pg.js') : await import('./resetStore.json.js')
export const { create, consume, TTL_MS } = impl

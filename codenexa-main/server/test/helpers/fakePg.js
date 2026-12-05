// A tiny in-memory stand-in for PostgreSQL that understands only the statements pgUsers.js and resetStore.pg.js send.
// It checks the JavaScript side (parameter order, transactions, row locking, JSONB copying). It cannot prove the SQL itself is valid.
export function makeFakePg() {
  const users = new Map(), tokens = new Map(), locks = new Map()   // locks: user id -> promise chain emulating FOR UPDATE
  const clientQuery = (held) => async (text, params = []) => {
    const t = text.replace(/\s+/g, ' ').trim()
    if (t === 'BEGIN') return { rows: [] }
    if (t === 'COMMIT' || t === 'ROLLBACK') { for (const release of held.splice(0)) release(); return { rows: [] } }
    if (t.startsWith('INSERT INTO users')) {
      const [id, email, lower, created, doc] = params
      for (const u of users.values()) {
        if (u.email === email) throw Object.assign(new Error('duplicate'), { code: '23505', constraint: 'users_email_key' })
        if (u.lower === lower) throw Object.assign(new Error('duplicate'), { code: '23505', constraint: 'users_username_lower_key' })
      }
      users.set(id, { id, email, lower, created, doc: JSON.stringify(doc) }); return { rows: [], rowCount: 1 }
    }
    if (t.startsWith('SELECT doc FROM users WHERE id = $1 FOR UPDATE')) {
      const id = params[0]; const prev = locks.get(id) || Promise.resolve(); let release; const mine = new Promise(r => { release = r })
      locks.set(id, prev.then(() => mine)); await prev; held.push(release)
      const u = users.get(id); return { rows: u ? [{ doc: JSON.parse(u.doc) }] : [] }
    }
    if (t.startsWith('UPDATE users SET doc = $2 WHERE id = $1')) { users.get(params[0]).doc = JSON.stringify(params[1]); return { rows: [], rowCount: 1 } }
    const pick = (f) => ({ rows: [...users.values()].filter(f).map(u => ({ doc: JSON.parse(u.doc) })) })
    if (t.startsWith('SELECT doc FROM users WHERE id = $1')) return pick(u => u.id === params[0])
    if (t.startsWith('SELECT doc FROM users WHERE email = $1')) return pick(u => u.email === params[0])
    if (t.startsWith('SELECT doc FROM users WHERE username_lower = $1')) return pick(u => u.lower === params[0])
    if (t.startsWith("SELECT doc FROM users WHERE doc #>> '{settings,alarm,enabled}'")) return pick(u => JSON.parse(u.doc).settings?.alarm?.enabled === true)
    if (t.startsWith('SELECT doc FROM users ORDER BY')) return pick(() => true)
    if (t.startsWith('DELETE FROM reset_tokens WHERE user_id = $1 OR expires_at <= $2')) { for (const [h, r] of tokens) if (r.user_id === params[0] || r.expires_at <= params[1]) tokens.delete(h); return { rows: [] } }
    if (t.startsWith('INSERT INTO reset_tokens')) { tokens.set(params[0], { user_id: params[1], expires_at: params[2] }); return { rows: [] } }
    if (t.startsWith('DELETE FROM reset_tokens WHERE hash = $1 RETURNING')) { const r = tokens.get(params[0]); tokens.delete(params[0]); return { rows: r ? [r] : [] } }
    if (t.startsWith('DELETE FROM reset_tokens WHERE user_id = $1')) { for (const [h, r] of tokens) if (r.user_id === params[0]) tokens.delete(h); return { rows: [] } }
    throw new Error('fakePg does not understand: ' + t)
  }
  return { users, tokens, query: clientQuery([]), connect: async () => { const held = []; return { query: clientQuery(held), release() { for (const r of held.splice(0)) r() } } } }
}

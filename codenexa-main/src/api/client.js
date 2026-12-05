// One place for all API calls. Sends the session cookie automatically.
const DOWN = 'Cannot reach the CodeNexa API. Start it in a second terminal with: cd server && npm run dev'
export async function api(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch('/api' + path, { method, credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  } catch { throw Object.assign(new Error(DOWN), { fields: {} }) }
  const text = await res.text(); let data = {}
  try { data = JSON.parse(text) } catch { /* not JSON */ }
  if (!res.ok) {
    // The dev proxy answers 5xx with an empty body when the API is not running.
    if (res.status >= 500 && !data.error) throw Object.assign(new Error(DOWN), { status: res.status, fields: {} })
    throw Object.assign(new Error(data.error || 'Something went wrong. Try again.'), { status: res.status, fields: data.fields || {}, code: data.code })
  }
  return data
}

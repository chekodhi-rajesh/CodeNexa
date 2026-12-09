// One place for all API calls. Sends the session cookie automatically.
const DOWN = 'Unable to reach the server right now. Please try again in a moment.'
export async function api(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch('/api' + path, { method, credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  } catch { throw Object.assign(new Error(DOWN), { code: 'API_DOWN', fields: {} }) }
  const text = await res.text(); let data = {}
  try { data = JSON.parse(text) } catch { /* not JSON */ }
  if (!res.ok) {
    // The dev proxy answers 5xx with an empty body when the API is not running.
    if (res.status >= 500 && !data.error) throw Object.assign(new Error(DOWN), { status: res.status, code: 'API_DOWN', fields: {} })
    if (res.status === 404 && !data.error) throw Object.assign(new Error(DOWN), { status: 404, code: 'API_UNAVAILABLE', fields: {} })
    throw Object.assign(new Error(data.error || 'Something went wrong. Try again.'), { status: res.status, fields: data.fields || {}, code: data.code })
  }
  return data
}

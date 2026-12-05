// Talks to the separate code-runner service. The API server never runs learner code itself.
export const sandboxConfigured = () => Boolean(process.env.SANDBOX_URL && process.env.SANDBOX_TOKEN)
export async function runInSandbox(code, inputs, { fetchImpl = fetch } = {}) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 10000 + inputs.length * 8000)
  try {
    const res = await fetchImpl(process.env.SANDBOX_URL.replace(/\/$/, '') + '/run', { method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.SANDBOX_TOKEN }, body: JSON.stringify({ code, inputs }) })
    if (!res.ok) throw new Error('runner answered ' + res.status)
    const data = await res.json(); if (!Array.isArray(data.results)) throw new Error('runner sent no results')
    return data.results
  } catch (e) {
    console.error('[sandbox client]', e.message)
    throw Object.assign(new Error('The code runner is not available right now. Your score was not saved. Please try again in a moment.'), { status: 503 })
  } finally { clearTimeout(timer) }
}

import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDockerArgs, runCode, LIMITS } from '../runner.js'
import { createApp, validate } from '../app.js'
test('the docker command has every safety limit', () => {
  const a = buildDockerArgs('cnx-test').join(' ')
  for (const flag of ['--network none', '--memory 64m', '--memory-swap 64m', '--cpus 0.5', '--pids-limit 32', '--read-only', '--cap-drop ALL', '--security-opt no-new-privileges', '--user 65534:65534', '--ulimit cpu=5', '--rm', 'noexec', '-e CODE'])
    assert.ok(a.includes(flag), 'missing ' + flag)
  assert.ok(!a.includes('--privileged') && !a.includes('docker.sock') && !a.includes('-v ') && !a.includes('--network host'))
  assert.ok(buildDockerArgs('x', { runtime: 'runsc' }).join(' ').includes('--runtime runsc'))
})
test('the learner code goes in the environment, never on the command line', async () => {
  const seen = []; const run = async (args, o) => { seen.push({ args: args.join(' '), o }); return { stdout: 'out', stderr: '', exitCode: 0, timedOut: false, truncated: false } }
  const secretCode = 'print("SECRET_MARKER")'; const r = await runCode(secretCode, ['1', '2'], { run })
  assert.equal(r.length, 2); assert.equal(seen.length, 2); assert.notEqual(seen[0].args.split(' ').find(x => x.startsWith('cnx-')), seen[1].args.split(' ').find(x => x.startsWith('cnx-')))   // a fresh container each time
  for (const s of seen) { assert.ok(!s.args.includes('SECRET_MARKER')); assert.equal(s.o.env.CODE, secretCode); assert.equal(s.o.timeoutMs, LIMITS.timeoutMs) }
  assert.deepEqual(seen.map(s => s.o.stdin), ['1', '2'])
})
test('a missing docker is reported as a service problem, not as a wrong answer', async () => {
  await assert.rejects(runCode('print(1)', ['x'], { run: async () => ({ error: 'spawn docker ENOENT', stdout: '', stderr: '' }) }), (e) => e.status === 503)
})
test('local dev mode executes via localRun with stdin and CODE env', async () => {
  const seen = []
  const localRun = async (o) => { seen.push(o); return { stdout: '96\n', stderr: '', exitCode: 0, timedOut: false, truncated: false } }
  const r = await runCode('print(12*8)', [''], { mode: 'local', localRun })
  assert.equal(r[0].stdout, '96\n')
  assert.equal(seen[0].env.CODE, 'print(12*8)')
})
test('requests are validated', () => {
  assert.equal(validate({ code: 'print(1)', inputs: [''] }), null)
  for (const bad of [null, {}, { code: '', inputs: [''] }, { code: 'x'.repeat(10001), inputs: [''] }, { code: 'x', inputs: [] }, { code: 'x', inputs: Array(11).fill('') }, { code: 'x', inputs: [5] }, { code: 'x', inputs: ['y'.repeat(2001)] }, { code: 5, inputs: [''] }]) assert.ok(validate(bad), JSON.stringify(bad)?.slice(0, 40))
})
async function withServer(opts, fn) {
  const app = createApp({ token: 'secret-secret-secret', ...opts }); await new Promise(r => app.listen(0, '127.0.0.1', r))
  try { await fn(`http://127.0.0.1:${app.address().port}`) } finally { await new Promise(r => app.close(r)) }
}
const post = (url, body, token = 'secret-secret-secret') => fetch(url + '/run', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: typeof body === 'string' ? body : JSON.stringify(body) })
test('HTTP: needs the right token, rejects bad and oversized requests, and returns results', async () => {
  await withServer({ run: async (code, inputs) => inputs.map(i => ({ stdout: code + ':' + i, stderr: '', exitCode: 0, timedOut: false, truncated: false })) }, async (url) => {
    assert.equal((await fetch(url + '/health')).status, 200)
    assert.equal((await post(url, { code: 'x', inputs: [''] }, null)).status, 401); assert.equal((await post(url, { code: 'x', inputs: [''] }, 'wrong-wrong-wrong')).status, 401)
    assert.equal((await post(url, '{ nope')).status, 400); assert.equal((await post(url, { code: 'x', inputs: [] })).status, 400)
    assert.equal((await post(url, { code: 'x'.repeat(70000), inputs: [''] })).status, 413)
    const ok = await post(url, { code: 'c', inputs: ['a', 'b'] }); assert.equal(ok.status, 200); assert.deepEqual((await ok.json()).results.map(r => r.stdout), ['c:a', 'c:b'])
    assert.equal((await fetch(url + '/other')).status, 404)
  })
})
test('HTTP: runs at most 2 at a time, queues a few, and says busy beyond that', async () => {
  let running = 0, peak = 0; const gate = []; const run = async () => { running++; peak = Math.max(peak, running); await new Promise(r => gate.push(r)); running--; return [{ stdout: '', stderr: '', exitCode: 0 }] }
  await withServer({ run, maxConcurrent: 2, maxQueue: 1 }, async (url) => {
    const calls = [1, 2, 3].map(() => post(url, { code: 'x', inputs: [''] })); await new Promise(r => setTimeout(r, 100))
    assert.equal(running, 2); const busy = await post(url, { code: 'x', inputs: [''] }); assert.equal(busy.status, 503)
    while (gate.length || running) { gate.splice(0).forEach(r => r()); await new Promise(r => setTimeout(r, 20)) }
    assert.deepEqual((await Promise.all(calls)).map(r => r.status), [200, 200, 200]); assert.equal(peak, 2)
  })
})
test('HTTP: a runner failure is reported without leaking details', async () => {
  await withServer({ run: async () => { throw new Error('internal path /secret') } }, async (url) => { const r = await post(url, { code: 'x', inputs: [''] }); assert.equal(r.status, 500); assert.ok(!(await r.text()).includes('/secret')) })
})

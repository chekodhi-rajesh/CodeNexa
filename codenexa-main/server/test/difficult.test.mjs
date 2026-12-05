import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
import { spawnSync } from 'node:child_process'
import { bank } from '../challenges/bank.js'
import { gradeDifficult, visibleCount } from '../services/difficult.js'
import { publicView } from '../services/challenges.js'
import { runInSandbox, sandboxConfigured } from '../services/sandboxClient.js'
import { emptyProgress } from '../services/progress.js'
import { recordAttempt } from '../services/attempts.js'
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-run-'))
// TEST-ONLY runner: runs our own reference solutions with local Python so the grading logic can be checked end to end. It is NOT used by the app.
const localPython = async (code, inputs) => inputs.map((input) => { const r = spawnSync('python3', ['-I', '-c', code], { input, cwd: work, encoding: 'utf8', timeout: 5000 }); return { stdout: r.stdout || '', stderr: r.stderr || '', exitCode: r.status, timedOut: r.error?.code === 'ETIMEDOUT', truncated: false } })
const refs = (d) => bank[d].difficult.map(q => q.ref)

test('every reference solution for all 45 days scores 100% through the real grading pipeline', async () => {
  for (let d = 1; d <= 45; d++) { const g = await gradeDifficult(d, refs(d), localPython); assert.equal(g.percent, 100, 'day ' + d); assert.ok(g.passed && g.correct === g.total, 'day ' + d) }
})
test('wrong code gets partial credit by tests passed, and passes only if the score reaches the pass mark', async () => {
  const half = ['n = int(input())\nprint(n + 1 if n > 0 else 99)']                               // Day 4: tests 41, -1, 99 -> passes 2 of 3
  const g = await gradeDifficult(4, half, localPython); assert.equal(g.results[0].passedTests, 2); assert.equal(g.percent, 67); assert.ok(g.passed)
  const bad = await gradeDifficult(4, ['print("nope")'], localPython); assert.equal(bad.percent, 0); assert.equal(bad.passed, false)
  const one = await gradeDifficult(4, ['n = int(input())\nprint(42 if n == 41 else 7)'], localPython); assert.equal(one.percent, 33); assert.ok(one.passed)   // 33% >= 25% pass mark
})
test('hidden tests never reveal their input or expected output', async () => {
  const g = await gradeDifficult(4, ['print("x")'], localPython); const hidden = g.results[0].tests.filter(t => t.hidden)
  assert.equal(hidden.length, bank[4].difficult[0].tests.length - visibleCount(3)); assert.ok(hidden.length >= 1)
  for (const t of hidden) assert.deepEqual(Object.keys(t).sort(), ['hidden', 'n', 'passed', 'reason'])
  const text = JSON.stringify(g); assert.ok(!text.includes('"99"') && !text.includes('"100"') && !text.includes('ref'))
  assert.equal(g.results[0].tests.filter(t => !t.hidden).length, visibleCount(3))
})
test('the code and its hidden tests stay consistent with what the page shows', () => {
  for (let d = 1; d <= 45; d++) for (const [i, q] of publicView(d, 'difficult').questions.entries()) { assert.equal(q.visible.length + q.hidden, bank[d].difficult[i].tests.length); assert.equal(q.visible.length, visibleCount(bank[d].difficult[i].tests.length)) }
})
test('empty or comment-only code is not run and scores zero', async () => {
  let calls = 0; const run = async () => { calls++; return [] }
  const g = await gradeDifficult(1, ['# Write your code below\n'], run); assert.equal(calls, 0); assert.equal(g.percent, 0); assert.equal(g.results[0].tests[0].reason, 'No code written')
})
test('timeouts, crashes, huge output and a missing result are all failures with a reason', async () => {
  const mk = (o) => async (code, inputs) => inputs.map(() => o)
  for (const [o, reason] of [[{ stdout: '', exitCode: null, timedOut: true }, 'Time limit exceeded'], [{ stdout: 'x', exitCode: 1, stderr: 'Traceback' }, 'Runtime error'], [{ stdout: 'Hello, CodeNexa!', exitCode: 0, truncated: true }, 'Too much output'], [{ stdout: 'bye', exitCode: 0 }, 'Wrong output']]) {
    const g = await gradeDifficult(1, ['print(1)'], mk(o)); assert.equal(g.results[0].tests[0].reason, reason); assert.equal(g.passed, false)
  }
  const g = await gradeDifficult(1, ['print(1)'], async () => []); assert.equal(g.results[0].tests[0].reason, 'No result')
})
test('trailing spaces and line endings do not matter; real differences do', async () => {
  const mk = (stdout) => async (c, inputs) => inputs.map(() => ({ stdout, exitCode: 0 }))
  assert.equal((await gradeDifficult(1, ['x = 1'], mk('Hello, CodeNexa!  \r\n\n'))).percent, 100); assert.equal((await gradeDifficult(1, ['x = 1'], mk('hello, codenexa!'))).percent, 0)
})
test('bad answers are refused before anything runs', async () => {
  const run = async () => { throw new Error('must not run') }
  for (const bad of [undefined, [], [5], ['x', 'y'], ['x'.repeat(10001)]]) await assert.rejects(gradeDifficult(1, bad, run), (e) => e.status === 400)
  await assert.rejects(gradeDifficult(99, ['x'], run), (e) => e.status === 404)
})
test('a passing Difficult attempt is recorded like any other level (XP, completion, unlocking)', async () => {
  const p = emptyProgress(); const g = await gradeDifficult(1, refs(1), localPython); const { record } = recordAttempt(p, 1, 'difficult', g)
  assert.ok(record.passed && record.newlyCompleted); assert.equal(record.xpEarned, 100); assert.equal(record.nextDayUnlocked, 2)
})
test('sandbox client: a failing or broken runner becomes a clear 503', async () => {
  process.env.SANDBOX_URL = 'http://runner.test/'; process.env.SANDBOX_TOKEN = 'secret-secret-secret'; assert.ok(sandboxConfigured())
  const seen = []; const ok = async (url, o) => { seen.push({ url, auth: o.headers.Authorization, body: JSON.parse(o.body) }); return { ok: true, json: async () => ({ results: [{ stdout: '1' }] }) } }
  assert.deepEqual(await runInSandbox('print(1)', [''], { fetchImpl: ok }), [{ stdout: '1' }]); assert.equal(seen[0].url, 'http://runner.test/run'); assert.equal(seen[0].auth, 'Bearer secret-secret-secret')
  for (const f of [async () => ({ ok: false, status: 500 }), async () => { throw new Error('connection refused') }, async () => ({ ok: true, json: async () => ({}) })])
    await assert.rejects(runInSandbox('x', [''], { fetchImpl: f }), (e) => e.status === 503 && /not available/.test(e.message))
  delete process.env.SANDBOX_URL; assert.equal(sandboxConfigured(), false)
})

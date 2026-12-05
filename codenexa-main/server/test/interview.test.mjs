import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
import { spawnSync } from 'node:child_process'
process.env.CODENEXA_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-'))
const { codingProblems } = await import('../interview/coding.js')
const { gradeProblems, visibleCount } = await import('../services/difficult.js')
const I = await import('../services/interview.js')
const users = await import('../store/userStore.js')
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-run-'))
// TEST-ONLY runner: runs our own reference solutions with local Python. It is NOT used by the app.
const localPython = async (code, inputs) => inputs.map((input) => { const r = spawnSync('python3', ['-I', '-c', code], { input, cwd: work, encoding: 'utf8', timeout: 5000 }); return { stdout: r.stdout || '', stderr: r.stderr || '', exitCode: r.status, timedOut: false, truncated: false } })

test('the coding round has 15 well-formed problems', () => {
  assert.equal(codingProblems.length, 15); assert.equal(new Set(codingProblems.map(p => p.id)).size, 15)
  for (const p of codingProblems) { assert.match(p.id, /^[a-z-]+$/); assert.ok(['Beginner', 'Intermediate', 'Advanced'].includes(p.level)); assert.ok(p.title && p.prompt && p.hint && p.explain && p.ref); assert.ok(p.tests.length >= 4, p.id) }
})
test('every reference solution passes all of its tests through the real grading code', async () => {
  for (const p of codingProblems) { const g = await gradeProblems([p], [p.ref], localPython); assert.equal(g.percent, 100, p.id); assert.ok(g.results[0].correct, p.id) }
})
test('wrong code fails, and an empty or comment-only answer is not run', async () => {
  const g = await gradeProblems([codingProblems[0]], ['print("nope")'], localPython); assert.equal(g.results[0].correct, false); assert.ok(g.percent < 100)
  let calls = 0; const g2 = await gradeProblems([codingProblems[0]], ['# todo'], async () => { calls++; return [] }); assert.equal(calls, 0); assert.equal(g2.percent, 0)
})
test('the page view never contains the solution or the hidden tests', () => {
  for (const p of codingProblems) {
    const v = I.publicProblem(p); assert.equal(v.visible.length + v.hidden, p.tests.length); assert.equal(v.visible.length, visibleCount(p.tests.length)); assert.ok(v.hidden >= 1)
    const text = JSON.stringify(v); assert.ok(!text.includes(p.ref) && !text.includes('"ref"') && !text.includes(p.explain))
    const shown = new Set(v.visible.flatMap(t => [t.input, t.expected]))      // a hidden value that equals a visible one (for example Yes) is not a leak
    for (const [input, expected] of p.tests.slice(v.visible.length)) for (const x of [input, expected]) if (!shown.has(x)) assert.ok(!text.includes(JSON.stringify(x)), p.id + ' leaks a hidden test value: ' + x)
  }
  assert.throws(() => I.codingProblem('nope'), (e) => e.status === 404)
})
test('bookmarks: add, remove, no duplicates, only real-looking ids', () => {
  const s = I.emptyInterview()
  I.applyBookmark(s, 'oop-4', true); I.applyBookmark(s, 'oop-4', true); I.applyBookmark(s, 'basics-1', true); assert.deepEqual(s.bookmarks.sort(), ['basics-1', 'oop-4'])
  I.applyBookmark(s, 'oop-4', false); assert.deepEqual(s.bookmarks, ['basics-1'])
  for (const bad of ['', 'x', 'OOP-4', 'oop-', '../etc', 'oop-1234', 5, null]) assert.throws(() => I.applyBookmark(s, bad, true), (e) => e.status === 400)
  assert.throws(() => I.applyBookmark(s, 'oop-4', 'yes'), (e) => e.status === 400)
})
test('mock interview: the server works out the score and per-category totals', () => {
  const r = I.scoreMock({ category: 'All categories', level: 'All', results: [{ id: 'oop-1', cat: 'OOP', rating: 2 }, { id: 'oop-2', cat: 'OOP', rating: 1 }, { id: 'basics-1', cat: 'Basics', rating: 0 }, { id: 'basics-2', cat: 'Basics', rating: 2 }] }, new Date('2026-11-26T10:00:00Z'))
  assert.deepEqual([r.total, r.nailed, r.partly, r.missed, r.percent], [4, 2, 1, 1, 63]); assert.deepEqual(r.byCategory, { OOP: { total: 2, points: 3 }, Basics: { total: 2, points: 2 } }); assert.equal(r.at, '2026-11-26T10:00:00.000Z')
  assert.equal(I.scoreMock({ category: 'x', level: 'y', results: [{ id: 'a-1', cat: 'c', rating: 2 }] }).percent, 100); assert.equal(I.scoreMock({ category: 'x', level: 'y', results: [{ id: 'a-1', cat: 'c', rating: 0 }] }).percent, 0)
})
test('mock interview input is validated', () => {
  const ok = { id: 'a-1', cat: 'c', rating: 1 }
  for (const bad of [null, {}, { category: 'x', level: 'y', results: [] }, { category: 'x', level: 'y', results: Array(31).fill(ok) }, { category: 'x', level: 'y', results: [{ ...ok, rating: 3 }] }, { category: 'x', level: 'y', results: [{ ...ok, rating: '2' }] },
    { category: 'x', level: 'y', results: [{ ...ok, id: '../x' }] }, { category: '', level: 'y', results: [ok] }, { category: 'x'.repeat(61), level: 'y', results: [ok] }, { category: 'x', level: 'y', results: [{ ...ok, cat: '' }] }, { category: 'x', level: 'y', results: Array.from({ length: 11 }, (_, i) => ({ ...ok, cat: 'c' + i })) }])
    assert.throws(() => I.scoreMock(bad), (e) => e.status === 400)
})
test('only the newest 20 mock interviews are kept', () => {
  const s = I.emptyInterview(); for (let i = 0; i < 25; i++) I.applyMock(s, { n: i })
  assert.equal(s.mocks.length, 20); assert.equal(s.mocks[0].n, 5); assert.equal(s.mocks[19].n, 24)
})
test('coding progress: attempts count, best and solved never go backwards', () => {
  const s = I.emptyInterview(); const t = new Date('2026-11-26T10:00:00Z')
  I.applyCoding(s, 'two-sum', { correct: false, percent: 50 }, t); I.applyCoding(s, 'two-sum', { correct: true, percent: 100 }, t); const c = I.applyCoding(s, 'two-sum', { correct: false, percent: 25 }, t)
  assert.deepEqual([c.attempts, c.solved, c.best], [3, true, 100])
})
test('saved per learner: other users and account data are untouched', async () => {
  const a = await users.create({ username: 'asha', email: 'a@x.io', passwordHash: 'hash-a' }), b = await users.create({ username: 'ravi', email: 'r@x.io', passwordHash: 'hash-b' })
  assert.deepEqual(await users.getInterview(a.id), I.emptyInterview())
  await users.updateInterview(a.id, (s) => I.applyBookmark(s, 'oop-1', true)); await users.updateInterview(a.id, (s) => I.applyCoding(s, 'is-prime', { correct: true, percent: 100 }))
  assert.deepEqual((await users.getInterview(a.id)).bookmarks, ['oop-1']); assert.equal((await users.getInterview(a.id)).coding['is-prime'].solved, true)
  assert.deepEqual(await users.getInterview(b.id), I.emptyInterview()); const raw = await users.findById(a.id); assert.equal(raw.passwordHash, 'hash-a'); assert.equal(raw.email, 'a@x.io')
  await assert.rejects(users.updateInterview(a.id, (s) => { s.bookmarks = ['changed']; throw new Error('boom') }), /boom/); assert.deepEqual((await users.getInterview(a.id)).bookmarks, ['oop-1'])   // a failed change saves nothing
})

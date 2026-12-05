import test from 'node:test'
import assert from 'node:assert/strict'
import { bank } from '../challenges/bank.js'
import { emptyProgress, summarize, isUnlocked } from '../services/progress.js'
import { submitAttempt } from '../services/attempts.js'
const right = (d) => bank[d].easy.map(q => q.a)
const wrong = (d) => bank[d].easy.map(q => (q.a + 1) % q.c.length)
const t = new Date('2026-11-20T10:00:00Z')
test('a failed attempt is saved but does not complete the day or unlock the next', () => {
  const p = emptyProgress(); const { grade, record } = submitAttempt(p, 1, 'easy', wrong(1), t)
  assert.equal(grade.passed, false); assert.equal(record.passed, false); assert.equal(record.dayCompleted, false)
  assert.equal(record.attempts, 1); assert.equal(record.latest, 0); assert.equal(record.xpEarned, 0); assert.ok(!isUnlocked(p, 2))
})
test('a passing attempt completes the day, awards XP once and unlocks the next day', () => {
  const p = emptyProgress(); submitAttempt(p, 1, 'easy', wrong(1), t)
  const { grade, record } = submitAttempt(p, 1, 'easy', right(1), t)
  assert.equal(grade.percent, 100); assert.ok(record.passed && record.newlyCompleted && record.isNewBest)
  assert.equal(record.xpEarned, 50); assert.equal(record.nextDayUnlocked, 2); assert.equal(record.attempts, 2); assert.ok(isUnlocked(p, 2))
  assert.equal(submitAttempt(p, 1, 'easy', right(1), t).record.xpEarned, 0)          // no XP farming
})
test('best never decreases, latest always updates, and a later fail cannot undo completion', () => {
  const p = emptyProgress(); submitAttempt(p, 1, 'easy', right(1), t)
  const { record } = submitAttempt(p, 1, 'easy', wrong(1), t)
  assert.equal(record.best, 100); assert.equal(record.latest, 0); assert.equal(record.passed, false)   // judged on THIS attempt
  assert.ok(record.dayCompleted && !record.isNewBest && record.nextDayUnlocked === 2)
})
test('locked days cannot be attempted and nothing is saved', () => {
  const p = emptyProgress()
  assert.throws(() => submitAttempt(p, 2, 'easy', right(2), t), (e) => e.status === 403)
  assert.deepEqual(p.days, {}); assert.equal(p.xp, 0)
})
test('Difficult is refused (501) before anything is recorded', () => {
  const p = emptyProgress()
  assert.throws(() => submitAttempt(p, 1, 'difficult', ['print(1)'], t), (e) => e.status === 501)
  assert.deepEqual(p.days, {}); assert.deepEqual(p.activity, [])
})
test('bad answers are rejected without recording', () => {
  const p = emptyProgress(); assert.throws(() => submitAttempt(p, 1, 'easy', [0], t), (e) => e.status === 400); assert.deepEqual(p.days, {})
})
test('any one level completes the day; other levels stay available for practice', () => {
  const p = emptyProgress()
  assert.ok(submitAttempt(p, 1, 'medium', ['print("Python Rocks")', 'print("a", "b", "c", sep="-")', 'print(10)', 'print(1, 2, 3, sep="*")'], t).record.newlyCompleted)
  const again = submitAttempt(p, 1, 'easy', right(1), t).record
  assert.ok(again.passed && !again.newlyCompleted && again.dayCompleted && again.xpEarned === 50)   // first pass of Easy still earns XP
  const s = summarize(p, t); assert.equal(s.currentDay, 2); assert.equal(s.days[1].medium.attempts, 1); assert.equal(s.days[1].easy.attempts, 1)
})

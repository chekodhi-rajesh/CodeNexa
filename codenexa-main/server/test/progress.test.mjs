import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyProgress, applyAttempt, isUnlocked, summarize, streak } from '../services/progress.js'
const t0 = new Date('2026-11-20T10:00:00Z')
test('only Day 1 is open at the start; locked days reject attempts', () => {
  const p = emptyProgress(); assert.ok(isUnlocked(p, 1)); assert.ok(!isUnlocked(p, 2))
  assert.throws(() => applyAttempt(p, { day: 2, level: 'easy', percent: 100 }), /locked/)
})
test('pass marks 70/40/25 are judged on the current attempt', () => {
  const p = emptyProgress()
  assert.equal(applyAttempt(p, { day: 1, level: 'easy', percent: 69 }, t0).passed, false)
  assert.equal(applyAttempt(p, { day: 1, level: 'medium', percent: 39 }, t0).passed, false)
  assert.equal(applyAttempt(p, { day: 1, level: 'difficult', percent: 25 }, t0).passed, true)
})
test('any one level completes the day and unlocks the next', () => {
  const p = emptyProgress(); const r = applyAttempt(p, { day: 1, level: 'medium', percent: 40 }, t0)
  assert.ok(r.newlyCompleted); assert.equal(r.nextDayUnlocked, 2); assert.ok(isUnlocked(p, 2))
})
test('best never decreases, latest always updates, a later fail cannot undo completion', () => {
  const p = emptyProgress(); applyAttempt(p, { day: 1, level: 'easy', percent: 90 }, t0)
  const r = applyAttempt(p, { day: 1, level: 'easy', percent: 30 }, t0)
  const e = p.days[1].easy
  assert.equal(e.best, 90); assert.equal(e.latest, 30); assert.equal(e.attempts, 2)
  assert.equal(r.passed, false)            // current attempt failed even though best was 90
  assert.ok(p.days[1].completed)           // but the day stays completed
})
test('XP is awarded once per day and level; other levels still give practice XP once', () => {
  const p = emptyProgress()
  applyAttempt(p, { day: 1, level: 'easy', percent: 100 }, t0); applyAttempt(p, { day: 1, level: 'easy', percent: 100 }, t0)
  assert.equal(p.xp, 50); applyAttempt(p, { day: 1, level: 'difficult', percent: 100 }, t0); assert.equal(p.xp, 150)
})
test('scores are tracked separately per day and level', () => {
  const p = emptyProgress(); applyAttempt(p, { day: 1, level: 'easy', percent: 80 }, t0); applyAttempt(p, { day: 2, level: 'easy', percent: 50 }, t0)
  assert.equal(p.days[1].easy.best, 80); assert.equal(p.days[2].easy.best, 50); assert.equal(p.days[1].medium, undefined)
})
test('rejects bad input', () => {
  const p = emptyProgress()
  for (const bad of [{ day: 0, level: 'easy', percent: 5 }, { day: 1, level: 'hard', percent: 5 }, { day: 1, level: 'easy', percent: 101 }, { day: 1, level: 'easy', percent: 'x' }])
    assert.throws(() => applyAttempt(p, bad))
})
test('summary shows current day, level and streak', () => {
  const p = emptyProgress(); applyAttempt(p, { day: 1, level: 'easy', percent: 100 }, new Date('2026-11-19T10:00:00Z')); applyAttempt(p, { day: 2, level: 'easy', percent: 100 }, t0)
  const s = summarize(p, t0); assert.equal(s.currentDay, 3); assert.equal(s.completedCount, 2); assert.equal(s.streak, 2); assert.equal(s.level, 1)
  assert.equal(streak(['2026-11-10'], t0), 0)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { achievements, achievementGroups } from '../src/data/achievements.js'
const blank = () => ({ completedDays: [], completedCount: 0, xp: 0, level: 1, streak: 0, days: {} })
const days = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const earned = (s) => achievements.filter(x => x.earned(s)).map(x => x.id)
test('there are many unique achievements, and the four the dashboard used before are still there', () => {
  assert.ok(achievements.length >= 20); assert.equal(new Set(achievements.map(a => a.id)).size, achievements.length)
  assert.deepEqual(achievements.slice(0, 4).map(a => a.id), ['first-day', 'streak-7', 'data-master', 'course-complete'])
  assert.ok(achievements.every(a => a.name && a.icon && a.desc && achievementGroups.includes(a.group)))
})
test('a brand new learner has earned nothing, and every progress starts at 0 (level starts at 1)', () => {
  assert.deepEqual(earned(blank()), [])
  for (const a of achievements) { const [c, t] = a.progress(blank()); assert.ok(t >= 1 && c === (a.id === 'level-5' ? 1 : 0), a.id) }   // everyone starts at level 1
})
test('course sections need every day in their range', () => {
  const s = { ...blank(), completedDays: days(14, 20), completedCount: 7 }; assert.ok(!earned(s).includes('data-master')); assert.deepEqual(achievements.find(a => a.id === 'data-master').progress(s), [7, 8])
  s.completedDays.push(21); s.completedCount = 8; assert.ok(earned(s).includes('data-master'))
})
test('finishing the course earns every section badge and progress never exceeds the target', () => {
  const s = { ...blank(), completedDays: days(1, 45), completedCount: 45, xp: 5000, level: 26, streak: 45 }
  assert.ok(['course-complete', 'foundation', 'flow', 'functions', 'oop', 'advanced', 'projects', 'halfway', 'xp-1000', 'streak-30', 'level-5'].every(id => earned(s).includes(id)))
  for (const a of achievements) { const [c, t] = a.progress(s); assert.ok(c <= t, a.id) }
})
test('skill badges read the scores', () => {
  const s = { ...blank(), days: { 1: { easy: { best: 100, latest: 100, attempts: 1, passed: true }, medium: { best: 60, latest: 60, attempts: 4, passed: true } } } }
  assert.deepEqual(['perfect', 'double', 'persistent'].filter(id => earned(s).includes(id)), ['perfect', 'double', 'persistent'])
  assert.deepEqual(earned({ ...blank(), days: { 1: { easy: { best: 60, latest: 60, attempts: 1, passed: false } } } }), [])
})

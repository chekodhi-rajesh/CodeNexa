import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMistakes, unlockStatus, dayLevelProgress } from '../src/utils/results.js'
test('buildMistakes lists only wrong answers with readable text', () => {
  const qs = [{ q: 'Q1', code: 'print(1)', choices: ['a', 'b', 'c'] }, { q: 'Q2', choices: ['x', 'y'] }]
  const m = buildMistakes('easy', qs, [0, null], [{ correct: true, yourAnswer: 0, correctAnswer: 0, why: 'w1' }, { correct: false, yourAnswer: null, correctAnswer: 1, why: 'w2' }])
  assert.equal(m.length, 1); assert.deepEqual([m[0].n, m[0].yours, m[0].correct, m[0].why], [2, 'No answer', 'y', 'w2'])
  const mm = buildMistakes('medium', [{ task: 'T', pre: 'x = 1' }], [''], [{ correct: false, yourAnswer: '  ', correctAnswer: 'x + 1', why: 'w' }])
  assert.deepEqual([mm[0].text, mm[0].code, mm[0].yours, mm[0].correct], ['T', 'x = 1', '(left blank)', 'x + 1'])
})
test('unlock status covers fail, first pass, repeat pass and the final day', () => {
  assert.equal(unlockStatus({ dayCompleted: false }, 3).ok, false)
  assert.match(unlockStatus({ dayCompleted: false }, 3).text, /unlock Day 4/)
  assert.match(unlockStatus({ dayCompleted: true, newlyCompleted: true }, 3).text, /Day 4 is now unlocked/)
  assert.match(unlockStatus({ dayCompleted: true, newlyCompleted: false }, 3).text, /already complete/)
  assert.match(unlockStatus({ dayCompleted: true, newlyCompleted: true }, 45).text, /completed the whole course/)
})
test('Difficult problems list only the failing tests, hiding details of hidden ones', () => {
  const results = [{ correct: false, passedTests: 1, totalTests: 3, why: 'w', tests: [{ n: 1, hidden: false, passed: true }, { n: 2, hidden: false, passed: false, expected: '5', got: '4' }, { n: 3, hidden: true, passed: false, reason: 'Wrong output' }] }, { correct: true, passedTests: 2, totalTests: 2, tests: [] }]
  const m = buildMistakes('difficult', [{ title: 'A' }, { title: 'B' }], ['code a', 'code b'], results)
  assert.equal(m.length, 1); assert.deepEqual([m[0].n, m[0].text, m[0].code, m[0].summary], [1, 'A', 'code a', '1 of 3 tests passed']); assert.deepEqual(m[0].tests.map(t => t.n), [2, 3])
})
test('dayLevelProgress guides through Easy, Medium, and Difficult before next day', () => {
  const none = dayLevelProgress({})
  assert.equal(none.allPassed, false)
  assert.equal(none.nextLevel.slug, 'easy')

  const onlyDifficult = dayLevelProgress({ difficult: { passed: true } })
  assert.equal(onlyDifficult.allPassed, false)
  assert.equal(onlyDifficult.passedCount, 1)
  assert.equal(onlyDifficult.nextLevel.slug, 'easy')
  assert.deepEqual(onlyDifficult.remainingLevels.map(l => l.slug), ['easy', 'medium'])

  const all = dayLevelProgress({ easy: { passed: true }, medium: { passed: true }, difficult: { passed: true } })
  assert.equal(all.allPassed, true)
  assert.equal(all.passedCount, 3)
  assert.equal(all.nextLevel, null)
})

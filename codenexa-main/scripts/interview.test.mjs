import test from 'node:test'
import assert from 'node:assert/strict'
import { questions, interviewCategories, interviewLevels, searchQuestions as find } from '../src/data/interview.js'
import { shuffle, pickQuestions, summarizeRatings, categoryPercent, formatClock } from '../src/utils/mock.js'
import { scoreMock, applyBookmark, emptyInterview } from '../server/services/interview.js'
const seeded = (seed) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296   // a repeatable "random" number generator
test('the question bank has exactly 100 distinct questions', () => {
  assert.equal(questions.length, 100); assert.equal(new Set(questions.map(q => q.id)).size, 100); assert.equal(new Set(questions.map(q => q.q.toLowerCase())).size, 100); assert.equal(new Set(questions.map(q => q.a)).size, 100)
})
test('every question is complete, in a real topic and level, and has an id the server accepts', () => {
  const names = interviewCategories.map(c => c.name)
  for (const q of questions) { assert.ok(q.q.length > 10 && q.a.length > 40, q.id); assert.ok(names.includes(q.cat) && interviewLevels.includes(q.level), q.id); if (q.code) assert.ok(q.out, q.id + ' needs its output'); assert.equal(typeof q.must, 'boolean') }
  const s = emptyInterview(); for (const q of questions) applyBookmark(s, q.id, true); assert.equal(s.bookmarks.length, 100)      // all 100 ids pass the server's check
})
test('8 topics, each with at least 7 questions, listed topic by topic; 25 are marked Must-know', () => {
  assert.equal(interviewCategories.length, 8)
  for (const c of interviewCategories) assert.ok(questions.filter(q => q.cat === c.name).length >= 7, c.name)
  const order = (q) => interviewCategories.findIndex(c => c.name === q.cat); assert.ok(questions.every((q, i) => i === 0 || order(q) >= order(questions[i - 1])))
  assert.equal(questions.filter(q => q.must).length, 25); assert.ok(questions.filter(q => q.code).length >= 60)
})
test('search finds questions by words in the question, the answer or the topic, and the filters combine', () => {
  assert.equal(find(questions).length, 100); assert.ok(find(questions, 'decorator').some(q => q.id === 'functions-7')); assert.ok(find(questions, 'GIL').some(q => q.id === 'advanced-3'))
  assert.ok(find(questions, 'object-oriented').every(q => q.cat.includes('Object')) && find(questions, 'object-oriented').length >= 13); assert.deepEqual(find(questions, 'zzzzqq'), [])
  assert.equal(find(questions, '', 'Python Basics').length, 14); assert.ok(find(questions, '', 'All', 'Advanced').every(q => q.level === 'Advanced'))
  assert.equal(find(questions, '', 'All', 'All', null, true).length, 25); assert.deepEqual(find(questions, '', 'All', 'All', ['oop-1', 'oop-2']).map(q => q.id), ['oop-1', 'oop-2'])
  assert.ok(find(questions, '', 'Advanced Python', 'Advanced', null, true).every(q => q.cat === 'Advanced Python' && q.level === 'Advanced' && q.must))
  assert.equal(find(questions, '', 'All', 'All', []).length, 0)                                          // saved filter with nothing saved
})
test('shuffle keeps every item, and is repeatable with the same seed', () => {
  const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8], seeded(7)); assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5, 6, 7, 8]); assert.deepEqual(a, shuffle([1, 2, 3, 4, 5, 6, 7, 8], seeded(7))); assert.notDeepEqual(a, [1, 2, 3, 4, 5, 6, 7, 8])
})
test('a mock interview picks unique questions that match the choices', () => {
  const p = pickQuestions(questions, { category: 'Object-Oriented Programming', level: 'All', count: 5 }, seeded(3)); assert.equal(p.length, 5); assert.equal(new Set(p.map(q => q.id)).size, 5); assert.ok(p.every(q => q.cat === 'Object-Oriented Programming'))
  assert.equal(pickQuestions(questions, { count: 20 }).length, 20); assert.equal(pickQuestions(questions, { category: 'Errors, Files and JSON', count: 20 }).length, 9)   // never more than exist
  assert.ok(pickQuestions(questions, { mustOnly: true, count: 25 }).every(q => q.must)); assert.equal(pickQuestions(questions, { mustOnly: true, count: 25 }).length, 25)
  assert.equal(pickQuestions(questions, { category: 'Nope' }).length, 0)
})
test('scoring: nailed counts 2, partly 1, missed 0, shown as a percentage', () => {
  const r = (rating, cat = 'A') => ({ id: 'a-1', cat, rating })
  assert.equal(summarizeRatings([r(2), r(2)]).percent, 100); assert.equal(summarizeRatings([r(0), r(0)]).percent, 0); assert.equal(summarizeRatings([r(1), r(1)]).percent, 50); assert.equal(summarizeRatings([]).percent, 0)
  const s = summarizeRatings([r(2, 'A'), r(1, 'A'), r(0, 'B'), r(2, 'B')]); assert.deepEqual([s.nailed, s.partly, s.missed, s.percent], [2, 1, 1, 63]); assert.equal(categoryPercent(s.byCategory.A), 75); assert.equal(categoryPercent(s.byCategory.B), 50)
})
test('the page and the server always agree on the score', () => {
  const rng = seeded(11)
  for (let i = 0; i < 200; i++) {
    const results = Array.from({ length: 1 + Math.floor(rng() * 20) }, (_, k) => ({ id: 'q-' + k, cat: 'Topic ' + Math.floor(rng() * 8), rating: Math.floor(rng() * 3) }))
    const mine = summarizeRatings(results), theirs = scoreMock({ category: 'x', level: 'y', results })
    assert.deepEqual([mine.total, mine.nailed, mine.partly, mine.missed, mine.percent], [theirs.total, theirs.nailed, theirs.partly, theirs.missed, theirs.percent]); assert.deepEqual(mine.byCategory, theirs.byCategory)
  }
})
test('timer text', () => { assert.equal(formatClock(120), '2:00'); assert.equal(formatClock(65), '1:05'); assert.equal(formatClock(0), '0:00') })

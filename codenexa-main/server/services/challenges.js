import { bank } from '../challenges/bank.js'
import { PASS, LEVELS } from './progress.js'
import { visibleCount } from './difficult.js'
export const norm = (s) => String(s).replace(/'/g, '"').replace(/\s+/g, '')   // ignore spacing and quote style
const fail = (status, message, code) => Object.assign(new Error(message), { status, code })
const raw = (day, level) => {
  if (!LEVELS.includes(level)) throw fail(400, 'Invalid difficulty.')
  const set = bank[day]?.[level]
  if (!set?.length) throw fail(404, 'Questions for this day are not available yet.')
  return set
}
// What the browser may see: never answers or explanations.
export function publicView(day, level) {
  const set = raw(day, level)
  const questions = set.map((q) => level === 'easy' ? { q: q.q, code: q.code, choices: q.c }
    : level === 'medium' ? { task: q.t, pre: q.pre }
    : { title: q.title, prompt: q.prompt, starter: q.starter, visible: q.tests.slice(0, visibleCount(q.tests.length)).map(([input, expected]) => ({ input, expected })),
        hidden: q.tests.length - visibleCount(q.tests.length) })
  return { day, level, passMark: PASS[level], count: set.length, questions }
}
export function grade(day, level, answers) {
  if (level === 'difficult') { raw(day, level); throw fail(501, 'Running code needs the secure sandbox, which is added in Phase 8. Your code was not run or saved.', 'SANDBOX_PENDING') }
  const set = raw(day, level)
  if (!Array.isArray(answers) || answers.length !== set.length) throw fail(400, 'Answer every question.')
  const results = set.map((q, i) => {
    const a = answers[i]
    if (level === 'easy') {
      if (a !== null && !(Number.isInteger(a) && a >= 0 && a < q.c.length)) throw fail(400, 'Invalid answer.')
      return { correct: a === q.a, yourAnswer: a, correctAnswer: q.a, why: q.why }
    }
    if (typeof a !== 'string' || a.length > 300) throw fail(400, 'Invalid answer.')
    return { correct: q.a.some(x => norm(x) === norm(a)) && norm(a) !== '', yourAnswer: a, correctAnswer: q.a[0], why: q.why }
  })
  const correct = results.filter(r => r.correct).length
  const percent = Math.round((correct / set.length) * 100)
  return { total: set.length, correct, percent, passMark: PASS[level], passed: percent >= PASS[level], results }
}

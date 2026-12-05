import { grade } from './challenges.js'
import { applyAttempt } from './progress.js'
// Grades one attempt and records it. grade() runs first, so a bad request or the not-yet-available
// Difficult sandbox (501) throws before anything is saved. The score always comes from the server's grading.
export function submitAttempt(p, day, level, answers, now = new Date()) {
  return recordAttempt(p, day, level, grade(day, level, answers), now)
}
// Saves an already graded attempt. The Difficult level is graded first (it needs the sandbox), then recorded here.
export function recordAttempt(p, day, level, g, now = new Date()) {
  return { grade: g, record: applyAttempt(p, { day, level, percent: g.percent }, now) }
}

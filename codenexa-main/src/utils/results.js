import { TOTAL_DAYS } from '../data/syllabus.js'
import { levels } from '../data/levels.js'
// Helpers for the Result page. The result is kept in sessionStorage too, so a page refresh does not lose it.
const KEY = (day, level) => `codenexa.result.${day}.${level}`
export function saveResult(day, level, payload) { try { sessionStorage.setItem(KEY(day, level), JSON.stringify(payload)) } catch { /* private mode: skip */ } }
export function loadResult(day, level) { try { const s = sessionStorage.getItem(KEY(day, level)); return s ? JSON.parse(s) : null } catch { return null } }

// Tracks completion across all 3 levels (Easy, Medium, Difficult) for a given day.
export function dayLevelProgress(dayStats = {}, currentLevelSlug = null, currentPassed = false) {
  const passedSlugs = levels
    .filter((l) => Boolean(dayStats?.[l.slug]?.passed) || (l.slug === currentLevelSlug && Boolean(currentPassed)))
    .map((l) => l.slug)
  const remainingLevels = levels.filter((l) => !passedSlugs.includes(l.slug))
  return {
    passedSlugs,
    passedCount: passedSlugs.length,
    totalLevels: levels.length,
    remainingLevels,
    nextLevel: remainingLevels[0] || null,
    allPassed: remainingLevels.length === 0,
  }
}

// Turns the server's per-question results into a list of mistakes to explain.
export function buildMistakes(level, questions, answers, results) {
  if (level === 'difficult') return results.map((r, i) => ({ r, i })).filter(({ r }) => !r.correct).map(({ r, i }) => ({ n: i + 1, text: questions[i].title, code: answers[i],
    summary: `${r.passedTests} of ${r.totalTests} tests passed`, tests: r.tests.filter(t => !t.passed), why: r.why }))
  return results.map((r, i) => ({ r, i })).filter(({ r }) => !r.correct).map(({ r, i }) => {
    const q = questions[i]
    return level === 'easy'
      ? { n: i + 1, text: q.q, code: q.code || '', yours: r.yourAnswer === null ? 'No answer' : q.choices[r.yourAnswer], correct: q.choices[r.correctAnswer], why: r.why }
      : { n: i + 1, text: q.task, code: q.pre || '', yours: String(r.yourAnswer ?? '').trim() || '(left blank)', correct: r.correctAnswer, why: r.why }
  })
}
// What to tell the learner about unlocking the next day.
export function unlockStatus(record, day) {
  const last = day === TOTAL_DAYS
  if (!record.dayCompleted) return { ok: false, text: last ? 'Pass this level, or another one, to complete the course.' : `Pass this level, or another one, to unlock Day ${day + 1}.` }
  if (last) return { ok: true, text: record.newlyCompleted ? '🎉 You completed the whole course!' : 'Day 45 is complete.' }
  if (record.newlyCompleted) return { ok: true, text: `🎉 Day ${day} complete! Day ${day + 1} is now unlocked.` }
  return { ok: true, text: `Day ${day} was already complete, so Day ${day + 1} stays unlocked.` }
}

// Interview section: saved questions, mock interview history, coding round progress. Pure functions that change a learner's "interview" record.
import { codingProblems } from '../interview/coding.js'
import { visibleCount } from './difficult.js'
const fail = (status, message) => Object.assign(new Error(message), { status })
const ID = /^[a-z]+-\d{1,3}$/
export const emptyInterview = () => ({ bookmarks: [], mocks: [], coding: {} })
export const normalizeInterview = (x) => ({ ...emptyInterview(), ...(x || {}) })
export const codingList = () => codingProblems.map(({ id, level, title }) => ({ id, level, title }))
export function codingProblem(id) {
  const p = codingProblems.find(x => x.id === id); if (!p) throw fail(404, 'Problem not found.'); return p
}
// What the browser may see before solving: no reference solution, no hidden tests.
export function publicProblem(p) {
  const shown = visibleCount(p.tests.length)
  return { id: p.id, level: p.level, title: p.title, prompt: p.prompt, hint: p.hint, starter: p.starter,
    visible: p.tests.slice(0, shown).map(([input, expected]) => ({ input, expected })), hidden: p.tests.length - shown }
}
export function applyBookmark(state, id, on) {
  if (typeof id !== 'string' || !ID.test(id)) throw fail(400, 'Unknown question.')
  if (typeof on !== 'boolean') throw fail(400, 'Say whether to save or remove it.')
  const set = new Set(state.bookmarks); on ? set.add(id) : set.delete(id)
  if (set.size > 200) throw fail(400, 'You can save up to 200 questions.')
  state.bookmarks = [...set]; return state.bookmarks
}
// A mock interview is self-scored: the learner rates each answer. The server checks the input and works out the numbers itself.
const RATINGS = [0, 1, 2]   // 0 missed it, 1 partly, 2 nailed it
export function scoreMock(body, now = new Date()) {
  const { category, level, results } = body || {}
  if (typeof category !== 'string' || !category || category.length > 60 || typeof level !== 'string' || level.length > 20) throw fail(400, 'Invalid mock interview.')
  if (!Array.isArray(results) || results.length < 1 || results.length > 30) throw fail(400, 'A mock interview has 1 to 30 questions.')
  const byCategory = {}; let nailed = 0, partly = 0, missed = 0
  for (const r of results) {
    if (!r || typeof r.id !== 'string' || !ID.test(r.id) || typeof r.cat !== 'string' || !r.cat || r.cat.length > 60 || !RATINGS.includes(r.rating)) throw fail(400, 'Invalid answer rating.')
    const c = (byCategory[r.cat] ??= { total: 0, points: 0 }); c.total++; c.points += r.rating
    r.rating === 2 ? nailed++ : r.rating === 1 ? partly++ : missed++
  }
  if (Object.keys(byCategory).length > 10) throw fail(400, 'Too many categories.')
  const total = results.length
  return { at: now.toISOString(), category, level, total, nailed, partly, missed, percent: Math.round(((nailed * 2 + partly) / (2 * total)) * 100), byCategory }
}
export function applyMock(state, record) { state.mocks = [...state.mocks, record].slice(-20); return record }   // the newest 20 are kept
export function applyCoding(state, id, { correct, percent }, now = new Date()) {
  const c = (state.coding[id] ??= { attempts: 0, solved: false, best: 0, lastAt: null })
  c.attempts += 1; c.solved = c.solved || correct; c.best = Math.max(c.best, percent); c.lastAt = now.toISOString()   // solved and best never go backwards
  return c
}

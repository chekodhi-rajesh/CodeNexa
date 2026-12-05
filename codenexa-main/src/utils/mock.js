// Mock interview helpers: picking questions and scoring. The score formula is the same one the server uses to check it.
export function shuffle(items, rng = Math.random) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
export function pickQuestions(list, { category = 'All', level = 'All', count = 10, mustOnly = false } = {}, rng = Math.random) {
  const pool = list.filter(q => (category === 'All' || q.cat === category) && (level === 'All' || q.level === level) && (!mustOnly || q.must))
  return shuffle(pool, rng).slice(0, Math.min(count, pool.length))
}
// results: [{ id, cat, rating }] with rating 0 = missed it, 1 = partly, 2 = nailed it
export function summarizeRatings(results) {
  const byCategory = {}; let nailed = 0, partly = 0, missed = 0
  for (const r of results) { const c = (byCategory[r.cat] ??= { total: 0, points: 0 }); c.total++; c.points += r.rating; r.rating === 2 ? nailed++ : r.rating === 1 ? partly++ : missed++ }
  const total = results.length
  return { total, nailed, partly, missed, percent: total ? Math.round(((nailed * 2 + partly) / (2 * total)) * 100) : 0, byCategory }
}
export const categoryPercent = (c) => Math.round((c.points / (2 * c.total)) * 100)
export const formatClock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

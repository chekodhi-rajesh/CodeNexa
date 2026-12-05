// Progress rules (pure functions, no I/O). Phase 6 reuses applyAttempt for real challenge scoring.
export const TOTAL_DAYS = 45
export const LEVELS = ['easy', 'medium', 'difficult']
export const PASS = { easy: 70, medium: 40, difficult: 25 }   // pass marks in %
export const XP = { easy: 50, medium: 75, difficult: 100 }    // XP for the first pass of each day+level
export const XP_PER_LEVEL = 200
export const emptyProgress = () => ({ days: {}, xp: 0, activity: [], latest: null })
export const normalize = (p) => ({ ...emptyProgress(), ...(p || {}) })
const fail = (status, message) => Object.assign(new Error(message), { status })
const dayKey = (d) => d.toISOString().slice(0, 10)

export const isUnlocked = (p, day) => day === 1 || !!p.days[day - 1]?.completed

export function applyAttempt(p, { day, level, percent }, now = new Date()) {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) throw fail(400, 'Invalid day.')
  if (!LEVELS.includes(level)) throw fail(400, 'Invalid difficulty.')
  if (typeof percent !== 'number' || !Number.isFinite(percent) || percent < 0 || percent > 100) throw fail(400, 'Score must be 0–100.')
  if (!isUnlocked(p, day)) throw fail(403, `Day ${day} is locked. Complete Day ${day - 1} first.`)
  const d = (p.days[day] ??= { completed: false })
  const l = (d[level] ??= { latest: 0, best: 0, attempts: 0, passed: false })
  const previousBest = l.best
  const passed = percent >= PASS[level]                 // decided by THIS attempt, never by the best score
  l.latest = percent; l.best = Math.max(l.best, percent); l.attempts += 1   // best never decreases
  let xpEarned = 0, newlyCompleted = false
  if (passed && !l.passed) { l.passed = true; xpEarned = XP[level] }
  if (passed && !d.completed) { d.completed = true; newlyCompleted = true }  // once completed, always completed
  p.xp += xpEarned
  p.latest = { day, level, percent, at: now.toISOString() }
  const k = dayKey(now); if (!p.activity.includes(k)) p.activity.push(k)
  return { passed, xpEarned, newlyCompleted, nextDayUnlocked: d.completed && day < TOTAL_DAYS ? day + 1 : null,
    dayCompleted: d.completed, latest: l.latest, best: l.best, attempts: l.attempts, isNewBest: percent > previousBest, xpTotal: p.xp }
}

export function streak(activity, now = new Date()) {
  const set = new Set(activity); const d = new Date(now)
  if (!set.has(dayKey(d))) d.setUTCDate(d.getUTCDate() - 1)   // today may not be done yet
  let n = 0
  while (set.has(dayKey(d))) { n++; d.setUTCDate(d.getUTCDate() - 1) }
  return n
}

export function summarize(p, now = new Date()) {
  const completedDays = Object.keys(p.days).filter(k => p.days[k].completed).map(Number).sort((a, b) => a - b)
  let best = null
  for (const [day, d] of Object.entries(p.days)) for (const lv of LEVELS)
    if (d[lv] && (!best || d[lv].best > best.percent)) best = { day: +day, level: lv, percent: d[lv].best }
  let currentDay = 1; while (currentDay <= TOTAL_DAYS && p.days[currentDay]?.completed) currentDay++
  return { completedDays, completedCount: completedDays.length, currentDay: currentDay > TOTAL_DAYS ? null : currentDay,
    xp: p.xp, level: Math.floor(p.xp / XP_PER_LEVEL) + 1, xpIntoLevel: p.xp % XP_PER_LEVEL, xpPerLevel: XP_PER_LEVEL,
    streak: streak(p.activity, now), best, latest: p.latest, days: p.days }
}

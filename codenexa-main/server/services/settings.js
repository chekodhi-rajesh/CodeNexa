// Per-learner settings: lesson style, daily goal, leaderboard choice and the Smart Learning Alarm.
// Pure functions (no I/O) so they are easy to test. Anything not recognised is refused, never stored.
export const DEFAULTS = Object.freeze({ lessonStyle: 'notes', dailyGoalMinutes: 30, showOnLeaderboard: false,
  alarm: { enabled: false, time: '18:00', days: [0, 1, 2, 3, 4, 5, 6], sound: true, timezone: '' } })
const STYLES = ['notes', 'steps', 'visual', 'interactive'], GOALS = [15, 30, 45, 60, 90], TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const fail = (message, fields) => Object.assign(new Error(message), { status: 400, fields })
const validZone = (z) => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return true } catch { return false } }
export const mergeSettings = (stored) => ({ ...DEFAULTS, ...(stored || {}),
  alarm: { ...DEFAULTS.alarm, ...(stored?.alarm || {}), days: [...(stored?.alarm?.days ?? DEFAULTS.alarm.days)] } })
export function applyPatch(current, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw fail('Invalid settings.', {})
  const next = mergeSettings(current), errors = {}
  for (const [key, value] of Object.entries(patch)) {
    if (key === 'lessonStyle') STYLES.includes(value) ? (next.lessonStyle = value) : (errors.lessonStyle = 'Choose a lesson style.')
    else if (key === 'dailyGoalMinutes') GOALS.includes(value) ? (next.dailyGoalMinutes = value) : (errors.dailyGoalMinutes = 'Choose a daily goal from the list.')
    else if (key === 'showOnLeaderboard') typeof value === 'boolean' ? (next.showOnLeaderboard = value) : (errors.showOnLeaderboard = 'Must be on or off.')
    else if (key === 'alarm' && value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [k, v] of Object.entries(value)) {
        if (k === 'enabled' || k === 'sound') typeof v === 'boolean' ? (next.alarm[k] = v) : (errors['alarm.' + k] = 'Must be on or off.')
        else if (k === 'time') typeof v === 'string' && TIME.test(v) ? (next.alarm.time = v) : (errors['alarm.time'] = 'Enter a time like 18:30.')
        else if (k === 'days') {
          const ok = Array.isArray(v) && v.length <= 7 && v.every(d => Number.isInteger(d) && d >= 0 && d <= 6)
          ok ? (next.alarm.days = [...new Set(v)].sort((a, b) => a - b)) : (errors['alarm.days'] = 'Choose days of the week.')
        } else if (k === 'timezone') (v === '' || (typeof v === 'string' && v.length <= 64 && validZone(v))) ? (next.alarm.timezone = v) : (errors['alarm.timezone'] = 'Unknown time zone.')
        else errors['alarm.' + k] = 'Unknown setting.'
      }
    } else errors[key] = 'Unknown setting.'
  }
  if (next.alarm.enabled && next.alarm.days.length === 0) errors['alarm.days'] = 'Pick at least one day.'
  if (Object.keys(errors).length) throw fail('Check the highlighted settings.', errors)
  return next
}

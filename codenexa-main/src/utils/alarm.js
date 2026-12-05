// Smart Learning Alarm logic. Pure functions that use the device's local time, so they are easy to test.
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const GRACE_MS = 10 * 60 * 1000   // still fires if the page woke up up to 10 minutes late (sleeping tab, throttled timer)
// Returns today's key when the alarm is due and has not fired yet today, otherwise null.
export function dueAlarm(alarm, now, lastFiredKey) {
  if (!alarm || !alarm.enabled || !Array.isArray(alarm.days) || !alarm.days.includes(now.getDay())) return null
  const [h, m] = alarm.time.split(':').map(Number)
  const late = now - new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0)
  if (late < 0 || late > GRACE_MS) return null
  const key = dayKey(now); return key === lastFiredKey ? null : key
}
export function formatTime(hhmm) { const [h, m] = hhmm.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }
export function describeDays(days) {
  if (days.length === 7) return 'every day'
  if (days.length === 5 && [1, 2, 3, 4, 5].every(d => days.includes(d))) return 'on weekdays'
  return days.length ? 'on ' + days.map(d => DAY_NAMES[d]).join(', ') : 'on no days'
}

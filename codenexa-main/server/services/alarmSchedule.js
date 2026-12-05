// When should the server send a background reminder? Uses the learner's own time zone, so it is right for every country.
const DAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
export function localParts(date, timeZone) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' })
    .formatToParts(date).map(x => [x.type, x.value]))
  return { key: `${p.year}-${p.month}-${p.day}`, day: DAY[p.weekday], minutes: Number(p.hour) * 60 + Number(p.minute) }
}
// Returns the learner's local date (used to send once per day) when a reminder is due now, otherwise null.
// The 10 minute grace window covers a restart or a slow minute of the scheduler.
export function dueForPush(alarm, now, lastKey, graceMinutes = 10) {
  if (!alarm || !alarm.enabled || !alarm.timezone || !alarm.days?.length || !/^\d\d:\d\d$/.test(alarm.time || '')) return null
  let local; try { local = localParts(now, alarm.timezone) } catch { return null }
  if (!alarm.days.includes(local.day)) return null
  const [h, m] = alarm.time.split(':').map(Number), late = local.minutes - (h * 60 + m)
  return late < 0 || late > graceMinutes || local.key === lastKey ? null : local.key
}

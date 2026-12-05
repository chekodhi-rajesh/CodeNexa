import test from 'node:test'
import assert from 'node:assert/strict'
import { dueAlarm, dayKey, formatTime, describeDays } from '../src/utils/alarm.js'
const at = (h, m, day = 18) => new Date(2026, 10, day, h, m, 0)     // 18 Nov 2026 is a Wednesday. Local time, so the tests do not depend on the time zone.
const alarm = { enabled: true, time: '18:00', days: [0, 1, 2, 3, 4, 5, 6] }
test('fires at the chosen time, once per day', () => {
  assert.equal(dueAlarm(alarm, at(18, 0), null), dayKey(at(18, 0)))
  assert.equal(dueAlarm(alarm, at(18, 0), dayKey(at(18, 0))), null)           // already fired today
  assert.equal(dueAlarm(alarm, at(18, 0, 19), dayKey(at(18, 0, 18))), dayKey(at(18, 0, 19)))   // new day fires again
})
test('does not fire early, or after the 10 minute grace window', () => {
  assert.equal(dueAlarm(alarm, at(17, 59), null), null); assert.ok(dueAlarm(alarm, at(18, 5), null)); assert.ok(dueAlarm(alarm, at(18, 10), null))
  assert.equal(dueAlarm(alarm, at(18, 11), null), null); assert.equal(dueAlarm(alarm, at(23, 0), null), null)
})
test('respects the enabled switch and the chosen days', () => {
  assert.equal(dueAlarm({ ...alarm, enabled: false }, at(18, 0), null), null)
  assert.equal(dueAlarm({ ...alarm, days: [1, 2, 4] }, at(18, 0), null), null)           // Wednesday is day 3
  assert.ok(dueAlarm({ ...alarm, days: [3] }, at(18, 0), null))
  assert.equal(dueAlarm(undefined, at(18, 0), null), null); assert.equal(dueAlarm({ enabled: true }, at(18, 0), null), null)
})
test('time and day labels', () => {
  assert.equal(formatTime('00:05'), '12:05 AM'); assert.equal(formatTime('12:00'), '12:00 PM'); assert.equal(formatTime('18:30'), '6:30 PM'); assert.equal(formatTime('07:00'), '7:00 AM')
  assert.equal(describeDays([0, 1, 2, 3, 4, 5, 6]), 'every day'); assert.equal(describeDays([1, 2, 3, 4, 5]), 'on weekdays'); assert.equal(describeDays([1, 3]), 'on Mon, Wed')
})

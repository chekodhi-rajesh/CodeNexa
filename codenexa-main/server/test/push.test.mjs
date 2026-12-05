import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
process.env.CODENEXA_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-'))
const users = await import('../store/userStore.js')
const { dueForPush } = await import('../services/alarmSchedule.js')
const { runOnce } = await import('../services/scheduler.js')
const { validateSubscription } = await import('../services/push.js')
const at = (iso) => new Date(iso)
const alarm = (o = {}) => ({ enabled: true, time: '18:00', days: [0, 1, 2, 3, 4, 5, 6], sound: true, timezone: 'Asia/Kolkata', ...o })   // India is UTC+5:30, so 18:00 there is 12:30 UTC
test('the reminder is due at the learner\'s LOCAL time, in any time zone', () => {
  assert.equal(dueForPush(alarm(), at('2026-11-25T12:30:00Z'), null), '2026-11-25')
  assert.equal(dueForPush(alarm(), at('2026-11-25T18:00:00Z'), null), null)                                   // 18:00 UTC is not 18:00 in India
  assert.equal(dueForPush(alarm({ timezone: 'America/New_York' }), at('2026-11-25T23:00:00Z'), null), '2026-11-25')   // 18:00 EST
  assert.equal(dueForPush(alarm({ timezone: 'Pacific/Auckland' }), at('2026-11-25T05:00:00Z'), null), '2026-11-25')   // 18:00 NZDT, still the 25th
  assert.equal(dueForPush(alarm({ time: '00:05', timezone: 'Asia/Tokyo' }), at('2026-11-24T15:07:00Z'), null), '2026-11-25')   // just after local midnight
})
test('not early, not after the grace window, once per local day, and only on chosen days', () => {
  assert.equal(dueForPush(alarm(), at('2026-11-25T12:29:00Z'), null), null); assert.ok(dueForPush(alarm(), at('2026-11-25T12:40:00Z'), null)); assert.equal(dueForPush(alarm(), at('2026-11-25T12:41:00Z'), null), null)
  assert.equal(dueForPush(alarm(), at('2026-11-25T12:30:00Z'), '2026-11-25'), null); assert.equal(dueForPush(alarm(), at('2026-11-26T12:30:00Z'), '2026-11-25'), '2026-11-26')
  assert.equal(dueForPush(alarm({ days: [1, 2] }), at('2026-11-25T12:30:00Z'), null), null)                      // 25 Nov 2026 is a Wednesday (3)
  for (const bad of [undefined, alarm({ enabled: false }), alarm({ timezone: '' }), alarm({ timezone: 'Mars/Base' }), alarm({ days: [] }), alarm({ time: 'soon' })]) assert.equal(dueForPush(bad, at('2026-11-25T12:30:00Z'), null), null)
})
const sub = (n) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${n}`, keys: { p256dh: 'p'.repeat(87), auth: 'a'.repeat(22) } })
test('only real browser push services are accepted as subscriptions', () => {
  assert.ok(validateSubscription(sub('x'))); assert.ok(validateSubscription({ ...sub('x'), endpoint: 'https://updates.push.services.mozilla.com/wpush/v2/abc' })); assert.ok(validateSubscription({ ...sub('x'), endpoint: 'https://web.push.apple.com/abc' }))
  for (const endpoint of ['https://evil.example.com/x', 'http://fcm.googleapis.com/x', 'https://127.0.0.1/x', 'https://169.254.169.254/latest', 'https://fcm.googleapis.com.evil.com/x', 'https://user:pw@fcm.googleapis.com/x', 'https://fcm.googleapis.com:8443/x', 'not a url'])
    assert.equal(validateSubscription({ ...sub('x'), endpoint }), false, endpoint)
  assert.equal(validateSubscription({ endpoint: sub('x').endpoint }), false); assert.equal(validateSubscription(null), false); assert.equal(validateSubscription({ ...sub('x'), keys: { p256dh: 5, auth: 'a' } }), false)
})
const asha = await users.create({ username: 'asha', email: 'a@x.io', passwordHash: 'h' }), ravi = await users.create({ username: 'ravi', email: 'r@x.io', passwordHash: 'h' }), meena = await users.create({ username: 'meena', email: 'm@x.io', passwordHash: 'h' })
for (const u of [asha, ravi, meena]) await users.updateSettings(u.id, { alarm: { enabled: true, time: '18:00', timezone: 'Asia/Kolkata' } })
await users.addPushSubscription(asha.id, sub('a1')); await users.addPushSubscription(ravi.id, sub('r1')); await users.addPushSubscription(ravi.id, sub('r2'))   // meena has no subscription
await users.updateProgress(asha.id, (p) => { p.days['1'] = { completed: true }; p.days['2'] = { completed: true } })
const sent = [], deps = (send) => ({ listUsers: users.listAlarmUsers, send, markSent: users.markPushSent, removeSub: users.removePushSubscription })
test('the scheduler sends once to each subscribed learner, with their current day, and not again that day', async () => {
  const send = async (s, payload) => { sent.push({ endpoint: s.endpoint, payload }) }
  const now = at('2026-11-25T12:31:00Z'); const stats = await runOnce({ ...deps(send), now })
  assert.deepEqual(stats, { checked: 3, due: 2, sent: 3, removed: 0, failed: 0 })                             // asha 1 device, ravi 2 devices, meena skipped
  assert.match(sent.find(s => s.endpoint.endsWith('/a1')).payload.body, /Day 3 is waiting/); assert.match(sent.find(s => s.endpoint.endsWith('/r1')).payload.body, /Day 1 is waiting/)
  assert.equal((await runOnce({ ...deps(send), now: at('2026-11-25T12:35:00Z') })).sent, 0)                      // already sent today
  assert.equal((await runOnce({ ...deps(send), now: at('2026-11-26T12:31:00Z') })).sent, 3)                      // next day sends again
})
test('dead subscriptions are removed, temporary failures are retried, and one failure does not stop the others', async () => {
  await users.markPushSent(ravi.id, null)
  const send = async (s) => { if (s.endpoint.endsWith('/r1')) throw Object.assign(new Error('gone'), { statusCode: 410 }); if (s.endpoint.endsWith('/r2')) throw Object.assign(new Error('busy'), { statusCode: 503 }) }
  const stats = await runOnce({ ...deps(send), now: at('2026-11-27T12:31:00Z') }); assert.equal(stats.removed, 1); assert.equal(stats.failed, 1)
  assert.deepEqual((await users.findById(ravi.id)).pushSubscriptions.map(s => s.endpoint.split('/').pop()), ['r2'])
  assert.equal((await users.findById(ravi.id)).pushLastKey ?? null, null)                                       // nothing delivered, so it will retry next minute
  assert.equal((await users.findById(asha.id)).pushLastKey, '2026-11-27')
})
test('subscriptions are de-duplicated and capped at the newest five', async () => {
  for (let i = 0; i < 8; i++) await users.addPushSubscription(meena.id, sub('m' + i)); await users.addPushSubscription(meena.id, sub('m7'))
  assert.deepEqual((await users.findById(meena.id)).pushSubscriptions.map(s => s.endpoint.split('/').pop()), ['m3', 'm4', 'm5', 'm6', 'm7'])
  await users.removePushSubscription(meena.id, sub('m3').endpoint); assert.equal((await users.findById(meena.id)).pushSubscriptions.length, 4)
})

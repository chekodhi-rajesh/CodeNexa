import test from 'node:test'
import assert from 'node:assert/strict'
import { compareUser, describeUser } from '../db/compare.js'
const user = () => ({ id: 'u1', username: 'asha', email: 'asha@example.com', passwordHash: '$2a$12$SECRETHASHSECRETHASH', createdAt: '2026-11-01T00:00:00.000Z', progress: { xp: 250, days: { 1: { completed: true, easy: { best: 90 } }, 2: { completed: false } }, activity: ['2026-11-02'] }, settings: { lessonStyle: 'visual' } })
test('identical accounts match, even if the keys come in a different order', () => {
  const b = JSON.parse(JSON.stringify(user())); b.progress = { activity: b.progress.activity, days: b.progress.days, xp: 250 }
  assert.deepEqual(compareUser(user(), b), [])
})
test('every kind of difference is caught and named', () => {
  assert.deepEqual(compareUser(user(), undefined), ['not found in the database'])
  for (const [field, change] of [['passwordHash', (u) => { u.passwordHash = 'x' }], ['email', (u) => { u.email = 'x@y.z' }], ['username', (u) => { u.username = 'x' }], ['id', (u) => { u.id = 'x' }], ['progress', (u) => { u.progress.xp = 1 }], ['settings', (u) => { u.settings.lessonStyle = 'notes' }], ['createdAt', (u) => { u.createdAt = 'x' }]]) {
    const b = user(); change(b); assert.deepEqual(compareUser(user(), b), [`${field} differs`], field)
  }
  const extra = user(); extra.passwordChangedAt = '2026-11-03'; assert.deepEqual(compareUser(user(), extra), ['another field differs'])
})
test('the report never contains passwords, hashes or emails', () => {
  const b = user(); b.passwordHash = '$2a$12$OTHERHASH'; b.email = 'other@example.com'
  const text = JSON.stringify(compareUser(user(), b)); for (const secret of ['SECRETHASH', 'OTHERHASH', 'asha@example.com', 'other@example.com']) assert.ok(!text.includes(secret))
})
test('the summary shows XP and completed days only', () => { assert.deepEqual(describeUser(user()), { xp: 250, daysCompleted: 1 }); assert.deepEqual(describeUser({}), { xp: 0, daysCompleted: 0 }) })

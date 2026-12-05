import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-')); process.env.CODENEXA_DATA_DIR = dir   // never touches real user data
const users = await import('../store/userStore.js')
const { applyPatch, mergeSettings, DEFAULTS } = await import('../services/settings.js')
const { changePassword } = await import('../services/account.js')
const { buildLeaderboard } = await import('../services/leaderboard.js')
const compare = async (plain, hashed) => hashed === 'HASH(' + plain + ')', hash = async (p) => 'HASH(' + p + ')'
const asha = await users.create({ username: 'asha', email: 'a@x.io', passwordHash: 'HASH(Secret123)' })
const ravi = await users.create({ username: 'ravi', email: 'r@x.io', passwordHash: 'HASH(Other1234)' })
const meena = await users.create({ username: 'meena', email: 'm@x.io', passwordHash: 'h' })

test('accounts with no saved settings get the defaults', async () => {
  assert.deepEqual(await users.getSettings(asha.id), mergeSettings(undefined)); assert.equal((await users.getSettings(asha.id)).alarm.enabled, false)
})
test('valid alarm settings are saved, tidied and kept per user', async () => {
  const s = await users.updateSettings(asha.id, { lessonStyle: 'visual', dailyGoalMinutes: 45, alarm: { enabled: true, time: '07:30', days: [5, 1, 1, 3], sound: false, timezone: 'Asia/Kolkata' } })
  assert.deepEqual(s.alarm, { enabled: true, time: '07:30', days: [1, 3, 5], sound: false, timezone: 'Asia/Kolkata' })
  assert.equal((await users.getSettings(asha.id)).lessonStyle, 'visual'); assert.equal((await users.getSettings(ravi.id)).lessonStyle, 'notes')
})
test('a partial update keeps the other settings', async () => {
  const s = await users.updateSettings(asha.id, { alarm: { time: '09:00' } })
  assert.equal(s.alarm.time, '09:00'); assert.equal(s.alarm.enabled, true); assert.equal(s.lessonStyle, 'visual')
})
test('bad settings are refused with a message per field and nothing is saved', async () => {
  const before = JSON.stringify(await users.getSettings(asha.id))
  for (const bad of [{ lessonStyle: 'fancy' }, { dailyGoalMinutes: 7 }, { alarm: { time: '25:61' } }, { alarm: { days: [9] } }, { alarm: { timezone: 'Mars/Base' } }, { alarm: { enabled: 'yes' } }, { alarm: { volume: 5 } }, { isAdmin: true }, 'x', null, [1]])
    await assert.rejects(users.updateSettings(asha.id, bad), (e) => e.status === 400)
  await assert.rejects(users.updateSettings(asha.id, { alarm: { days: [] } }), (e) => Boolean(e.fields['alarm.days']))
  assert.equal(JSON.stringify(await users.getSettings(asha.id)), before)
})
test('password, progress and other fields are untouched by saving settings', async () => {
  const a = await users.findById(asha.id); assert.equal(a.passwordHash, 'HASH(Secret123)'); assert.equal(a.email, 'a@x.io'); assert.ok(a.settings)
})
test('change password: needs the current one, a strong new one, and a different one', async () => {
  const io = { compare, hash }
  await assert.rejects(changePassword(asha.id, 'wrong', 'NewPass123', io), (e) => e.status === 400 && Boolean(e.fields.current))
  await assert.rejects(changePassword(asha.id, 'Secret123', 'weak', io), (e) => Boolean(e.fields.password))
  await assert.rejects(changePassword(asha.id, 'Secret123', 'Secret123', io), (e) => Boolean(e.fields.password))
  assert.equal((await users.findById(asha.id)).passwordHash, 'HASH(Secret123)')                // nothing changed so far
  await changePassword(asha.id, 'Secret123', 'NewPass123', io)
  const a = await users.findById(asha.id); assert.equal(a.passwordHash, 'HASH(NewPass123)'); assert.ok(a.passwordChangedAt)
  assert.equal((await users.findById(ravi.id)).passwordHash, 'HASH(Other1234)')                // other users untouched
})
test('leaderboard: opt-in only, sorted by XP, shows nothing private', async () => {
  await users.updateProgress(asha.id, (p) => { p.xp = 300 }); await users.updateProgress(ravi.id, (p) => { p.xp = 500 }); await users.updateProgress(meena.id, (p) => { p.xp = 900 })
  assert.deepEqual(buildLeaderboard(await users.all()), [])                                     // nobody opted in yet
  await users.updateSettings(asha.id, { showOnLeaderboard: true }); await users.updateSettings(ravi.id, { showOnLeaderboard: true })
  const board = buildLeaderboard(await users.all())
  assert.deepEqual(board.map(r => [r.rank, r.username, r.xp]), [[1, 'ravi', 500], [2, 'asha', 300]])   // meena (900 XP) stays hidden
  assert.deepEqual(Object.keys(board[0]).sort(), ['completed', 'level', 'rank', 'streak', 'username', 'xp'])
})
test('defaults are not shared between users', () => { const a = mergeSettings(undefined); a.alarm.days.push(9); assert.equal(DEFAULTS.alarm.days.length, 7) })

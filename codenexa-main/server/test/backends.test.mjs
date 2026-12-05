import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
process.env.CODENEXA_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-'))    // never touches real user data
const { default: json } = await import('../store/backends/jsonUsers.js')
const { default: pg } = await import('../store/backends/pgUsers.js')
const { setPoolForTests } = await import('../db/pool.js')
const { makeFakePg } = await import('./helpers/fakePg.js')
const fake = makeFakePg(); setPoolForTests(fake)
const pgReset = await import('../store/resetStore.pg.js'), jsonReset = await import('../store/resetStore.json.js')
const doc = (n, extra = {}) => ({ id: 'id-' + n, username: n, email: n.toLowerCase() + '@x.io', passwordHash: 'h', createdAt: '2026-11-25T00:00:00.000Z', progress: {}, ...extra })

// The same checks run against both storage backends, so they must behave identically.
for (const [name, b] of [['JSON file', json], ['PostgreSQL (fake)', pg]]) {
  test(`${name}: insert and find by id, email and username`, async () => {
    await b.insert(doc('Asha')); const found = await b.getById('id-Asha')
    assert.equal(found.email, 'asha@x.io'); assert.equal((await b.getByEmail('asha@x.io')).id, 'id-Asha'); assert.equal((await b.getByUsername('asha')).id, 'id-Asha')
    assert.equal(await b.getById('nope'), undefined)
  })
  test(`${name}: duplicate email or username (any capitals) is refused with 409`, async () => {
    await assert.rejects(b.insert(doc('Other', { email: 'asha@x.io' })), (e) => e.status === 409 && Boolean(e.fields.email))
    await assert.rejects(b.insert(doc('ASHA', { email: 'new@x.io', id: 'id-2' })), (e) => e.status === 409 && Boolean(e.fields.username))
    assert.equal((await b.list()).length, 1)
  })
  test(`${name}: mutate saves changes and returns the result; a failing change saves nothing`, async () => {
    assert.equal(await b.mutate('id-Asha', (u) => { u.xp = 5; return 'ok' }), 'ok'); assert.equal((await b.getById('id-Asha')).xp, 5)
    await assert.rejects(b.mutate('id-Asha', (u) => { u.xp = 999; throw new Error('boom') }), /boom/)
    assert.equal((await b.getById('id-Asha')).xp, 5)
    await assert.rejects(b.mutate('missing', () => 1), (e) => e.status === 404)
  })
  test(`${name}: 20 simultaneous changes never overwrite each other`, async () => {
    await b.mutate('id-Asha', (u) => { u.n = 0 })
    await Promise.all(Array.from({ length: 20 }, () => b.mutate('id-Asha', (u) => { u.n += 1 })))
    assert.equal((await b.getById('id-Asha')).n, 20)
  })
  test(`${name}: lists everyone, and only learners whose alarm is on`, async () => {
    await b.insert(doc('Ravi', { settings: { alarm: { enabled: true } } })); await b.insert(doc('Meena', { settings: { alarm: { enabled: false } } }))
    assert.equal((await b.list()).length, 3); assert.deepEqual((await b.listAlarmUsers()).map(u => u.username), ['Ravi'])
  })
}
test('PostgreSQL: stored records are copies, not shared with the caller', async () => {
  const u = await pg.getById('id-Asha'); u.xp = -1; assert.equal((await pg.getById('id-Asha')).xp, 5)
})
test('reset tokens behave the same in PostgreSQL (fake) and the JSON file', async () => {
  for (const [name, store] of [['pg', pgReset], ['json', jsonReset]]) {
    const t1 = await store.create('id-Asha'); assert.equal(await store.consume(t1), 'id-Asha', name); assert.equal(await store.consume(t1), null, name + ' single use')
    const old = await store.create('id-Asha'); const fresh = await store.create('id-Asha'); assert.equal(await store.consume(old), null, name + ' replaced'); assert.equal(await store.consume(fresh), 'id-Asha')
    assert.equal(await store.consume(await store.create('id-Asha', -1000)), null, name + ' expired'); assert.equal(await store.consume('made-up-token'), null)
  }
})

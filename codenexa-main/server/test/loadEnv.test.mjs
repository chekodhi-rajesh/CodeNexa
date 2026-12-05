import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseEnv, loadEnv } from '../loadEnv.js'
const here = path.dirname(fileURLToPath(import.meta.url)), server = path.join(here, '..')
test('reads settings: comments, blank lines, quotes, export, spaces and Windows line endings', () => {
  const t = parseEnv('# a comment\r\n\r\nA=1\r\nB = two words \r\nexport C="quoted # not a comment"\r\nD=\'single\'\r\nE=value # trailing comment\r\nF=\r\n9BAD=x\r\nnot a setting\r\nG=postgres://u:p@localhost:5432/db')
  assert.deepEqual(t, { A: '1', B: 'two words', C: 'quoted # not a comment', D: 'single', E: 'value', F: '', G: 'postgres://u:p@localhost:5432/db' })
})
test('a setting that is already set is never overridden, and only the NAMES are returned', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-env-')), '.env'); fs.writeFileSync(file, 'KEEP=from-file\nNEW=secret-value\n')
  const env = { KEEP: 'from-terminal' }, r = loadEnv(file, env)
  assert.equal(env.KEEP, 'from-terminal'); assert.equal(env.NEW, 'secret-value'); assert.deepEqual(r, { loaded: true, keys: ['NEW'] }); assert.ok(!JSON.stringify(r).includes('secret-value'))
})
test('a missing .env file is fine, and a file saved with an invisible Windows marker (BOM) still works', () => {
  assert.deepEqual(loadEnv(path.join(os.tmpdir(), 'does-not-exist', '.env'), {}), { loaded: false, keys: [] })
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-env-')), '.env'); fs.writeFileSync(file, '\uFEFFDATABASE_URL=postgres://x\n'); const env = {}; loadEnv(file, env); assert.equal(env.DATABASE_URL, 'postgres://x')
})
test('loadEnv.js never prints anything', () => {
  const url = pathToFileURL(path.join(server, 'loadEnv.js')).href       // a file:// address works on Windows too (a plain C:/... path is not a valid import address)
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(url)})`], { encoding: 'utf8' }); assert.equal(r.stdout + r.stderr, '')
})
test('the app and the migration script load .env BEFORE anything else reads settings', () => {
  const first = (f) => fs.readFileSync(path.join(server, f), 'utf8').split(/\r?\n/).find(l => l.startsWith('import '))
  const hint = '  -> fix: in the server folder run   node tools/add-env-loader.mjs'
  assert.equal(first('index.js'), "import './loadEnv.js'", 'index.js must load .env first.' + hint); assert.equal(first('db/migrate.js'), "import '../loadEnv.js'", 'db/migrate.js must load .env first.' + hint); assert.equal(first('db/verify-import.js'), "import '../loadEnv.js'")
})
test('DATABASE_URL decides the storage: set means PostgreSQL, empty means the JSON file', () => {
  const run = (url) => { const env = { ...process.env }; delete env.DATABASE_URL; if (url !== undefined) env.DATABASE_URL = url   // start from the real environment, so Windows keeps the settings Node needs
    return spawnSync(process.execPath, ['--input-type=module', '-e', `const m = await import('./store/userStore.js'); console.log(m.storageName)`], { cwd: server, encoding: 'utf8', env }).stdout.trim() }
  assert.equal(run('postgres://u:p@localhost:5432/codenexa'), 'postgres'); assert.equal(run(), 'json file'); assert.equal(run(''), 'json file')
})

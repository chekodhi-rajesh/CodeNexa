import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { addLoaderLine } from '../tools/envPatch.js'
const server = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), L = "import './loadEnv.js'"
test('adds the line at the very top and changes nothing else', () => {
  const original = "import express from 'express'\nconst app = express()\napp.listen(4000)\n"
  const r = addLoaderLine(original, L); assert.ok(r.changed); assert.equal(r.text, L + '\n' + original)
})
test('keeps Windows line endings and the invisible Windows marker', () => {
  const crlf = "// header\r\nimport fs from 'fs'\r\nfs.x()\r\n", r = addLoaderLine('\uFEFF' + crlf, L)
  assert.equal(r.text, '\uFEFF' + L + '\r\n' + crlf); assert.ok(!r.text.slice(1).includes('\uFEFF')); assert.ok(r.text.split('\n').every(l => l === '' || l.endsWith('\r') || l === r.text.split('\n').at(-1)))
})
test('running it twice changes nothing the second time', () => {
  const once = addLoaderLine("import a from 'a'\n", L); const twice = addLoaderLine(once.text, L); assert.equal(twice.changed, false); assert.equal(twice.text, once.text)
})
test('a copy of the line in the wrong place is moved to the top, leaving one copy', () => {
  const r = addLoaderLine(`import a from 'a'\n${L}\nimport b from 'b'\n`, L); assert.equal(r.text, `${L}\nimport a from 'a'\nimport b from 'b'\n`); assert.equal(r.text.split(L).length - 1, 1)
})
test('the command line tool patches both files, keeps backups, and never touches the data folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-patch-')), s = path.join(root, 'server')
  fs.mkdirSync(path.join(s, 'tools'), { recursive: true }); fs.mkdirSync(path.join(s, 'db')); fs.mkdirSync(path.join(s, 'data'))
  for (const f of ['add-env-loader.mjs', 'envPatch.js']) fs.copyFileSync(path.join(server, 'tools', f), path.join(s, 'tools', f))
  const idx = "import express from 'express'\r\nconst app = express()\r\n", mig = "// Usage: node db/migrate.js\r\nimport fs from 'fs'\r\n", users = '[{"id":"keep-me"}]'
  fs.writeFileSync(path.join(s, 'index.js'), idx); fs.writeFileSync(path.join(s, 'db', 'migrate.js'), mig); fs.writeFileSync(path.join(s, 'data', 'users.json'), users)
  const run = (...args) => spawnSync(process.execPath, [path.join(s, 'tools', 'add-env-loader.mjs'), ...args], { encoding: 'utf8' })
  const check = run('--check'); assert.match(check.stdout, /NEEDS\s+index\.js/); assert.match(check.stdout, /NEEDS\s+db\/migrate\.js/); assert.equal(fs.readFileSync(path.join(s, 'index.js'), 'utf8'), idx)   // --check changes nothing
  const r = run(); assert.equal(r.status, 0); assert.match(r.stdout, /CHANGED\s+index\.js/); assert.match(r.stdout, /CHANGED\s+db\/migrate\.js/)
  assert.equal(fs.readFileSync(path.join(s, 'index.js'), 'utf8'), "import './loadEnv.js'\r\n" + idx); assert.equal(fs.readFileSync(path.join(s, 'db', 'migrate.js'), 'utf8'), "import '../loadEnv.js'\r\n" + mig)
  assert.equal(fs.readFileSync(path.join(s, 'index.js.bak'), 'utf8'), idx); assert.equal(fs.readFileSync(path.join(s, 'db', 'migrate.js.bak'), 'utf8'), mig)                  // exact originals saved
  const again = run(); assert.match(again.stdout, /OK\s+index\.js/); assert.doesNotMatch(again.stdout, /CHANGED/); assert.equal(fs.readFileSync(path.join(s, 'index.js.bak'), 'utf8'), idx)   // the backup is never overwritten
  assert.equal(fs.readFileSync(path.join(s, 'data', 'users.json'), 'utf8'), users); assert.deepEqual(fs.readdirSync(path.join(s, 'data')), ['users.json'])                       // user data untouched, nothing added to it
})
test('it says so clearly when run in the wrong place', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-patch-')), s = path.join(root, 'server'); fs.mkdirSync(path.join(s, 'tools'), { recursive: true })
  for (const f of ['add-env-loader.mjs', 'envPatch.js']) fs.copyFileSync(path.join(server, 'tools', f), path.join(s, 'tools', f))
  const r = spawnSync(process.execPath, [path.join(s, 'tools', 'add-env-loader.mjs')], { encoding: 'utf8' }); assert.equal(r.status, 1); assert.match(r.stdout, /MISSING\s+index\.js/)
})

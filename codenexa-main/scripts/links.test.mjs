import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
// Every link and redirect in the app must lead to a page that exists. Reads the real source files.
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src')
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
const files = walk(src).filter(f => /\.(jsx|js)$/.test(f)); const read = (f) => fs.readFileSync(f, 'utf8')
const app = read(path.join(src, 'App.jsx'))
const patterns = ['/', ...[...app.matchAll(/path="([^"]+)"/g)].map(m => '/' + m[1])].filter(p => p !== '/*')
const matches = (target) => patterns.some(p => new RegExp('^' + p.replace(/:[^/]+/g, '[^/]+') + '$').test(target))
test('the router defines the pages the app promises', () => {
  for (const p of ['/', '/login', '/register', '/forgot-password', '/reset-password', '/dashboard', '/roadmap', '/library', '/compiler', '/achievements', '/profile', '/settings', '/interview', '/interview/mock', '/interview/coding', '/interview/coding/:id', '/day/:day', '/lesson/:day', '/challenge/:day/:level', '/result/:day/:level'])
    assert.ok(patterns.includes(p), 'missing route ' + p)
})
test('every fixed link (to="/...", navigate and Navigate targets) points at a real route', () => {
  const found = new Set()
  for (const f of files) { const t = read(f)
    for (const m of t.matchAll(/\bto="(\/[^"?#]*)"/g)) found.add(m[1])
    for (const m of t.matchAll(/\bnav\('(\/[^'?#]*)'/g)) found.add(m[1])
    for (const m of t.matchAll(/<Navigate to="(\/[^"?#]*)"/g)) found.add(m[1]) }
  assert.ok(found.size >= 10); for (const l of found) assert.ok(matches(l), 'dead link: ' + l)
})
test('the link builders in routes.js produce real routes', async () => {
  const r = await import('../src/utils/routes.js')
  for (const l of [r.dayPath(3), r.lessonPath(3), r.challengePath(3, 'easy'), r.resultPath(3, 'easy')]) assert.ok(matches(l), l)
})
test('every page file in src/pages is used by the router (no forgotten pages)', () => {
  for (const f of fs.readdirSync(path.join(src, 'pages')).filter(f => f.endsWith('.jsx') && f !== 'Stub.jsx')) assert.ok(app.includes(f.replace('.jsx', '')), 'unused page ' + f)
})
test('the service worker file exists where the app registers it', () => {
  assert.ok(fs.existsSync(path.join(src, '../public/sw.js'))); assert.ok(files.some(f => read(f).includes("register('/sw.js')")))
})

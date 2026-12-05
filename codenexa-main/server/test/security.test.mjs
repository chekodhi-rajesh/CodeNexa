import test from 'node:test'
import assert from 'node:assert/strict'
import { securityHeaders, CSP, cookieSecure, trustProxy, productionWarnings } from '../security.js'
test('always-on headers stop sniffing and framing', () => {
  const h = securityHeaders({ production: false, cspMode: 'off' })
  assert.equal(h['X-Content-Type-Options'], 'nosniff'); assert.equal(h['X-Frame-Options'], 'DENY'); assert.match(h['Referrer-Policy'], /strict-origin/); assert.match(h['Permissions-Policy'], /camera=\(\)/)
  assert.ok(!h['Content-Security-Policy'] && !h['Content-Security-Policy-Report-Only'] && !h['Strict-Transport-Security'])
})
test('CSP mode: production defaults to report-only, development to off, and it can be forced', () => {
  assert.ok(securityHeaders({ production: true, cspMode: undefined })['Content-Security-Policy-Report-Only'])
  assert.ok(!securityHeaders({ production: true, cspMode: undefined })['Content-Security-Policy'])
  assert.deepEqual(Object.keys(securityHeaders({ production: false, cspMode: undefined })).filter(k => k.startsWith('Content-Security')), [])
  assert.ok(securityHeaders({ production: true, cspMode: 'enforce' })['Content-Security-Policy']); assert.ok(!securityHeaders({ production: true, cspMode: 'off' })['Content-Security-Policy-Report-Only'])
  assert.ok(securityHeaders({ production: false, cspMode: 'enforce' })['Content-Security-Policy'])
  assert.ok(securityHeaders({ production: true, cspMode: 'nonsense' })['Content-Security-Policy-Report-Only'])     // unknown value falls back safely
})
test('the CSP allows only what the site needs', () => {
  assert.match(CSP, /default-src 'self'/); assert.match(CSP, /script-src 'self'(;|$)/); assert.match(CSP, /object-src 'none'/); assert.match(CSP, /frame-ancestors 'none'/); assert.match(CSP, /connect-src 'self'/)
  assert.ok(!/unsafe-eval|script-src[^;]*unsafe-inline|\s\*[;\s]|http:/.test(CSP), 'no eval, inline scripts, wildcards or plain http')
  assert.match(CSP, /fonts\.googleapis\.com/); assert.match(CSP, /fonts\.gstatic\.com/); assert.match(CSP, /worker-src 'self'/)    // Google Fonts and the service worker still work
})
test('HSTS only appears in production when switched on', () => {
  assert.match(securityHeaders({ production: true, hsts: true })['Strict-Transport-Security'], /max-age=31536000/)
  assert.ok(!securityHeaders({ production: true, hsts: false })['Strict-Transport-Security']); assert.ok(!securityHeaders({ production: false, hsts: true })['Strict-Transport-Security'])
})
test('secure cookies follow production unless COOKIE_SECURE says otherwise', () => {
  assert.equal(cookieSecure({}), false); assert.equal(cookieSecure({ NODE_ENV: 'production' }), true)
  assert.equal(cookieSecure({ NODE_ENV: 'production', COOKIE_SECURE: 'false' }), false); assert.equal(cookieSecure({ COOKIE_SECURE: 'true' }), true)
})
test('TRUST_PROXY accepts a hop count or a setting', () => {
  assert.equal(trustProxy({}), false); assert.equal(trustProxy({ TRUST_PROXY: '1' }), 1); assert.equal(trustProxy({ TRUST_PROXY: 'loopback' }), 'loopback')
})
test('production warnings list what is missing, and a good setup has none', () => {
  assert.equal(productionWarnings({}).length, 5)
  const good = { JWT_SECRET: 'x'.repeat(40), DATABASE_URL: 'postgres://x', TRUST_PROXY: '1', APP_URL: 'https://learn.example.com', SANDBOX_URL: 'http://127.0.0.1:4100', SANDBOX_TOKEN: 'y'.repeat(20) }
  assert.deepEqual(productionWarnings(good), []); assert.equal(productionWarnings({ ...good, JWT_SECRET: 'short' }).length, 1); assert.equal(productionWarnings({ ...good, APP_URL: 'http://localhost:5173' }).length, 1)
})

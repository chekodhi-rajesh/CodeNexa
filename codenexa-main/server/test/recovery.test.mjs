import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'os'
import fs from 'fs'
import path from 'path'
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cnx-')); process.env.CODENEXA_DATA_DIR = dir   // never touches real user data
const users = await import('../store/userStore.js')
const resets = await import('../store/resetStore.js')
const { requestReset, completeReset } = await import('../services/recovery.js')
const { sendResetEmail } = await import('../services/mailer.js')
const { getGmailCredentials, mailMode } = await import('../config.js')
const { sessionValid } = await import('../services/session.js')
const { validatePassword } = await import('../validate.js')
const hash = async (p) => 'HASH(' + p + ')'     // stands in for bcrypt in these tests
const sent = []; const send = async (to, link) => { sent.push({ to, link }) }
const tokenOf = (link) => new URL(link).searchParams.get('token')
const asha = await users.create({ username: 'asha', email: 'Asha@Example.com', passwordHash: 'old-asha' })
const ravi = await users.create({ username: 'ravi', email: 'ravi@example.com', passwordHash: 'old-ravi' })
await users.updateProgress(ravi.id, (p) => { p.xp = 150; p.days['1'] = { completed: true } })

test('unknown email does nothing and creates no token (no account leak)', async () => {
  await requestReset('nobody@example.com', { baseUrl: 'http://x', send })
  assert.equal(sent.length, 0); assert.ok(!fs.existsSync(path.join(dir, 'resets.json')))
})
test('known email gets a link; only a hash of the token is stored', async () => {
  await requestReset('asha@example.com', { baseUrl: 'http://x', send })
  assert.equal(sent.length, 1); assert.equal(sent[0].to, 'asha@example.com')
  const token = tokenOf(sent[0].link); assert.ok(token.length >= 40)
  assert.ok(!fs.readFileSync(path.join(dir, 'resets.json'), 'utf8').includes(token))
})
test('a weak password is refused and the link stays usable', async () => {
  const token = tokenOf(sent[0].link)
  await assert.rejects(completeReset(token, 'short', hash), (e) => e.status === 400 && Boolean(e.fields.password))
  await assert.rejects(completeReset(token, 'onlyletters', hash), (e) => Boolean(e.fields.password))
  assert.equal(validatePassword('Passw0rdOK'), null)
})
test('a wrong or made-up token cannot reset anything', async () => {
  await assert.rejects(completeReset('x'.repeat(43), 'NewPass123', hash), (e) => e.status === 400 && /invalid or has expired/.test(e.message))
  await assert.rejects(completeReset(undefined, 'NewPass123', hash), (e) => e.status === 400)
  assert.equal((await users.findById(asha.id)).passwordHash, 'old-asha')
})
test('a valid link resets only that user, saves a hash, and works once', async () => {
  const token = tokenOf(sent[0].link)
  await completeReset(token, 'NewPass123', hash)
  const a = await users.findById(asha.id)
  assert.equal(a.passwordHash, 'HASH(NewPass123)'); assert.notEqual(a.passwordHash, 'NewPass123'); assert.ok(a.passwordChangedAt)
  assert.equal((await users.findById(ravi.id)).passwordHash, 'old-ravi')                      // other accounts untouched
  await assert.rejects(completeReset(token, 'Another123', hash), (e) => e.status === 400)    // single use
})
test('a newer request replaces the older link', async () => {
  await requestReset('ravi@example.com', { baseUrl: 'http://x', send }); await requestReset('ravi@example.com', { baseUrl: 'http://x', send })
  const [older, newer] = sent.slice(-2).map(s => tokenOf(s.link))
  await assert.rejects(completeReset(older, 'NewPass123', hash), (e) => e.status === 400)
  await completeReset(newer, 'NewPass123', hash)
  assert.equal((await users.findById(ravi.id)).passwordHash, 'HASH(NewPass123)')
})
test('an expired link is refused', async () => {
  const token = await resets.create(asha.id, -1000)
  await assert.rejects(completeReset(token, 'NewPass123', hash), (e) => e.status === 400)
})
test('existing accounts and progress are preserved', async () => {
  const r = await users.findById(ravi.id)
  assert.equal(r.username, 'ravi'); assert.equal(r.progress.xp, 150); assert.ok(r.progress.days['1'].completed)
  assert.equal((await users.findByEmail('ASHA@example.com')).username, 'asha')
})
test('sessions from before a password change end, but a fresh login works', () => {
  const changed = new Date('2026-11-24T10:00:05.500Z').toISOString(); const sec = (iso) => Math.floor(Date.parse(iso) / 1000)
  assert.ok(sessionValid({ passwordChangedAt: undefined }, 1))                       // never reset: unchanged behaviour
  assert.equal(sessionValid({ passwordChangedAt: changed }, sec(changed) - 60), false)   // old session
  assert.equal(sessionValid({ passwordChangedAt: changed }, sec(changed)), true)          // login in the same second
  assert.equal(sessionValid({ passwordChangedAt: changed }, sec(changed) + 5), true)
  assert.equal(sessionValid(undefined, 1), false)                                    // deleted user
})
test('a corrupt users file is never overwritten', async () => {
  const file = path.join(dir, 'users.json'); const good = fs.readFileSync(file, 'utf8')
  fs.writeFileSync(file, '{ broken')
  await assert.rejects(users.create({ username: 'zed', email: 'z@example.com', passwordHash: 'h' }))
  assert.equal(fs.readFileSync(file, 'utf8'), '{ broken')                            // left alone for recovery
  fs.writeFileSync(file, good)
})

test('Gmail SMTP config detects real credentials and rejects missing or placeholder ones', () => {
  assert.equal(mailMode({}), 'unavailable')
  assert.equal(mailMode({ EMAIL_USER: 'your_gmail_address@gmail.com', EMAIL_PASS: 'your_gmail_app_password_here' }), 'unavailable')
  assert.equal(getGmailCredentials({ EMAIL_USER: 'coder@gmail.com', EMAIL_PASS: '' }), null)
  assert.deepEqual(getGmailCredentials({ EMAIL_USER: ' coder@gmail.com ', EMAIL_PASS: ' abcd efgh ijkl mnop ' }), {
    user: 'coder@gmail.com',
    pass: 'abcd efgh ijkl mnop',
  })
  assert.equal(mailMode({ EMAIL_USER: 'coder@gmail.com', EMAIL_PASS: 'abcd efgh ijkl mnop' }), 'email')
})

test('sendResetEmail uses Gmail SMTP transport with EMAIL_USER and EMAIL_PASS and sends the reset link', async () => {
  let transportOpts = null
  let mailPayload = null
  const fakeCreateTransport = (opts) => {
    transportOpts = opts
    return {
      sendMail: async (msg) => {
        mailPayload = msg
        return { messageId: 'msg-1' }
      },
    }
  }

  const out = await sendResetEmail('asha@example.com', 'http://localhost:4000/reset-password?token=abc123', {
    createTransport: fakeCreateTransport,
    env: { EMAIL_USER: 'codenexa.app@gmail.com', EMAIL_PASS: 'app-pass-123' },
  })

  assert.equal(out, 'email')
  assert.equal(transportOpts.service, 'gmail')
  assert.deepEqual(transportOpts.auth, { user: 'codenexa.app@gmail.com', pass: 'app-pass-123' })
  assert.equal(mailPayload.to, 'asha@example.com')
  assert.match(mailPayload.subject, /Reset your CodeNexa password/)
  assert.match(mailPayload.text, /http:\/\/localhost:4000\/reset-password\?token=abc123/)
  assert.match(mailPayload.html, /http:\/\/localhost:4000\/reset-password\?token=abc123/)
})

test('sendResetEmail fails cleanly with 503 when unconfigured and 502 when SMTP send fails, cleaning up unused tokens', async () => {
  await assert.rejects(
    () => sendResetEmail('asha@example.com', 'http://localhost:4000/reset-password?token=abc', { env: {} }),
    (err) => err.status === 503 && /EMAIL_USER/.test(err.message)
  )

  const failingSend = async (to, link) =>
    sendResetEmail(to, link, {
      createTransport: () => ({
        sendMail: async () => {
          throw new Error('Invalid login: 535-5.7.8 Username and Password not accepted')
        },
      }),
      env: { EMAIL_USER: 'codenexa.app@gmail.com', EMAIL_PASS: 'wrong-pass' },
    })

  await assert.rejects(
    () => requestReset('asha@example.com', { baseUrl: 'http://localhost:4000', send: failingSend }),
    (err) => err.status === 502 && /Could not send the password reset email/.test(err.message)
  )
  assert.equal(fs.readFileSync(path.join(dir, 'resets.json'), 'utf8'), '[]')
})

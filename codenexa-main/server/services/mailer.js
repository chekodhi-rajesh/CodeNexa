import { isProd, mailMode } from '../config.js'
// Sends the password reset link. No fake email: with no mail server configured, development mode prints the
// link in this terminal, and production refuses to expose it anywhere.
export async function sendResetEmail(to, link) {
  const mode = mailMode()
  if (mode === 'email') {
    try {
      const { default: nodemailer } = await import('nodemailer')   // optional dependency: npm install nodemailer
      const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true', auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined })
      await transport.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject: 'Reset your CodeNexa password',
        text: `Open this link to choose a new password. It works for 30 minutes.\n\n${link}\n\nIf you did not ask for this, ignore this email.` })
      return 'email'
    } catch (e) { console.error('[mail] Could not send the reset email:', e.message); return 'failed' }
  }
  if (!isProd) { console.log(`\n[DEV MODE] Password reset link for ${to} (valid 30 minutes):\n  ${link}\n`); return 'dev' }
  console.warn('[mail] SMTP is not configured. The password reset email was NOT sent.'); return 'none'
}

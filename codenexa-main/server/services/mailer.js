import { getGmailCredentials, mailMode } from '../config.js'

const escapeHtml = (str) =>
  String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function createTransportConfig(env = process.env) {
  const gmail = getGmailCredentials(env)
  if (gmail) {
    return {
      service: 'gmail',
      auth: { user: gmail.user, pass: gmail.pass },
      from: env.MAIL_FROM?.trim() || `CodeNexa <${gmail.user}>`,
    }
  }

  if (env.SMTP_HOST?.trim()) {
    return {
      host: env.SMTP_HOST.trim(),
      port: Number(env.SMTP_PORT) || 587,
      secure: env.SMTP_SECURE === 'true',
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      from: env.MAIL_FROM?.trim() || env.SMTP_USER,
    }
  }

  return null
}

// Sends a real password reset email via Nodemailer (Gmail SMTP or custom SMTP).
export async function sendResetEmail(to, link, { createTransport, env = process.env } = {}) {
  const cfg = createTransportConfig(env)
  if (!cfg || mailMode(env) !== 'email') {
    const err = new Error('Password reset email service is not configured. Set EMAIL_USER and EMAIL_PASS in server/.env.')
    err.status = 503
    throw err
  }

  let transportFactory = createTransport
  if (!transportFactory) {
    const { default: nodemailer } = await import('nodemailer')
    transportFactory = nodemailer.createTransport.bind(nodemailer)
  }

  const { from, ...transportOptions } = cfg
  const transport = transportFactory(transportOptions)

  try {
    const safeLink = escapeHtml(link)
    await transport.sendMail({
      from,
      to,
      subject: 'Reset your CodeNexa password',
      text: [
        'We received a request to reset your CodeNexa password.',
        '',
        'Open this link to choose a new password (valid for 30 minutes, single use):',
        link,
        '',
        'If you did not request this, you can safely ignore this email.',
      ].join('\n'),
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827;max-width:520px;margin:0 auto;">
          <h2 style="margin-bottom:12px;">Reset your CodeNexa password</h2>
          <p>We received a request to reset your CodeNexa password.</p>
          <p style="margin:20px 0;">
            <a href="${safeLink}" style="display:inline-block;padding:12px 20px;background:#2f7bff;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
              Reset Password
            </a>
          </p>
          <p style="font-size:14px;color:#4b5563;">This link expires in <strong>30 minutes</strong> and can only be used once.</p>
          <p style="font-size:13px;color:#6b7280;">If the button doesn't work, copy and paste this link into your browser:<br>${safeLink}</p>
          <p style="font-size:13px;color:#6b7280;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    })
    return 'email'
  } catch (e) {
    console.error('[mail] Could not send the reset email:', e.message)
    const err = new Error('Could not send the password reset email right now. Please check email settings or try again later.')
    err.status = 502
    throw err
  }
}

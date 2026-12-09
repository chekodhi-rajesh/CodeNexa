import * as users from '../store/userStore.js'
import * as resets from '../store/resetStore.js'
import { validatePassword } from '../validate.js'
const fail = (status, message, fields) => Object.assign(new Error(message), { status, fields })
// Step 1. Never tells the caller whether the email has an account: unknown emails simply do nothing.
export async function requestReset(email, { baseUrl, send }) {
  const user = await users.findByEmail(email)
  if (!user) return { sent: false }
  const token = await resets.create(user.id)
  try {
    await send(user.email, `${baseUrl}/reset-password?token=${token}`)
    return { sent: true }
  } catch (err) {
    await resets.consume(token).catch(() => {})
    throw err
  }
}
// Step 2. Only the person holding a valid, unexpired, unused link can change that one user's password.
export async function completeReset(token, password, hash) {
  const problem = validatePassword(password)
  if (problem) throw fail(400, 'Check the highlighted fields.', { password: problem })   // token is kept so they can try again
  if (typeof token !== 'string' || token.length < 20 || token.length > 200) throw fail(400, 'This reset link is invalid or has expired. Please request a new one.')
  const userId = await resets.consume(token)
  if (!userId) throw fail(400, 'This reset link is invalid or has expired. Please request a new one.')
  await users.updatePassword(userId, await hash(password))
}

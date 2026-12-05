import * as users from '../store/userStore.js'
import { validatePassword } from '../validate.js'
const fail = (status, message, fields = {}) => Object.assign(new Error(message), { status, fields })
// Changing your own password needs the current one. compare/hash are passed in so tests do not need bcrypt.
export async function changePassword(userId, current, next, { compare, hash }) {
  if (typeof current !== 'string' || !current) throw fail(400, 'Enter your current password.', { current: 'Enter your current password.' })
  const problem = validatePassword(next); if (problem) throw fail(400, 'Check the highlighted fields.', { password: problem })
  const user = await users.findById(userId); if (!user) throw fail(401, 'Please log in again.')
  if (!(await compare(current, user.passwordHash))) throw fail(400, 'Your current password is incorrect.', { current: 'Incorrect password.' })
  if (await compare(next, user.passwordHash)) throw fail(400, 'The new password must be different from the current one.', { password: 'Choose a different password.' })
  await users.updatePassword(userId, await hash(next))
}

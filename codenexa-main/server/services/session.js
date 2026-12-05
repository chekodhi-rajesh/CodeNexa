// A session started before the user's last password change is no longer valid.
// iat is the token's issue time in seconds. Comparing in whole seconds lets a login right after a reset work.
export function sessionValid(user, iat) {
  if (!user) return false
  if (!user.passwordChangedAt) return true     // accounts that never reset keep working unchanged
  return iat >= Math.floor(Date.parse(user.passwordChangedAt) / 1000)
}

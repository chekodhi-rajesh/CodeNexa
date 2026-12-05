// Web Push (reminders when the browser is closed). Needs VAPID keys: run "npm run vapid" and put them in server/.env.
export const pushConfigured = () => Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY)
export const vapidPublicKey = () => process.env.VAPID_PUBLIC_KEY || ''
// The server will only ever call the real push services of the major browsers. Without this list a learner could
// register any web address as a "subscription" and make the server send requests to it.
const HOSTS = [/^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/]
export function validateSubscription(sub) {
  if (!sub || typeof sub.endpoint !== 'string' || sub.endpoint.length > 1000 || typeof sub.keys?.p256dh !== 'string' || sub.keys.p256dh.length > 200 || typeof sub.keys?.auth !== 'string' || sub.keys.auth.length > 100) return false
  let url; try { url = new URL(sub.endpoint) } catch { return false }
  return url.protocol === 'https:' && !url.username && !url.password && !url.port && HOSTS.some(h => h.test(url.hostname))
}
export async function makeSender() {
  const { default: webpush } = await import('web-push')   // npm install web-push
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY)
  return (sub, payload) => webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, JSON.stringify(payload), { TTL: 3600 })
}

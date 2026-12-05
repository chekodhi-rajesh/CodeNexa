// Browser notification helpers. Everything fails quietly: a reminder must never break the page.
export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window
export const permission = () => (notificationsSupported() ? Notification.permission : 'unsupported')
export async function requestPermission() {
  if (!notificationsSupported()) return 'unsupported'
  try { return await Notification.requestPermission() } catch { return Notification.permission }
}
export async function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
  try { return await navigator.serviceWorker.register('/sw.js') } catch { return null }
}
export async function showReminder({ title, body, url = '/dashboard' }) {
  if (permission() !== 'granted') return false
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) { await reg.showNotification(title, { body, tag: 'codenexa-daily', data: { url } }); return true } } catch { /* fall through */ }
  try { new Notification(title, { body, tag: 'codenexa-daily' }); return true } catch { return false }
}
// A short chime made with the Web Audio API (no sound file). Browsers may block it until you have clicked on the page.
export function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return
    const ctx = new Ctx(), osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime
    osc.type = 'sine'; osc.frequency.value = 880; gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.2, t + 0.05); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(t + 1); setTimeout(() => ctx.close && ctx.close(), 1300)
  } catch { /* sound is optional */ }
}
// ---- Background reminders (Web Push). They reach this device even when CodeNexa is closed, if the server has push set up.
export const pushSupported = () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined' && 'PushManager' in window && notificationsSupported()
const keyBytes = (b64url) => { const raw = atob((b64url + '='.repeat((4 - (b64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, (c) => c.charCodeAt(0)) }
export async function currentPushSubscription() {
  try { const reg = await navigator.serviceWorker.getRegistration(); return (await reg?.pushManager.getSubscription()) || null } catch { return null }
}
// Subscribes this browser and returns the subscription to send to the server.
export async function enablePush(publicKey) {
  await registerServiceWorker(); const reg = await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }))
  return sub.toJSON()
}
// Unsubscribes this browser and returns the old endpoint (so the server can forget it).
export async function disablePush() { const sub = await currentPushSubscription(); if (!sub) return null; const endpoint = sub.endpoint; await sub.unsubscribe(); return endpoint }

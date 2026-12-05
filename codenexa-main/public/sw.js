// CodeNexa service worker: shows reminder notifications and opens the dashboard when one is clicked.
// It also handles "push" messages, so the Phase 8 server-side scheduler can reach learners with the browser closed.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {} } catch { /* plain text push */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Time to learn Python! 🐍',
    { body: d.body || 'Your daily CodeNexa mission is waiting.', tag: 'codenexa-daily', data: { url: d.url || '/dashboard' } }))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/dashboard'
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if ('focus' in c) { if (c.navigate) c.navigate(url); return c.focus() }
    return self.clients.openWindow(url)
  }))
})

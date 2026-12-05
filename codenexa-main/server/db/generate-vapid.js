// Prints a new VAPID key pair for push notifications. Usage: npm run vapid   (then copy the lines into server/.env)
const { default: webpush } = await import('web-push')
const k = webpush.generateVAPIDKeys()
console.log(`VAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}\nVAPID_SUBJECT=mailto:you@example.com`)

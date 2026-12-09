// Starts the code runner. Run it on a machine with Docker, and keep its port private: only the CodeNexa API should reach it.
import { createApp } from './app.js'
const token = process.env.SANDBOX_TOKEN
if (!token || token.length < 16) { console.error('Set SANDBOX_TOKEN to a secret of at least 16 characters (the CodeNexa API uses the same value).'); process.exit(1) }
const host = process.env.SANDBOX_HOST || '127.0.0.1', port = Number(process.env.SANDBOX_PORT) || Number(process.env.PORT) || 4100
createApp({ token, maxConcurrent: Number(process.env.SANDBOX_CONCURRENCY) || 2 }).listen(port, host, () => console.log(`CodeNexa sandbox on http://${host}:${port} (Docker image: ${process.env.SANDBOX_IMAGE || 'python:3.12-alpine'})`))

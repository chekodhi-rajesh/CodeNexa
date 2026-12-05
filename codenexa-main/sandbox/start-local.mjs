import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const sandboxDir = path.dirname(fileURLToPath(import.meta.url))
const serverEnvPath = path.resolve(sandboxDir, '../server/.env')

if (!process.env.SANDBOX_TOKEN && fs.existsSync(serverEnvPath)) {
  for (const raw of fs.readFileSync(serverEnvPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const k = line.slice(0, eq).trim()
    const v = line.slice(eq + 1).trim()
    if ((k === 'SANDBOX_TOKEN' || k === 'SANDBOX_PORT' || k === 'SANDBOX_MODE') && !process.env[k]) {
      process.env[k] = v
    }
  }
}

process.env.SANDBOX_MODE = process.env.SANDBOX_MODE || 'local'
process.env.SANDBOX_TOKEN = process.env.SANDBOX_TOKEN || 'codenexa-local-sandbox-token-dev-only'

await import('./server.js')

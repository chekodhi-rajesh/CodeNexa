// Reads server/.env (if it exists) and fills in any setting that is not already set. Values are never printed.
// A setting that is already set in Windows or in your terminal always wins over the .env file.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
export function parseEnv(text) {
  const out = {}
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || line.startsWith('#')) continue
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/); if (!m) continue
    let v = m[2].trim()
    if (v.length >= 2 && ((v[0] === '"' && v.at(-1) === '"') || (v[0] === "'" && v.at(-1) === "'"))) v = v.slice(1, -1)
    else v = v.replace(/\s+#.*$/, '')   // a trailing "# comment" on an unquoted value
    out[m[1]] = v
  }
  return out
}
// Returns only the NAMES of the settings it filled in, never their values.
export function loadEnv(file = path.join(path.dirname(fileURLToPath(import.meta.url)), '.env'), env = process.env) {
  let text; try { text = fs.readFileSync(file, 'utf8') } catch { return { loaded: false, keys: [] } }
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1)   // some Windows editors add an invisible marker at the start
  const keys = []
  for (const [k, v] of Object.entries(parseEnv(text))) if (env[k] === undefined) { env[k] = v; keys.push(k) }
  return { loaded: true, keys }
}
loadEnv()

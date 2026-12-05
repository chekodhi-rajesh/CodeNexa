// Small JSON file store shared by users.json and resets.json.
// Safe by design: a missing file reads as empty, but an unreadable or corrupt file THROWS, so it is never
// silently replaced by an almost-empty one. Writes go to a temp file first, then replace the real file.
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
export const dataDir = () => process.env.CODENEXA_DATA_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '../data')
export function jsonFile(name) {
  const file = () => path.join(dataDir(), name)
  let queue = Promise.resolve()
  return {
    async read() {
      try { const text = await fs.readFile(file(), 'utf8'); return text.trim() ? JSON.parse(text) : [] }
      catch (e) { if (e.code === 'ENOENT') return []; throw e }
    },
    async write(data) {
      await fs.mkdir(dataDir(), { recursive: true })
      const tmp = file() + '.tmp'
      await fs.writeFile(tmp, JSON.stringify(data, null, 2)); await fs.rename(tmp, file())
    },
    lock: (fn) => (queue = queue.then(fn, fn)),   // one write at a time
  }
}

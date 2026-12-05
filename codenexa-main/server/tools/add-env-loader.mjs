// Usage (inside the server folder):  node tools/add-env-loader.mjs [--check]
// Makes server/index.js and server/db/migrate.js read server/.env before anything else. Nothing else in those files is changed.
// The first time, it saves a copy next to each file (index.js.bak, migrate.js.bak). It never touches server/data.
// --check only reports what it would do, and changes nothing.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { addLoaderLine } from './envPatch.js'
const server = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), checkOnly = process.argv.includes('--check')
const targets = [['index.js', "import './loadEnv.js'"], ['db/migrate.js', "import '../loadEnv.js'"]]
let missing = false
for (const [rel, line] of targets) {
  const file = path.join(server, ...rel.split('/'))
  if (!fs.existsSync(file)) { console.log(`MISSING  ${rel}: file not found (is this the right project?)`); missing = true; continue }
  const { text, changed } = addLoaderLine(fs.readFileSync(file, 'utf8'), line)
  if (!changed) { console.log(`OK       ${rel}: already reads .env first`); continue }
  if (checkOnly) { console.log(`NEEDS    ${rel}: would add ${line} as the first line`); continue }
  if (!fs.existsSync(file + '.bak')) fs.copyFileSync(file, file + '.bak')   // keep the very first original
  fs.writeFileSync(file, text)
  console.log(`CHANGED  ${rel}: added ${line} as the first line (original saved as ${rel}.bak)`)
}
process.exitCode = missing ? 1 : 0

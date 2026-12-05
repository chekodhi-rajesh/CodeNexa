import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const serverDir = path.join(rootDir, 'server')
const sandboxDir = path.join(rootDir, 'sandbox')
const isWindows = process.platform === 'win32'
const npmCmd = isWindows ? 'npm.cmd' : 'npm'

const sandboxProc = spawn('node', ['start-local.mjs'], {
  cwd: sandboxDir,
  stdio: 'inherit',
})

const serverProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: serverDir,
  stdio: 'inherit',
  shell: isWindows,
})

const viteProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWindows,
})

function shutdown() {
  sandboxProc.kill()
  serverProc.kill()
  viteProc.kill()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
sandboxProc.on('exit', (code) => {
  if (code && code !== 0) shutdown()
})
serverProc.on('exit', (code) => {
  if (code && code !== 0) shutdown()
})
viteProc.on('exit', (code) => {
  if (code && code !== 0) shutdown()
})

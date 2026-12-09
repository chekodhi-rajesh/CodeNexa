// Runs learner Python code inside a locked-down Docker container. The code NEVER runs in this process or on the API server.
import { spawn } from 'node:child_process'
import crypto from 'node:crypto'
export const LIMITS = {
  timeoutMs: Number(process.env.SANDBOX_TIMEOUT_MS) || 6000,   // wall-clock time per test, including container start
  memoryMb: 64, cpus: '0.5', pids: 32, cpuSeconds: 5,
  maxOutput: 64 * 1024, maxStderr: 2048, maxCode: 10000, maxInput: 2000, maxTests: 10 }
// The program inside the container: run the code from the CODE environment variable. -I isolates Python from the environment and site folders.
const BOOTSTRAP = "import os;exec(compile(os.environ['CODE'],'solution.py','exec'),{'__name__':'__main__'})"
export function buildDockerArgs(name, { image = process.env.SANDBOX_IMAGE || 'python:3.12-alpine', runtime = process.env.SANDBOX_RUNTIME, limits = LIMITS } = {}) {
  return ['run', '--rm', '-i', '--name', name,
    '--network', 'none',                                         // no network at all
    '--memory', `${limits.memoryMb}m`, '--memory-swap', `${limits.memoryMb}m`,   // memory cap, no swap
    '--cpus', limits.cpus, '--pids-limit', String(limits.pids),  // CPU share and process count (stops fork bombs)
    '--ulimit', `cpu=${limits.cpuSeconds}`, '--ulimit', 'nofile=64:64', '--ulimit', 'fsize=1048576',
    '--read-only', '--tmpfs', '/tmp:rw,noexec,nosuid,size=8m',   // read-only disk, small scratch space
    '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',  // no extra Linux powers
    '--user', '65534:65534',                                     // an unprivileged user
    ...(runtime ? ['--runtime', runtime] : []),                   // optional stronger isolation, for example gVisor (runsc)
    '-e', 'PYTHONDONTWRITEBYTECODE=1', '-e', 'PYTHONUNBUFFERED=1', '-e', 'CODE',   // CODE takes its value from the docker process environment
    image, 'python', '-I', '-c', BOOTSTRAP]
}
// Runs learner Python code in a child process and collects stdout/stderr/exit status.
function collectChild(child, { stdin, timeoutMs, maxOutput, onTimeout }) {
  return new Promise((resolve) => {
    let out = '', err = '', truncated = false, timedOut = false, done = false
    const finish = (extra) => { if (done) return; done = true; clearTimeout(timer); resolve({ stdout: out, stderr: err, truncated, timedOut, exitCode: null, ...extra }) }
    const stopChild = () => { onTimeout?.(); child.kill('SIGKILL') }
    const timer = setTimeout(() => { timedOut = true; stopChild() }, timeoutMs)
    child.stdout.on('data', (d) => { out += d; if (out.length > maxOutput) { out = out.slice(0, maxOutput); truncated = true; stopChild() } })
    child.stderr.on('data', (d) => { err += d; if (err.length > maxOutput) err = err.slice(0, maxOutput) })
    child.stdin.on('error', () => {}); child.stdin.end(stdin)
    child.on('error', (e) => finish({ error: e.message }))
    child.on('close', (code) => finish({ exitCode: code }))
  })
}
// Starts docker and collects the result. Kills the container on timeout or when the output is too large.
export function runProcess(args, { stdin, env, timeoutMs, maxOutput, name }) {
  const child = spawn('docker', args, { env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'pipe'] })
  const killContainer = () => { try { spawn('docker', ['rm', '-f', name], { stdio: 'ignore' }).on('error', () => {}) } catch { /* ignore */ } }
  return collectChild(child, { stdin, timeoutMs, maxOutput, onTimeout: killContainer })
}
// Local development fallback when Docker is not installed (enabled only when SANDBOX_MODE=local).
export function runLocalProcess({ stdin, env, timeoutMs, maxOutput, pythonBin = process.env.PYTHON_BIN }) {
  const candidates = pythonBin
    ? [pythonBin]
    : process.platform === 'win32'
    ? ['python', 'py', 'python3']
    : ['python3', 'python']

  const safeBaseEnv = {
    PATH: process.env.PATH || '',
    ...(process.platform === 'win32' && process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}),
    PYTHONDONTWRITEBYTECODE: '1',
    PYTHONUNBUFFERED: '1',
  }

  const runWith = (index) => {
    const bin = candidates[index]
    const child = spawn(bin, ['-I', '-c', BOOTSTRAP], {
      env: { ...safeBaseEnv, ...env },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    return collectChild(child, { stdin, timeoutMs, maxOutput }).then((res) => {
      if (res.error && /ENOENT/i.test(res.error) && index + 1 < candidates.length) {
        return runWith(index + 1)
      }
      return res
    })
  }

  return runWith(0)
}
// Runs the code once for each input (each in its own fresh container) and returns the raw results.
export async function runCode(code, inputs, { run = runProcess, localRun = runLocalProcess, limits = LIMITS, mode = process.env.SANDBOX_MODE } = {}) {
  const results = []
  const isLocal = mode === 'local'
  for (const input of inputs) {
    const name = 'cnx-' + crypto.randomBytes(6).toString('hex')
    const r = isLocal
      ? await localRun({ stdin: input, env: { CODE: code }, timeoutMs: limits.timeoutMs, maxOutput: limits.maxOutput })
      : await run(buildDockerArgs(name, { limits }), { stdin: input, env: { CODE: code }, timeoutMs: limits.timeoutMs, maxOutput: limits.maxOutput, name })
    if (r.error) throw Object.assign(new Error((isLocal ? 'Python is not available: ' : 'Docker is not available: ') + r.error), { status: 503 })
    results.push({ stdout: r.stdout, stderr: r.stderr.slice(-limits.maxStderr), exitCode: r.exitCode, timedOut: r.timedOut, truncated: r.truncated })
  }
  return results
}

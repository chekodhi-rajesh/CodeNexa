import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const serverProc = spawn('node', ['server/index.js'], { stdio: 'inherit' });
const viteProc = spawn(npmCmd, ['run', 'dev'], {
  stdio: 'inherit',
  shell: isWindows,
});

function shutdown() {
  serverProc.kill();
  viteProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
serverProc.on('exit', (code) => {
  if (code && code !== 0) shutdown();
});
viteProc.on('exit', (code) => {
  if (code && code !== 0) shutdown();
});

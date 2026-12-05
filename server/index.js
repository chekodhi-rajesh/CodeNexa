import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { askCodeNexaBot } from '../src/features/nexabot/chatService.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

/**
 * Load .env values into process.env if not already set (zero external deps).
 */
function loadDotEnv() {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT || 3001);
const MAX_BODY_BYTES = 1024 * 64;

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let bytes = 0;

    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        const err = new Error('Request payload too large.');
        err.status = 413;
        reject(err);
        req.destroy();
        return;
      }
      body += chunk.toString('utf8');
    });

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        const err = new Error('Invalid JSON body.');
        err.status = 400;
        reject(err);
      }
    });

    req.on('error', reject);
  });
}

export async function handleChatRequest(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/health') {
    const hasKey =
      Boolean(process.env.GEMINI_API_KEY) &&
      process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here';
    sendJson(res, 200, { ok: true, mode: hasKey ? 'gemini' : 'demo' });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/codenexa-chat') {
    try {
      const payload = await readJsonBody(req);
      const result = await askCodeNexaBot({
        message: payload.message,
        history: payload.history,
        currentDay: payload.currentDay,
        currentTopic: payload.currentTopic,
        learnerName: payload.learnerName,
      });
      sendJson(res, 200, result);
    } catch (err) {
      const status = err?.status || 500;
      sendJson(res, status, {
        error: err?.message || 'Unexpected server error.',
      });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}

export function createChatServer() {
  return http.createServer(handleChatRequest);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const server = createChatServer();
  server.listen(PORT, () => {
    console.log(`CodeNexa chat API listening on http://localhost:${PORT}`);
  });
}

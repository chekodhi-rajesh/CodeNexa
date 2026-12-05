import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { getDayInfo, CURRICULUM_DAYS } from '../src/features/nexabot/curriculum.mjs';
import {
  askCodeNexaBot,
  buildSystemPrompt,
  sanitizeHistory,
} from '../src/features/nexabot/chatService.mjs';
import { handleChatRequest } from '../server/index.js';

describe('CodeNexa Curriculum', () => {
  it('contains all 45 days in sequence', () => {
    assert.equal(CURRICULUM_DAYS.length, 45);
    assert.equal(getDayInfo(1)?.day, 1);
    assert.equal(getDayInfo(45)?.day, 45);
    assert.equal(getDayInfo(0), null);
    assert.equal(getDayInfo(46), null);
  });
});

describe('CodeNexa Chat Service', () => {
  it('includes day context and runnable example rule in system prompt', () => {
    const prompt = buildSystemPrompt({ currentDay: 12, learnerName: 'Riya' });
    assert.match(prompt, /Day 12 of 45/);
    assert.match(prompt, /for Loops/i);
    assert.match(prompt, /Riya/);
    assert.match(prompt, /```python/);
  });

  it('sanitizes and limits conversation history', () => {
    const history = Array.from({ length: 20 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: `Msg ${i}`,
    }));
    const cleaned = sanitizeHistory([
      ...history,
      { role: 'system', content: 'should be ignored' },
      { role: 'user', content: '   ' },
    ]);
    assert.equal(cleaned.length, 12);
    assert.equal(cleaned[0].parts[0].text, 'Msg 8');
    assert.equal(cleaned[1].role, 'model');
  });

  it('returns helpful demo python code when GEMINI_API_KEY is missing', async () => {
    const result = await askCodeNexaBot({
      message: 'How does a for loop work?',
      currentDay: 12,
      apiKey: '',
    });
    assert.equal(result.mode, 'demo');
    assert.match(result.reply, /```python/);
    assert.match(result.reply, /print\(/);
  });

  it('calls Gemini API when a key is provided', async () => {
    let capturedUrl = '';
    const fakeFetch = async (url) => {
      capturedUrl = url;
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: 'Here is a list example:\n```python\nprint([1, 2])\n```' }],
              },
            },
          ],
        }),
      };
    };

    const result = await askCodeNexaBot({
      message: 'What is a list?',
      currentDay: 15,
      apiKey: 'test-key-123',
      model: 'gemini-2.5-flash',
      fetchImpl: fakeFetch,
    });

    assert.equal(result.mode, 'gemini');
    assert.match(capturedUrl, /gemini-2\.5-flash:generateContent/);
    assert.match(result.reply, /print\(\[1, 2\]\)/);
  });

  it('rejects empty messages with status 400', async () => {
    await assert.rejects(
      () => askCodeNexaBot({ message: '   ', apiKey: 'test-key' }),
      (err) => err.status === 400
    );
  });
});

async function invokeHandler(method, url, bodyObj) {
  const req = Readable.from(bodyObj ? [JSON.stringify(bodyObj)] : []);
  req.method = method;
  req.url = url;
  req.destroy = () => {};

  return new Promise((resolve) => {
    let statusCode = 200;
    let rawBody = '';
    const res = {
      writeHead(code) {
        statusCode = code;
      },
      end(chunk = '') {
        rawBody += chunk;
        resolve({
          status: statusCode,
          json: rawBody ? JSON.parse(rawBody) : null,
        });
      },
    };
    handleChatRequest(req, res);
  });
}

describe('CodeNexa HTTP Server', () => {
  it('responds to /api/health and /api/codenexa-chat', async () => {
    const health = await invokeHandler('GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.ok, true);

    const chat = await invokeHandler('POST', '/api/codenexa-chat', {
      message: 'Explain functions simply',
      currentDay: 22,
    });
    assert.equal(chat.status, 200);
    assert.match(chat.json.reply, /def calculate_xp/);
  });
});

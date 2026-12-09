import test from 'node:test'
import assert from 'node:assert/strict'
import { askNexaBot, buildSystemPrompt, generateDemoReply, sanitizeHistory } from '../services/nexabot.js'
import { parseRunPayload } from '../routes/nexabot.js'

test('buildSystemPrompt includes CodeNexa context and runnable python guideline', () => {
  const prompt = buildSystemPrompt({
    currentDay: 10,
    currentTopic: 'for loop and range()',
    currentGroup: 'Control Flow',
    objectives: ['Repeat code with for', 'Generate numbers with range()'],
    learnerName: 'Chekodhi',
  })
  assert.match(prompt, /Ask Nexa about Python/)
  assert.match(prompt, /Day 10 \(Control Flow\)/)
  assert.match(prompt, /for loop and range\(\)/)
  assert.match(prompt, /Chekodhi/)
  assert.match(prompt, /```python/)
})

test('sanitizeHistory keeps only valid roles and trims to 12 messages', () => {
  const items = Array.from({ length: 18 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: `Turn ${i}`,
  }))
  const cleaned = sanitizeHistory([...items, { role: 'system', content: 'ignore' }])
  assert.equal(cleaned.length, 12)
  assert.equal(cleaned[0].parts[0].text, 'Turn 6')
  assert.equal(cleaned[1].role, 'model')
})

test('askNexaBot falls back to demo mode with runnable python code when key is missing', async () => {
  const out = await askNexaBot({
    message: 'How does a while loop work?',
    currentDay: 11,
    currentTopic: 'while loop',
    apiKey: '',
  })
  assert.equal(out.mode, 'demo')
  assert.match(out.reply, /```python/)
  assert.match(out.reply, /print\(/)
})

test('askNexaBot calls Gemini API when key is provided', async () => {
  let calledUrl = ''
  const fakeFetch = async (url) => {
    calledUrl = url
    return {
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Try:\n```python\nprint("hi")\n```' }] } }],
      }),
    }
  }
  const out = await askNexaBot({
    message: 'Explain print()',
    currentDay: 1,
    apiKey: 'fake-key-123',
    model: 'gemini-2.5-flash',
    fetchImpl: fakeFetch,
  })
  assert.equal(out.mode, 'gemini')
  assert.match(calledUrl, /gemini-2\.5-flash:generateContent/)
  assert.match(out.reply, /print\("hi"\)/)
})

test('askNexaBot rejects empty messages with status 400', async () => {
  await assert.rejects(
    () => askNexaBot({ message: '   ', apiKey: 'fake-key' }),
    (err) => err.status === 400
  )
})

test('parseRunPayload accepts code with optional stdin and validates limits', () => {
  assert.deepEqual(parseRunPayload({ code: 'print(1)' }), { code: 'print(1)', stdin: '' })
  assert.deepEqual(parseRunPayload({ code: 'print(input())', stdin: 'hello\n' }), {
    code: 'print(input())',
    stdin: 'hello\n',
  })
  assert.match(parseRunPayload({ code: '   ' }).error, /1 to 10,000/)
  assert.match(parseRunPayload({ code: 'print(1)', stdin: 123 }).error, /up to 2,000/)
  assert.match(parseRunPayload({ code: 'print(1)', stdin: 'x'.repeat(2001) }).error, /up to 2,000/)
})

test('generateDemoReply prioritizes specific Python topics over common words like "in" or "is"', () => {
  const cls = generateDemoReply({ message: 'class in python' })
  assert.match(cls, /class Hero|Object-Oriented/i)

  const str = generateDemoReply({ message: 'string slicing in python' })
  assert.match(str, /Strings are indexed|slicing|word\[/i)

  const loop = generateDemoReply({ message: 'for loop in python' })
  assert.match(loop, /for i in range/i)
})

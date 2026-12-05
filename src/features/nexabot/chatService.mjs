import { getDayInfo } from './curriculum.mjs';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_HISTORY_MESSAGES = 12;
const MAX_TEXT_LENGTH = 4000;

/**
 * Build the system instruction tailored for CodeNexa's 45-day Python learners.
 */
export function buildSystemPrompt({ currentDay, currentTopic, learnerName } = {}) {
  const dayInfo = getDayInfo(currentDay);
  const resolvedTopic = currentTopic?.trim() || dayInfo?.topic;

  const contextLines = [];
  if (learnerName?.trim()) {
    contextLines.push(`- Learner name: ${learnerName.trim()}`);
  }
  if (dayInfo) {
    contextLines.push(`- Learner's current quest: Day ${dayInfo.day} of 45 (${dayInfo.phase})`);
  } else if (typeof currentDay === 'number') {
    contextLines.push(`- Learner's current quest: Day ${currentDay} of 45`);
  }
  if (resolvedTopic) {
    contextLines.push(`- Current topic: ${resolvedTopic}`);
  }

  const contextBlock =
    contextLines.length > 0
      ? `\nCurrent Learner Context:\n${contextLines.join('\n')}\n`
      : '';

  return `You are NexaBot, the friendly in-game Python tutor built into CodeNexa — a 45-day game-based Python learning website.
${contextBlock}
Your teaching style:
1. Beginner-first & encouraging: Explain concepts in plain, simple language using relatable analogies before introducing technical terms.
2. Concise & focused: Keep answers easy to scan right inside a small floating chat widget so learners never lose momentum in their coding quest.
3. Runnable Python examples: Whenever explaining a concept or syntax, include a short, self-contained \`\`\`python code example that uses \`print(...)\` to show clear output. Avoid \`input()\` in runnable examples (use sample variables instead so learners can click "Run" immediately in the browser).
4. Helpful debugging without spoiling: If a learner pastes broken Python code, gently explain *why* the error happened, highlight the exact line or concept, and show a clean working example.
5. Stay on track: Focus on Python, programming logic, debugging, and the 45-day CodeNexa learning path. If asked something unrelated, kindly steer the conversation back to Python.`;
}

/**
 * Normalize and bound conversation history for Gemini's contents format.
 */
export function sanitizeHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant' || item.role === 'model') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((item) => ({
      role: item.role === 'user' ? 'user' : 'model',
      parts: [{ text: item.content.trim().slice(0, MAX_TEXT_LENGTH) }],
    }));
}

const DEMO_TOPICS = [
  {
    keywords: ['loop', 'for', 'while', 'range'],
    reply: `A **loop** lets Python repeat an action automatically without copying code over and over!

- Use a \`for\` loop when you know how many times to repeat.
- Use a \`while\` loop when you want to repeat *until* a condition changes.

\`\`\`python
# Level up 3 times in CodeNexa!
for level in range(1, 4):
    print(f"Quest cleared! Welcome to Level {level}")
\`\`\`

Try clicking **Run** above to see it execute!`,
  },
  {
    keywords: ['list', 'tuple', 'array', 'difference'],
    reply: `Think of a **list** as an editable backpack, and a **tuple** as a locked treasure chest:

- **List** (\`[...]\`): You can add, remove, or change items anytime.
- **Tuple** (\`(...)\`): Fixed once created — great for data that shouldn't change.

\`\`\`python
inventory = ["potion", "sword"]
inventory.append("shield")  # lists can grow!
print("Backpack:", inventory)

spawn_point = (10, 25)      # tuple stays fixed
print("Spawn X, Y:", spawn_point[0], spawn_point[1])
\`\`\``,
  },
  {
    keywords: ['indent', 'indentationerror', 'syntax', 'error', 'bug', 'traceback'],
    reply: `Python uses **indentation** (spaces at the start of a line) to group code inside \`if\`, \`for\`, and \`def\` blocks.

An \`IndentationError\` usually means:
1. A line after \`:\` is missing 4 spaces, or
2. Spaces and tabs were mixed on the same block.

\`\`\`python
xp = 120
if xp >= 100:
    print("Rank Up! You unlocked a badge.")
    print("Keep going!")
\`\`\``,
  },
  {
    keywords: ['function', 'def', 'return', 'parameter'],
    reply: `A **function** is a reusable mini-spell you define once with \`def\` and call whenever you need it!

- **Parameters** are the inputs you pass in.
- \`return\` sends the final result back to your game.

\`\`\`python
def calculate_xp(quests_done, bonus=10):
    total = quests_done * 50 + bonus
    return total

score = calculate_xp(3)
print("Total XP earned:", score)
\`\`\``,
  },
  {
    keywords: ['dict', 'dictionary', 'key', 'value'],
    reply: `A **dictionary** stores data as **key → value** pairs, just like a player stats card!

\`\`\`python
player = {
    "name": "Aria",
    "day": 19,
    "xp": 450
}

print("Player:", player["name"])
print("XP:", player.get("xp"))
\`\`\``,
  },
];

/**
 * Generates an instant offline response when GEMINI_API_KEY is not configured yet.
 */
export function generateDemoReply({ message, currentDay, currentTopic }) {
  const lower = message.toLowerCase();
  const matched = DEMO_TOPICS.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );

  const dayInfo = getDayInfo(currentDay);
  const topicLabel = currentTopic?.trim() || dayInfo?.topic;
  const contextNote = dayInfo
    ? `\n\n_Quest Context: Day ${dayInfo.day} — ${topicLabel}._`
    : '';

  if (matched) {
    return `${matched.reply}${contextNote}\n\n> **Demo Mode:** Add your \`GEMINI_API_KEY\` in \`.env\` to unlock live Gemini answers for any Python question!`;
  }

  return `Great question! Here is a quick runnable Python starter example${topicLabel ? ` while you practice **${topicLabel}**` : ''}:

\`\`\`python
day = ${dayInfo?.day ?? 1}
topic = "${topicLabel ?? 'Python Basics'}"
print(f"CodeNexa Day {day}: Practicing {topic}!")

# Quick mini-example: variables + loop
for step in range(1, 4):
    print(f"Step {step} complete!")
\`\`\`

Click **Run** on the code block above to test it live!${contextNote}

> **Demo Mode:** Add your \`GEMINI_API_KEY\` in \`.env\` to unlock full AI answers from Gemini for any Python doubt or code snippet.`;
}

function isPlaceholderKey(apiKey) {
  if (!apiKey || typeof apiKey !== 'string') return true;
  const trimmed = apiKey.trim();
  return trimmed.length === 0 || trimmed === 'your_gemini_api_key_here';
}

/**
 * Core chat handler shared by the Node server and Next.js API routes.
 */
export async function askCodeNexaBot({
  message,
  history = [],
  currentDay,
  currentTopic,
  learnerName,
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
  fetchImpl = globalThis.fetch,
}) {
  if (typeof message !== 'string' || message.trim().length === 0) {
    const err = new Error('Please type a Python question first.');
    err.status = 400;
    throw err;
  }

  const cleanMessage = message.trim().slice(0, MAX_TEXT_LENGTH);

  if (isPlaceholderKey(apiKey)) {
    return {
      reply: generateDemoReply({
        message: cleanMessage,
        currentDay,
        currentTopic,
      }),
      mode: 'demo',
      model: 'demo-local',
    };
  }

  const contents = [
    ...sanitizeHistory(history),
    {
      role: 'user',
      parts: [{ text: cleanMessage }],
    },
  ];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [
          {
            text: buildSystemPrompt({ currentDay, currentTopic, learnerName }),
          },
        ],
      },
      contents,
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    let detail = `Gemini API error (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        detail = errJson.error.message;
      }
    } catch {
      // Keep status-based fallback message if response body is not JSON.
    }

    const err = new Error(
      response.status === 429
        ? 'NexaBot is getting lots of questions right now. Please try again in a few seconds!'
        : detail
    );
    err.status = response.status === 429 ? 429 : 502;
    throw err;
  }

  const data = await response.json();
  const replyText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p?.text ?? '')
    .join('')
    .trim();

  if (!replyText) {
    const err = new Error('NexaBot could not generate an answer for that prompt. Try rephrasing your Python question.');
    err.status = 502;
    throw err;
  }

  return {
    reply: replyText,
    mode: 'gemini',
    model,
  };
}

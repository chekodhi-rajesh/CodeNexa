const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_HISTORY_MESSAGES = 12;
const MAX_TEXT_LENGTH = 4000;

export function buildSystemPrompt({
  currentDay,
  currentTopic,
  currentGroup,
  objectives,
  learnerName,
} = {}) {
  const contextLines = [];

  if (typeof learnerName === 'string' && learnerName.trim()) {
    contextLines.push(`- Learner username: ${learnerName.trim()}`);
  }
  if (typeof currentDay === 'number' && Number.isInteger(currentDay) && currentDay >= 1) {
    const groupPart = currentGroup?.trim() ? ` (${currentGroup.trim()})` : '';
    contextLines.push(`- Learner's active day: Day ${currentDay}${groupPart}`);
  }
  if (typeof currentTopic === 'string' && currentTopic.trim()) {
    contextLines.push(`- Current lesson topic: ${currentTopic.trim()}`);
  }
  if (Array.isArray(objectives) && objectives.length > 0) {
    const cleanObjectives = objectives
      .filter((o) => typeof o === 'string' && o.trim())
      .slice(0, 4);
    if (cleanObjectives.length > 0) {
      contextLines.push(`- Learning objectives: ${cleanObjectives.join('; ')}`);
    }
  }

  const contextBlock =
    contextLines.length > 0
      ? `\nCurrent CodeNexa Context:\n${contextLines.join('\n')}\n`
      : '';

  return `You are "Ask Nexa about Python", the friendly in-game Python tutor built into CodeNexa — a game-based Python learning website.
${contextBlock}
Your teaching style:
1. Beginner-first & encouraging: Explain concepts in plain, simple language using relatable analogies before introducing technical jargon.
2. Concise & scannable: Keep answers clear and compact inside the floating chat drawer so learners can quickly solve their doubt and continue their quest.
3. Runnable Python examples: Whenever explaining a concept or syntax, include a short, self-contained \`\`\`python code example that uses \`print(...)\` to show clear output. Avoid \`input()\` in runnable examples (use sample variables instead so learners can click "Run" immediately).
4. Helpful debugging without spoiling: If a learner pastes broken Python code or a challenge error, gently explain *why* it happened, point out the fix, and show a clean example without spoiling full quiz answers.
5. Stay on track: Focus on Python, programming logic, debugging, and the CodeNexa learning path. If asked unrelated topics, politely guide the learner back to Python.`;
}

export function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];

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

const KNOWLEDGE_BASE = [
  {
    days: [1],
    keywords: ['print', 'hello world', 'install', 'first program', '.py'],
    reply: `\`print()\` displays text or values on the screen!

- Put text inside quotes: \`"Hello"\` or \`'Hello'\`.
- Numbers don't need quotes: \`print(42)\`.
- Use \`sep="-"\` to change what separates multiple values, and \`end=" "\` to stay on the same line.

\`\`\`python
print("Hello, CodeNexa!")
print("Day", 1, "complete", sep=" - ")
\`\`\``,
  },
  {
    days: [2],
    keywords: ['variable', 'naming', 'assign', 'reassign', 'snake_case'],
    reply: `A **variable** is a labeled box that stores a value in memory!

**Naming rules:**
- Start with a letter or \`_\` (never a digit like \`2user\`).
- Only use letters, numbers, and \`_\` (no spaces or \`-\`).
- Avoid Python keywords like \`for\`, \`if\`, or \`class\`.

\`\`\`python
player_name = "Ria"
xp = 50
xp = xp + 25  # reassigning updates the value
print(player_name, "now has", xp, "XP")
\`\`\``,
  },
  {
    days: [3],
    keywords: ['data type', 'type(', 'int', 'float', 'bool', 'boolean'],
    reply: `Python has four core beginner **data types**:

- \`int\`: whole numbers (\`10\`, \`-3\`)
- \`float\`: decimal numbers (\`3.14\`, \`10 / 2\` -> \`5.0\`)
- \`str\`: text inside quotes (\`"Python"\`)
- \`bool\`: \`True\` or \`False\` (capitalized, no quotes)

\`\`\`python
items = [42, 3.5, "CodeNexa", True]
for value in items:
    print(value, "->", type(value))
\`\`\``,
  },
  {
    days: [4],
    keywords: ['conversion', 'casting', 'int(', 'str(', 'float(', 'valueerror'],
    reply: `**Type conversion** turns one data type into another:

- \`int("8")\` → \`8\` (note: \`int(7.9)\` drops decimals to \`7\`)
- \`float(4)\` → \`4.0\`
- \`str(10)\` → \`"10"\`

\`\`\`python
score_text = "45"
bonus = 5
total = int(score_text) + bonus
print("Total:", total, "| As text:", str(total))
\`\`\``,
  },
  {
    days: [5],
    keywords: ['arithmetic', 'operator', 'floor', '//', '%', 'modulo', '**', 'remainder'],
    reply: `Key Python **arithmetic & assignment operators**:

- \`/\` normal division (always gives a \`float\`), \`//\` floor division (whole number part)
- \`%\` remainder (modulo), \`**\` power (exponent)
- \`+=\`, \`-=\` update a variable in place, \`==\` compares equality

\`\`\`python
print("9 // 2 =", 9 // 2)
print("9 % 4 =", 9 % 4)
print("2 ** 4 =", 2 ** 4)
\`\`\``,
  },
  {
    days: [6],
    keywords: ['logical', 'bitwise', 'identity', 'membership', 'and', 'or', 'not', 'is', 'in'],
    reply: `Python lets you combine and test conditions cleanly:

- **Logical:** \`and\` (both True), \`or\` (either True), \`not\` (flips True/False)
- **Membership:** \`"a" in "banana"\` checks if a value is inside
- **Identity:** \`is\` checks if two names point to the exact same object

\`\`\`python
age = 16
print("Teenager?", 13 <= age <= 19)
print("Has 'py'?", "py" in "python")
print("Both true?", age > 10 and "p" in "python")
\`\`\``,
  },
  {
    days: [7],
    keywords: ['input(', 'f-string', 'f"', 'format'],
    reply: `\`input()\` always returns a **string** (\`str\`), even if the user types digits—wrap it in \`int()\` or \`float()\` for math!

And **f-strings** (\`f"..."\`) let you drop variables straight inside \`{ }\`:

\`\`\`python
name = "Asha"
day = 7
print(f"Welcome {name}! You reached Day {day}.")
\`\`\``,
  },
  {
    days: [8, 9],
    keywords: ['if', 'elif', 'else', 'condition', 'ternary', 'nested'],
    reply: `Python makes decisions with \`if\`, \`elif\`, and \`else\`:

- Always end \`if\`, \`elif\`, and \`else\` lines with a colon \`:\` and indent the block by 4 spaces.
- The **first** condition that is \`True\` runs, and the rest are skipped.

\`\`\`python
score = 78
if score >= 90:
    grade = "A"
elif score >= 70:
    grade = "B"
else:
    grade = "Keep practicing!"
print("Result:", grade)
\`\`\``,
  },
  {
    days: [10, 11, 12, 13],
    keywords: ['loop', 'for', 'while', 'range', 'break', 'continue', 'pass', 'pattern'],
    reply: `A **loop** repeats code automatically:

- **\`for\` loop:** best when looping over \`range()\` or a sequence.
- **\`while\` loop:** best when repeating *until* a condition changes.
- **\`break\`** exits the loop; **\`continue\`** skips to the next round.

\`\`\`python
for i in range(1, 6):
    if i == 3:
        continue  # skip 3
    print("*" * i)
\`\`\``,
  },
  {
    days: [14, 15],
    keywords: ['string', 'slice', 'slicing', 'upper', 'lower', 'split', 'replace', 'strip', 'index'],
    reply: `Strings are indexed starting at **0** (and **-1** counts from the end) and are **immutable** (methods return a new string):

- \`s[1:4]\` slices from index 1 up to (not including) 4.
- \`s[::-1]\` reverses the string.
- \`.strip()\`, \`.upper()\`, \`.replace()\`, and \`.split()\` are everyday string tools.

\`\`\`python
word = "  Python  ".strip()
print("First & last:", word[0], word[-1])
print("Reversed:", word[::-1])
print("Split:", "a-b-c".split("-"))
\`\`\``,
  },
  {
    days: [16, 17],
    keywords: ['list', 'append', 'pop', 'sort', 'comprehension', 'nested list', 'grid'],
    reply: `A **list** (\`[...]\`) is an ordered, changeable collection:

- Add with \`.append(x)\`, sort with \`.sort()\` or \`sorted()\`, remove last with \`.pop()\`.
- **List comprehensions** build new lists cleanly in one line: \`[x * x for x in range(1, 5)]\`.

\`\`\`python
nums = [3, 1, 2]
nums.append(4)
print("Sorted:", sorted(nums))
print("Squares:", [n * n for n in nums])
\`\`\``,
  },
  {
    days: [18],
    keywords: ['tuple', 'immutable', 'unpack', 'difference between list and tuple'],
    reply: `Think of a **list** as an editable backpack, and a **tuple** as a locked treasure chest:

- **List** (\`[...]\`): Mutable — can add, remove, or change items.
- **Tuple** (\`(...)\`): Immutable — cannot be modified after creation (a 1-item tuple needs a trailing comma: \`(5,)\`).

\`\`\`python
point = (10, 25)
x, y = point  # unpacking
print("X:", x, "Y:", y)
\`\`\``,
  },
  {
    days: [19],
    keywords: ['set', 'unique', 'union', 'intersection', 'duplicate'],
    reply: `A **set** (\`{...}\`) stores **unique** items with no duplicates (create an empty one with \`set()\`, not \`{}\`):

- \`a | b\` = union (all items)
- \`a & b\` = intersection (items in both)

\`\`\`python
nums = [1, 2, 2, 3, 3]
print("Unique:", set(nums))
print("Common:", {1, 2, 3} & {2, 3, 4})
\`\`\``,
  },
  {
    days: [20, 21],
    keywords: ['dict', 'dictionary', 'key', 'value', 'get(', 'items(', 'keyerror'],
    reply: `A **dictionary** stores **key → value** pairs:

- Look up safely with \`d.get("key", default)\` so missing keys don't raise \`KeyError\`.
- Loop over pairs with \`for k, v in d.items():\`.

\`\`\`python
player = {"name": "Aria", "xp": 450}
player["level"] = 5
print("Name:", player["name"], "| Coins:", player.get("coins", 0))
\`\`\``,
  },
  {
    days: [22, 23, 24],
    keywords: ['function', 'def', 'return', 'parameter', 'argument', 'args', 'kwargs', 'scope', 'global'],
    reply: `A **function** is a reusable block defined with \`def\`:

- **Parameters** take inputs (you can give defaults like \`bonus=10\`).
- \`return\` sends the answer back (without \`return\`, a function returns \`None\`).
- \`*args\` collects extra positional arguments into a tuple; \`**kwargs\` collects keyword arguments into a dict.

\`\`\`python
def calculate_xp(quests_done, bonus=10):
    return quests_done * 50 + bonus

print("Total XP:", calculate_xp(3))
\`\`\``,
  },
  {
    days: [25, 26],
    keywords: ['lambda', 'map', 'filter', 'reduce', 'recursion', 'recursive', 'base case'],
    reply: `- **\`lambda\`**: a quick one-line function, often paired with \`map()\` and \`filter()\`.
- **Recursion**: a function calling itself, which MUST have a **base case** so it stops instead of hitting \`RecursionError\`.

\`\`\`python
nums = [1, 2, 3, 4]
evens = list(filter(lambda x: x % 2 == 0, nums))
print("Evens:", evens)
\`\`\``,
  },
  {
    days: [27],
    keywords: ['module', 'import', 'package', 'math', 'random', 'counter'],
    reply: `Use \`import\` to bring in Python's built-in **modules** (like \`math\`, \`random\`, \`collections\`):

\`\`\`python
import math
from collections import Counter

print("sqrt(25):", math.sqrt(25))
print("Counts:", Counter("codenexa"))
\`\`\``,
  },
  {
    days: [28, 29, 30, 31, 32, 33],
    keywords: ['class', 'object', 'oop', '__init__', 'self', 'inherit', 'polymorphism', 'super', 'encapsulation', 'dunder', '__str__', 'classmethod', 'staticmethod'],
    reply: `In **Object-Oriented Programming (OOP)**:

- A **\`class\`** is the blueprint; an **object** is an instance built from it.
- **\`__init__(self, ...)\`** sets initial attributes on \`self\` when the object is created.
- **Inheritance** (\`class Dog(Animal):\`) lets child classes reuse and override parent methods (calling \`super()\` when extending).

\`\`\`python
class Hero:
    def __init__(self, name, hp=100):
        self.name = name
        self.hp = hp

    def __str__(self):
        return f"{self.name} (HP: {self.hp})"

print(Hero("Nova"))
\`\`\``,
  },
  {
    days: [34],
    keywords: ['try', 'except', 'finally', 'exception', 'raise', 'zerodivisionerror'],
    reply: `Use **\`try / except\`** to handle runtime errors gracefully without crashing:

- Put risky code inside \`try:\`, handle specific errors in \`except ValueError:\`, and put always-run cleanup in \`finally:\`.

\`\`\`python
for raw in ["42", "abc"]:
    try:
        print("Parsed:", int(raw))
    except ValueError:
        print(f"{raw!r} is not a valid integer!")
\`\`\``,
  },
  {
    days: [35, 36],
    keywords: ['file', 'open(', 'with open', 'json', 'csv', 'readlines'],
    reply: `Always open files with **\`with open(...) as f:\`** so Python closes the file automatically:

- Modes: \`"r"\` read, \`"w"\` write (overwrites), \`"a"\` append.
- For JSON data, use \`json.loads(text)\` (text → Python) and \`json.dumps(obj)\` (Python → text).

\`\`\`python
import json
data = json.loads('{"course": "CodeNexa", "days": 45}')
print(data["course"], "has", data["days"], "days")
\`\`\``,
  },
  {
    days: [37, 38, 39, 40],
    keywords: ['iterator', 'generator', 'yield', 'closure', 'decorator', '@', 'regex', 're.', 'enumerate', 'zip', 'context manager'],
    reply: `Advanced Python tools make code concise and memory-friendly:

- **Generators (\`yield\`)** produce values one at a time on demand.
- **Decorators (\`@name\`)** wrap a function to add extra behavior.
- **\`enumerate()\`** gives \`(index, item)\` pairs; **\`zip()\`** pairs items across lists; **\`re\`** matches text patterns.

\`\`\`python
def evens(n):
    for i in range(0, n + 1, 2):
        yield i

print("Evens:", list(evens(6)))
\`\`\``,
  },
  {
    days: [41, 42, 43, 44, 45],
    keywords: ['project', 'guessing game', 'student management', 'to-do', 'todo', 'quiz', 'final challenge', 'capstone'],
    reply: `When building a **Python project** (Days 41–45), break it into three clean parts:

1. **Data storage:** use a \`list\` or \`dict\` (and JSON/text files if saving to disk).
2. **Functions:** give each action its own \`def\` (e.g., \`add_task\`, \`show_tasks\`).
3. **Main loop:** use \`while True:\` with \`if/elif/else\` and \`break\` on exit.

\`\`\`python
tasks = ["Learn loops", "Build CodeNexa project"]
for idx, task in enumerate(tasks, start=1):
    print(f"{idx}. {task}")
\`\`\``,
  },
  {
    keywords: ['indent', 'indentationerror', 'syntaxerror', 'nameerror', 'typeerror', 'indexerror', 'traceback', 'error', 'bug'],
    reply: `Here are the most common Python errors and how to fix them:

- **\`IndentationError\`**: Use a consistent 4 spaces after \`:\` on \`if\`, \`for\`, \`while\`, and \`def\`.
- **\`NameError\`**: Variable or function name was misspelled or used before assigning it.
- **\`TypeError\`**: Mixing incompatible types (e.g., \`"5" + 2\` → use \`int("5") + 2\`).
- **\`IndexError\` / \`KeyError\`**: Accessing an index beyond the list length or a missing dict key (use \`.get()\`).

\`\`\`python
xp = 120
if xp >= 100:
    print("Rank Up! Badge unlocked.")
\`\`\``,
  },
];

export function generateDemoReply({ message, currentDay, currentTopic }) {
  const lower = message.toLowerCase();

  // 1. Try keyword match on the learner's question first
  let matched = KNOWLEDGE_BASE.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );

  // 2. Next try matching the current topic string or currentDay syllabus slot
  if (!matched && currentTopic) {
    const topicLower = currentTopic.toLowerCase();
    matched = KNOWLEDGE_BASE.find((entry) =>
      entry.keywords.some((kw) => topicLower.includes(kw))
    );
  }
  if (!matched && typeof currentDay === 'number') {
    matched = KNOWLEDGE_BASE.find((entry) => entry.days?.includes(currentDay));
  }

  const dayNote =
    typeof currentDay === 'number' && currentDay >= 1
      ? `\n\n_Quest Context: Day ${currentDay}${currentTopic ? ` — ${currentTopic}` : ''}._`
      : '';

  if (matched) {
    return `${matched.reply}${dayNote}\n\n> **Instant Tutor Mode:** Add your \`GEMINI_API_KEY\` in \`server/.env\` whenever you want open-ended Gemini AI answers for custom code debugging.`;
  }

  return `Here is a quick runnable Python example${currentTopic ? ` for **${currentTopic}**` : ''}:

\`\`\`python
day = ${typeof currentDay === 'number' && currentDay >= 1 ? currentDay : 1}
topic = "${(currentTopic || 'Python Basics').replace(/"/g, '\\"')}"
print(f"CodeNexa Day {day}: Practicing {topic}!")
\`\`\`

Click **Run ▶** above to execute it, or ask about a specific concept (like \`variables\`, \`if/else\`, \`loops\`, \`lists\`, \`functions\`, \`classes\`, or paste an error)!${dayNote}`;
}

function isPlaceholderKey(apiKey) {
  if (!apiKey || typeof apiKey !== 'string') return true;
  const trimmed = apiKey.trim();
  return trimmed.length === 0 || trimmed === 'your_gemini_api_key_here';
}

export async function askNexaBot({
  message,
  history = [],
  currentDay,
  currentTopic,
  currentGroup,
  objectives,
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
      model: 'instant-tutor',
    };
  }

  const contents = [
    ...sanitizeHistory(history),
    { role: 'user', parts: [{ text: cleanMessage }] },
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
            text: buildSystemPrompt({
              currentDay,
              currentTopic,
              currentGroup,
              objectives,
              learnerName,
            }),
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
      // Keep status-based fallback message.
    }

    const err = new Error(
      response.status === 429
        ? 'Ask Nexa about Python is busy right now. Please try again in a few seconds!'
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
    const err = new Error(
      'Could not generate an answer for that question. Try rephrasing your Python doubt.'
    );
    err.status = 502;
    throw err;
  }

  return {
    reply: replyText,
    mode: 'gemini',
    model,
  };
}

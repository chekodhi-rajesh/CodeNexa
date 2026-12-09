/**
 * Default scratchpad and pure helpers for the Python Practice Compiler.
 */

export const DEFAULT_COMPILER_CODE = `# Write your Python code here
print("Hello, Python!")
`

export function insertIndent(value, selectionStart, selectionEnd, spaces = '    ') {
  const nextValue = value.slice(0, selectionStart) + spaces + value.slice(selectionEnd)
  const nextCursor = selectionStart + spaces.length
  return { value: nextValue, cursor: nextCursor }
}

export function getNexaStorageKey(userId) {
  return userId ? `codenexa.nexabot.messages.${userId}` : 'codenexa.nexabot.messages.guest'
}

export function getCompilerDraftKey(userId) {
  return userId ? `codenexa.compiler.draft.${userId}` : 'codenexa.compiler.draft.guest'
}

export function cleanPythonError(error) {
  if (typeof error !== 'string') return error
  const lines = error.split(/\r?\n/)
  const filtered = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (
      /File "<string>", line 1, in <module>/.test(line) &&
      lines[i + 1] &&
      /os\.environ\['CODE'\]/.test(lines[i + 1])
    ) {
      i += 1
      if (lines[i + 1] && /^\s*\^+\s*$/.test(lines[i + 1])) i += 1
      continue
    }
    filtered.push(
      line
        .replace(/File "solution\.py"/g, 'File "main.py"')
        .replace(/File "<codenexa>"/g, 'File "main.py"')
    )
  }
  return filtered.join('\n').trim()
}

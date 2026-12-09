import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cleanPythonError,
  DEFAULT_COMPILER_CODE,
  getCompilerDraftKey,
  getNexaStorageKey,
  insertIndent,
} from '../src/data/compilerTemplates.js'

test('default compiler code provides a runnable python starter', () => {
  assert.match(DEFAULT_COMPILER_CODE, /print\(/)
})

test('insertIndent inserts 4 spaces and returns updated cursor position', () => {
  const res = insertIndent('if True:\nprint(1)', 9, 9)
  assert.equal(res.value, 'if True:\n    print(1)')
  assert.equal(res.cursor, 13)
})

test('cleanPythonError strips internal sandbox bootstrap frames and renames file to main.py', () => {
  const raw = [
    'Traceback (most recent call last):',
    '  File "<string>", line 1, in <module>',
    "    import os;exec(compile(os.environ['CODE'],'solution.py','exec'),{'__name__':'__main__'})",
    '    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '  File "solution.py", line 1, in <module>',
    'EOFError: EOF when reading a line',
  ].join('\n')

  const cleaned = cleanPythonError(raw)
  assert.doesNotMatch(cleaned, /os\.environ/)
  assert.doesNotMatch(cleaned, /File "<string>"/)
  assert.match(cleaned, /File "main\.py", line 1/)
  assert.match(cleaned, /EOFError: EOF when reading a line/)
})

test('storage keys are isolated per user account and guest', () => {
  assert.equal(getNexaStorageKey('user-1'), 'codenexa.nexabot.messages.user-1')
  assert.equal(getNexaStorageKey('user-2'), 'codenexa.nexabot.messages.user-2')
  assert.notEqual(getNexaStorageKey('user-1'), getNexaStorageKey('user-2'))
  assert.equal(getNexaStorageKey(undefined), 'codenexa.nexabot.messages.guest')

  assert.equal(getCompilerDraftKey('user-1'), 'codenexa.compiler.draft.user-1')
  assert.equal(getCompilerDraftKey(null), 'codenexa.compiler.draft.guest')
})

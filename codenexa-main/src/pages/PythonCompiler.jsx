import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { runPythonInBrowser } from '../components/nexabot/pythonRunner.js'
import {
  cleanPythonError,
  DEFAULT_COMPILER_CODE,
  getCompilerDraftKey,
  insertIndent,
} from '../data/compilerTemplates.js'
import './PythonCompiler.css'

const LEGACY_DRAFT_KEY = 'codenexa.compiler.draft'

function loadDraft(draftKey) {
  if (typeof window === 'undefined' || !draftKey) {
    return { code: DEFAULT_COMPILER_CODE, stdin: '' }
  }
  try {
    const raw = window.localStorage.getItem(draftKey)
    if (!raw) return { code: DEFAULT_COMPILER_CODE, stdin: '' }
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.code === 'string') {
      return {
        code: parsed.code,
        stdin: typeof parsed.stdin === 'string' ? parsed.stdin : '',
      }
    }
  } catch {
    // Ignore storage errors in private browsing mode.
  }
  return { code: DEFAULT_COMPILER_CODE, stdin: '' }
}

export default function PythonCompiler() {
  const location = useLocation()
  const { user, loading: authLoading } = useAuth() || {}
  const draftKey = getCompilerDraftKey(user?.id)
  const routeCodeRef = useRef(location.state?.code)
  const routeStdinRef = useRef(location.state?.stdin)

  const [code, setCode] = useState(() => routeCodeRef.current || DEFAULT_COMPILER_CODE)
  const [stdin, setStdin] = useState(() =>
    typeof routeStdinRef.current === 'string' ? routeStdinRef.current : ''
  )
  const [loadedKey, setLoadedKey] = useState(null)
  const [isRunning, setIsRunning] = useState(false)
  const [copied, setCopied] = useState(false)
  const [runResult, setRunResult] = useState(null)

  const editorRef = useRef(null)
  const gutterRef = useRef(null)

  useEffect(() => {
    if (authLoading) return
    try {
      window.localStorage.removeItem(LEGACY_DRAFT_KEY)
    } catch {
      // Ignore storage errors.
    }

    if (routeCodeRef.current) {
      setCode(routeCodeRef.current)
      setStdin(typeof routeStdinRef.current === 'string' ? routeStdinRef.current : '')
      routeCodeRef.current = undefined
      routeStdinRef.current = undefined
    } else {
      const saved = loadDraft(draftKey)
      setCode(saved.code)
      setStdin(saved.stdin)
    }
    setRunResult(null)
    setLoadedKey(draftKey)
  }, [authLoading, draftKey])

  useEffect(() => {
    if (typeof window === 'undefined' || authLoading || loadedKey !== draftKey) return
    try {
      window.localStorage.setItem(draftKey, JSON.stringify({ code, stdin }))
    } catch {
      // Ignore storage errors in private browsing mode.
    }
  }, [authLoading, loadedKey, draftKey, code, stdin])

  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code])
  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, idx) => idx + 1).join('\n'),
    [lineCount]
  )

  const cleanedError = useMemo(
    () => (runResult?.error ? cleanPythonError(runResult.error) : null),
    [runResult]
  )

  const handleClearEditor = () => {
    setCode('')
    setStdin('')
    setRunResult(null)
    editorRef.current?.focus()
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  const handleRun = async () => {
    if (isRunning) return
    setIsRunning(true)
    const result = await runPythonInBrowser(code, stdin)
    setIsRunning(false)
    setRunResult(result)
  }

  const handleEditorKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const target = e.target
      const { value, cursor } = insertIndent(code, target.selectionStart, target.selectionEnd)
      setCode(value)
      window.requestAnimationFrame(() => {
        target.selectionStart = cursor
        target.selectionEnd = cursor
      })
      return
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      void handleRun()
    }
  }

  const syncScroll = () => {
    if (gutterRef.current && editorRef.current) {
      gutterRef.current.scrollTop = editorRef.current.scrollTop
    }
  }

  const handleAskNexa = () => {
    if (!cleanedError) return
    window.dispatchEvent(
      new CustomEvent('codenexa:ask-error', {
        detail: { code, error: cleanedError },
      })
    )
  }

  return (
    <div className="section">
      <div className="container">
        <div className="compiler-head">
          <div>
            <h1>Python Practice Compiler</h1>
            <p className="muted">Write and run Python code.</p>
          </div>
          <div className="compiler-shortcuts" aria-label="Editor keyboard shortcuts">
            <span>
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> Run
            </span>
            <span>·</span>
            <span>
              <kbd>Tab</kbd> Indent 4 spaces
            </span>
          </div>
        </div>

        <div className="compiler-workbench">
          <section className="compiler-panel" aria-label="Python code editor">
            <div className="compiler-panel-bar">
              <div className="compiler-panel-title">
                <span>main.py</span>
              </div>
              <div className="compiler-actions">
                <button type="button" className="btn compiler-btn" onClick={handleCopy}>
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  type="button"
                  className="btn compiler-btn"
                  onClick={handleClearEditor}
                  title="Clear code and input"
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="btn btn-primary compiler-btn"
                  onClick={handleRun}
                  disabled={isRunning}
                >
                  {isRunning ? 'Running…' : 'Run ▶'}
                </button>
              </div>
            </div>

            <div className="compiler-editor-wrap">
              <pre ref={gutterRef} className="compiler-gutter" aria-hidden="true">
                {lineNumbers}
              </pre>
              <textarea
                ref={editorRef}
                id="python-compiler-editor"
                className="compiler-textarea"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={syncScroll}
                spellCheck={false}
                aria-label="Python code editor"
                placeholder="# Write your Python code here..."
              />
            </div>

            <div className="compiler-statusbar">
              <span>
                {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {code.length} chars
              </span>
              <span>Auto-saved locally</span>
            </div>
          </section>

          <div className="compiler-side">
            <section className="compiler-panel" aria-label="Program input">
              <div className="compiler-panel-bar">
                <label htmlFor="python-compiler-stdin" className="compiler-panel-title">
                  Input (stdin)
                </label>
              </div>
              <textarea
                id="python-compiler-stdin"
                className="compiler-stdin"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                spellCheck={false}
                placeholder="One line per input()"
              />
            </section>

            <section
              className="compiler-panel compiler-output-panel"
              aria-label="Execution output"
              aria-live="polite"
            >
              <div className="compiler-panel-bar">
                <div className="compiler-panel-title">
                  <span>{cleanedError ? 'Error' : 'Output'}</span>
                </div>
                {runResult && (
                  <button
                    type="button"
                    className="btn compiler-btn"
                    onClick={() => setRunResult(null)}
                  >
                    Clear
                  </button>
                )}
              </div>

              <div
                className={
                  'compiler-console' + (!runResult && !isRunning ? ' compiler-console--empty' : '')
                }
              >
                {isRunning && <span>Running…</span>}

                {!isRunning && !runResult && <span>Run your code to see output.</span>}

                {!isRunning && runResult && (
                  <>
                    {runResult.output ? (
                      <pre className="compiler-stdout">{runResult.output}</pre>
                    ) : (
                      !cleanedError && <span className="muted">(No output)</span>
                    )}

                    {cleanedError && (
                      <>
                        <pre className="compiler-stderr">{cleanedError}</pre>
                        <div className="compiler-error-actions">
                          <button
                            type="button"
                            className="btn compiler-btn"
                            onClick={handleAskNexa}
                          >
                            Explain with Nexa
                          </button>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

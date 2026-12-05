import { useState } from 'react'
import { runPythonInBrowser } from './pythonRunner.js'

export default function RunnableCodeBlock({ code, language, onAskAboutError }) {
  const [editableCode, setEditableCode] = useState(code)
  const [isEditing, setIsEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [output, setOutput] = useState(null)
  const [error, setError] = useState(null)

  const isPython = language === 'python' || language === 'py' || language === ''

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editableCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  const handleRun = async () => {
    setIsRunning(true)
    setOutput(null)
    setError(null)
    const result = await runPythonInBrowser(editableCode)
    setIsRunning(false)
    setOutput(
      result.output ||
        (result.error ? null : '(No printed output — add print(...) to see values)')
    )
    setError(result.error)
  }

  return (
    <div className="nexa-code-card">
      <div className="nexa-code-header">
        <span className="nexa-code-lang">{language || 'python'}</span>
        <div className="nexa-code-actions">
          <button
            type="button"
            className="nexa-code-btn"
            onClick={() => setIsEditing((prev) => !prev)}
            title="Edit snippet before running"
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
          <button type="button" className="nexa-code-btn" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
          {isPython && (
            <button
              type="button"
              className="nexa-code-btn nexa-code-btn--run"
              onClick={handleRun}
              disabled={isRunning}
            >
              {isRunning ? 'Running...' : 'Run ▶'}
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <textarea
          className="nexa-code-editor"
          value={editableCode}
          onChange={(e) => setEditableCode(e.target.value)}
          rows={Math.min(12, Math.max(3, editableCode.split('\n').length))}
          spellCheck={false}
          aria-label="Edit Python code snippet"
        />
      ) : (
        <pre className="nexa-code-pre">
          <code>{editableCode}</code>
        </pre>
      )}

      {(output !== null || error !== null) && (
        <div
          className={`nexa-code-output ${error ? 'nexa-code-output--error' : ''}`}
          role="region"
          aria-label="Python execution output"
        >
          <div className="nexa-code-output-label">{error ? 'Python Error' : 'Output'}</div>
          {output && <pre className="nexa-code-output-text">{output}</pre>}
          {error && (
            <>
              <pre className="nexa-code-output-text">{error}</pre>
              {onAskAboutError && (
                <button
                  type="button"
                  className="nexa-ask-error-btn"
                  onClick={() => onAskAboutError(editableCode, error)}
                >
                  Ask Nexa to explain this error
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

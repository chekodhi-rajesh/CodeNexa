'use client';

import React, { useState } from 'react';
import { runPythonInBrowser } from './pythonRunner';

interface RunnableCodeBlockProps {
  code: string;
  language: string;
  onAskAboutError?: (code: string, error: string) => void;
}

export const RunnableCodeBlock: React.FC<RunnableCodeBlockProps> = ({
  code,
  language,
  onAskAboutError,
}) => {
  const [editableCode, setEditableCode] = useState(code);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isPython = language === 'python' || language === 'py' || language === '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editableCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleRun = async () => {
    setIsRunning(true);
    setOutput(null);
    setError(null);
    const result = await runPythonInBrowser(editableCode);
    setIsRunning(false);
    setOutput(
      result.output ||
        (result.error ? null : '(No printed output — add print(...) to see values)')
    );
    setError(result.error);
  };

  return (
    <div className="cn-chat-code-card">
      <div className="cn-chat-code-header">
        <span className="cn-chat-code-lang">{language || 'python'}</span>
        <div className="cn-chat-code-actions">
          <button
            type="button"
            className="cn-chat-code-btn"
            onClick={() => setIsEditing((prev) => !prev)}
            title="Edit snippet before running"
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
          <button type="button" className="cn-chat-code-btn" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
          {isPython && (
            <button
              type="button"
              className="cn-chat-code-btn cn-chat-code-btn--run"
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
          className="cn-chat-code-editor"
          value={editableCode}
          onChange={(e) => setEditableCode(e.target.value)}
          rows={Math.min(12, Math.max(3, editableCode.split('\n').length))}
          spellCheck={false}
          aria-label="Edit Python code snippet"
        />
      ) : (
        <pre className="cn-chat-code-pre">
          <code>{editableCode}</code>
        </pre>
      )}

      {(output !== null || error !== null) && (
        <div
          className={`cn-chat-code-output ${error ? 'cn-chat-code-output--error' : ''}`}
          role="region"
          aria-label="Python execution output"
        >
          <div className="cn-chat-code-output-label">
            {error ? 'Python Error' : 'Output'}
          </div>
          {output && <pre className="cn-chat-code-output-text">{output}</pre>}
          {error && (
            <>
              <pre className="cn-chat-code-output-text">{error}</pre>
              {onAskAboutError && (
                <button
                  type="button"
                  className="cn-chat-ask-error-btn"
                  onClick={() => onAskAboutError(editableCode, error)}
                >
                  Ask NexaBot to explain this error
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

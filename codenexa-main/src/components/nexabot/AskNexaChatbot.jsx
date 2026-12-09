import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { getNexaStorageKey } from '../../data/compilerTemplates.js'
import { parseMessageBlocks } from './messageParser.js'
import RunnableCodeBlock from './RunnableCodeBlock.jsx'
import './AskNexaChatbot.css'

const BOT_NAME = 'Ask Nexa about Python'
const LEGACY_STORAGE_KEY = 'codenexa.nexabot.messages'

function buildLocalFallbackReply(question, topic) {
  const lower = question.toLowerCase()
  const topicLabel = topic || 'Python'

  if (lower.includes('indent') || lower.includes('error') || lower.includes('syntax')) {
    return `Use 4 spaces inside \`if\`, \`for\`, and \`def\` blocks.\n\n\`\`\`python\nx = 10\nif x > 5:\n    print("OK")\n\`\`\``
  }

  return `Here is a short runnable example for **${topicLabel}**:\n\n\`\`\`python\nprint("Hello, Python!")\n\`\`\``
}

const DEFAULT_PROMPTS = [
  'Explain for loops with a simple example',
  'Difference between a list and a tuple?',
  'Why do I get IndentationError?',
  'How do functions return values?',
]

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function renderInlineTokens(text) {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g
  const parts = text.split(tokenRegex)

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="nexa-inline-code">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>
    }
    return <Fragment key={idx}>{part}</Fragment>
  })
}

function renderFormattedText(text) {
  return text.split('\n').map((line, idx) => {
    const trimmed = line.trim()
    if (!trimmed) {
      return <div key={idx} className="nexa-spacer" />
    }
    if (trimmed.startsWith('> ')) {
      return (
        <blockquote key={idx} className="nexa-blockquote">
          {renderInlineTokens(trimmed.slice(2))}
        </blockquote>
      )
    }
    if (/^[-*]\s+/.test(trimmed)) {
      return (
        <div key={idx} className="nexa-list-item">
          <span className="nexa-bullet">•</span>
          <span>{renderInlineTokens(trimmed.replace(/^[-*]\s+/, ''))}</span>
        </div>
      )
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const match = trimmed.match(/^(\d+\.)\s+(.*)$/)
      return (
        <div key={idx} className="nexa-list-item">
          <span className="nexa-bullet">{match?.[1]}</span>
          <span>{renderInlineTokens(match?.[2] ?? trimmed)}</span>
        </div>
      )
    }
    return (
      <p key={idx} className="nexa-paragraph">
        {renderInlineTokens(trimmed)}
      </p>
    )
  })
}

function buildWelcomeMessage(fallbackTopic) {
  const intro = fallbackTopic
    ? `Ask anything about **${fallbackTopic}**.`
    : `Ask any Python question or paste your code below.`

  return {
    id: 'welcome',
    role: 'assistant',
    content: intro,
  }
}

function readStoredMessages(storageKey) {
  if (typeof window === 'undefined' || !storageKey) return null
  try {
    const raw = window.sessionStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (m) =>
          m &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string'
      )
    ) {
      return parsed
    }
  } catch {
    // Ignore storage errors in private browsing mode.
  }
  return null
}

export default function AskNexaChatbot() {
  const { pathname } = useLocation()
  const { user, loading: authLoading } = useAuth() || {}
  const storageKey = getNexaStorageKey(user?.id)

  const pageTopic = useMemo(() => {
    if (pathname.startsWith('/compiler')) return 'Python Practice Compiler'
    if (pathname.startsWith('/library')) return 'Python Function Library'
    if (pathname.startsWith('/interview')) return 'Python Interview Preparation'
    return null
  }, [pathname])

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(() => [buildWelcomeMessage(pageTopic)])
  const [loadedKey, setLoadedKey] = useState(null)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [apiMode, setApiMode] = useState(null)
  const [errorBanner, setErrorBanner] = useState(null)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const askErrorRef = useRef(null)
  const prevUserIdRef = useRef(undefined)

  const starterChips = DEFAULT_PROMPTS

  useEffect(() => {
    if (authLoading) return
    const nextUserId = user?.id ?? null
    if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== nextUserId) {
      setIsOpen(false)
    }
    prevUserIdRef.current = nextUserId

    try {
      window.sessionStorage.removeItem(LEGACY_STORAGE_KEY)
    } catch {
      // Ignore storage errors.
    }
    setErrorBanner(null)
    setInput('')
    setIsLoading(false)
    setMessages(readStoredMessages(storageKey) ?? [buildWelcomeMessage(pageTopic)])
    setLoadedKey(storageKey)
  }, [authLoading, storageKey, user?.id])

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(pageTopic)]
      }
      return prev
    })
  }, [pageTopic])

  useEffect(() => {
    if (typeof window === 'undefined' || authLoading || loadedKey !== storageKey) return
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(messages))
    } catch {
      // Ignore storage quota errors.
    }
  }, [authLoading, loadedKey, storageKey, messages])

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      window.setTimeout(() => inputRef.current?.focus(), 80)
      if (!apiMode) {
        api('/nexabot/status')
          .then((s) => {
            if (s?.mode) setApiMode(s.mode)
          })
          .catch(() => {})
      }
    }
  }, [messages, isLoading, isOpen, apiMode])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const sendMessage = async (rawText) => {
    const trimmed = rawText.trim()
    if (!trimmed || isLoading) return

    setErrorBanner(null)
    const userMsg = { id: makeId(), role: 'user', content: trimmed }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')
    setIsLoading(true)

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(0, -1)
        .map((m) => ({ role: m.role, content: m.content }))

      const data = await api('/nexabot/chat', {
        method: 'POST',
        body: {
          message: trimmed,
          history: historyPayload,
          currentTopic: pageTopic,
          learnerName: user?.username,
        },
      })

      if (data.mode) setApiMode(data.mode)
      setMessages((prev) => [
        ...prev,
        { id: makeId(), role: 'assistant', content: data.reply },
      ])
    } catch (err) {
      const errMsg = err?.message || ''
      if (
        err?.code === 'API_DOWN' ||
        err?.code === 'API_UNAVAILABLE' ||
        errMsg.includes('Unable to reach the server')
      ) {
        setApiMode('demo')
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: 'assistant',
            content: buildLocalFallbackReply(trimmed, pageTopic),
          },
        ])
      } else {
        setErrorBanner(errMsg || 'Unable to reach Ask Nexa about Python right now.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    void sendMessage(input)
  }

  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void sendMessage(input)
    }
  }

  const handleReset = () => {
    setErrorBanner(null)
    setMessages([buildWelcomeMessage(pageTopic)])
    try {
      window.sessionStorage.removeItem(storageKey)
    } catch {
      // Ignore storage errors.
    }
  }

  const handleAskAboutError = (code, errText) => {
    const prompt = `Explain this Python error briefly (2-3 sentences max) and show the fix:\n\n\`\`\`python\n${code}\n\`\`\`\n\nError:\n${errText}`
    void sendMessage(prompt)
  }

  askErrorRef.current = handleAskAboutError

  useEffect(() => {
    const onAskError = (e) => {
      const detail = e?.detail
      if (!detail?.code || !detail?.error) return
      setIsOpen(true)
      askErrorRef.current?.(detail.code, detail.error)
    }
    window.addEventListener('codenexa:ask-error', onAskError)
    return () => window.removeEventListener('codenexa:ask-error', onAskError)
  }, [])

  return (
    <div className="nexa-root">
      {isOpen && (
        <section className="nexa-window" role="dialog" aria-label={BOT_NAME}>
          <header className="nexa-header">
            <div className="nexa-header-left">
              <div className="nexa-avatar" aria-hidden="true">
                Py
              </div>
              <div className="nexa-header-meta">
                <div className="nexa-title-row">
                  <h2 className="nexa-title">{BOT_NAME}</h2>
                  <span className="nexa-badge">
                    {apiMode === 'gemini' ? 'Gemini AI' : 'Tutor'}
                  </span>
                </div>
                <p className="nexa-subtitle">
                  {pageTopic || 'Python Doubt Solver'}
                </p>
              </div>
            </div>

            <div className="nexa-header-actions">
              <button
                type="button"
                className="nexa-icon-btn"
                onClick={handleReset}
                title="Start a fresh chat"
                aria-label="Reset chat"
              >
                Reset
              </button>
              <button
                type="button"
                className="nexa-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Minimize chat"
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="nexa-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`nexa-msg nexa-msg--${msg.role}`}>
                <div className="nexa-bubble">
                  {msg.role === 'user' ? (
                    <div className="nexa-user-text">{msg.content}</div>
                  ) : (
                    parseMessageBlocks(msg.content).map((block, idx) =>
                      block.type === 'code' ? (
                        <RunnableCodeBlock
                          key={idx}
                          code={block.code}
                          language={block.language}
                          onAskAboutError={handleAskAboutError}
                        />
                      ) : (
                        <div key={idx} className="nexa-text-block">
                          {renderFormattedText(block.content)}
                        </div>
                      )
                    )
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="nexa-msg nexa-msg--assistant">
                <div className="nexa-bubble nexa-typing" aria-label="Thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {errorBanner && (
              <div className="nexa-error-banner" role="alert">
                {errorBanner}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && !isLoading && (
            <div className="nexa-chips" aria-label="Quick Python doubts">
              {starterChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="nexa-chip"
                  onClick={() => void sendMessage(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form className="nexa-input-bar" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              className="nexa-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Ask a Python doubt or paste code..."
              rows={1}
              aria-label="Ask a Python doubt"
            />
            <button
              type="submit"
              className="nexa-send-btn"
              disabled={isLoading || !input.trim()}
            >
              Ask
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`nexa-launcher ${isOpen ? 'nexa-launcher--open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? `Close ${BOT_NAME}` : `Open ${BOT_NAME}`}
      >
        <span className="nexa-launcher-dot" aria-hidden="true" />
        <span>{isOpen ? 'Hide Tutor' : BOT_NAME}</span>
      </button>
    </div>
  )
}

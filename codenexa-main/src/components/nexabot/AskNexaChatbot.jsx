import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useProgress } from '../../context/ProgressContext.jsx'
import { getDay, TOTAL_DAYS } from '../../data/syllabus.js'
import { getLesson } from '../../data/lessons/index.js'
import { parseDay } from '../../utils/routes.js'
import { parseMessageBlocks } from './messageParser.js'
import RunnableCodeBlock from './RunnableCodeBlock.jsx'
import './AskNexaChatbot.css'

const BOT_NAME = 'Ask Nexa about Python'
const STORAGE_KEY = 'codenexa.nexabot.messages'

function buildLocalFallbackReply(question, dayInfo, topic) {
  const lower = question.toLowerCase()
  const dayNum = dayInfo?.day || 1
  const lesson = getLesson(dayNum)
  const dayMeta = getDay(dayNum) || dayInfo
  const topicLabel = topic || dayMeta?.topic || 'Python Basics'

  if (lower.includes('indent') || lower.includes('error') || lower.includes('syntax')) {
    return `Python uses **4 spaces** of indentation inside \`if\`, \`for\`, and \`def\` blocks.\n\n\`\`\`python\nxp = 120\nif xp >= 100:\n    print("Rank Up! Badge unlocked.")\n\`\`\`\n\n> **Offline Fallback:** Backend API is not running right now. Start it with \`npm run dev:all\`.`
  }

  if (lesson && dayMeta) {
    const terms = (lesson.defs || [])
      .slice(0, 3)
      .map(([t, m]) => `- **${t}**: ${m}`)
      .join('\n')
    const exampleCode = (lesson.examples?.[0]?.[0] || `print("Practicing ${topicLabel}")`)
      .replace(/int\s*\(\s*input\s*\([^)]*\)\s*\)/g, '5')
      .replace(/input\s*\([^)]*\)/g, '"Alex"')
    return `**Day ${dayMeta.day}: ${dayMeta.topic}**\n\n${lesson.intro}\n\n${terms}\n\n\`\`\`python\n${exampleCode}\n\`\`\`\n\n> **Offline Fallback:** Backend API is not running right now. Start it with \`npm run dev:all\`.`
  }

  return `Here is a runnable Python example for **${topicLabel}**:\n\n\`\`\`python\ntopic = "${topicLabel.replace(/"/g, '\\"')}"\nprint("Practicing:", topic)\n\`\`\`\n\n> **Offline Fallback:** Backend API is not running right now.`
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

function buildWelcomeMessage(dayInfo, fallbackTopic) {
  const intro = dayInfo
    ? `Welcome to **${BOT_NAME}**! I'm ready to help with **Day ${dayInfo.day}: ${dayInfo.topic}**.`
    : fallbackTopic
    ? `Welcome to **${BOT_NAME}**! Ask me anything while you work on **${fallbackTopic}**.`
    : `Welcome to **${BOT_NAME}**! Ask any Python doubt right here without leaving CodeNexa.`

  return {
    id: 'welcome',
    role: 'assistant',
    content: `${intro}\n\nClick **Run ▶** on any Python code example to test it live!`,
  }
}

function readStoredMessages() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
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
  const params = useParams()
  const { pathname } = useLocation()
  const { user } = useAuth() || {}
  const { summary } = useProgress() || {}

  const routeDay = parseDay(params.day)
  const inferredDay = useMemo(() => {
    if (routeDay) return routeDay
    if (summary?.completedDays?.length) {
      const nextDay = Math.min(TOTAL_DAYS, Math.max(...summary.completedDays) + 1)
      return nextDay
    }
    return null
  }, [routeDay, summary])

  const dayInfo = useMemo(
    () => (inferredDay ? getDay(inferredDay) : null),
    [inferredDay]
  )

  const pageTopic = useMemo(() => {
    if (pathname.startsWith('/library')) return 'Python Function Library'
    if (pathname.startsWith('/interview')) return 'Python Interview Preparation'
    return null
  }, [pathname])

  const activeTopic = routeDay ? dayInfo?.topic : pageTopic || dayInfo?.topic

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(
    () => readStoredMessages() ?? [buildWelcomeMessage(dayInfo, pageTopic)]
  )
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [apiMode, setApiMode] = useState(null)
  const [errorBanner, setErrorBanner] = useState(null)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const starterChips = useMemo(() => {
    if (dayInfo) {
      return [
        `Explain "${dayInfo.topic}" simply`,
        `Give me a runnable Day ${dayInfo.day} Python example`,
        ...DEFAULT_PROMPTS.slice(0, 2),
      ]
    }
    return DEFAULT_PROMPTS
  }, [dayInfo])

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(dayInfo, pageTopic)]
      }
      return prev
    })
  }, [dayInfo, pageTopic])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {
      // Ignore storage quota errors.
    }
  }, [messages])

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
          currentDay: dayInfo?.day,
          currentTopic: activeTopic,
          currentGroup: dayInfo?.group,
          objectives: dayInfo?.objectives,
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
      if (errMsg.includes('Cannot reach the CodeNexa API')) {
        setApiMode('demo')
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: 'assistant',
            content: buildLocalFallbackReply(trimmed, dayInfo, activeTopic),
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
    setMessages([buildWelcomeMessage(dayInfo, pageTopic)])
    try {
      window.sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors.
    }
  }

  const handleAskAboutError = (code, errText) => {
    const prompt = `I ran this Python code and got an error. Can you explain why it happened in simple words?\n\n\`\`\`python\n${code}\n\`\`\`\n\nError:\n${errText}`
    void sendMessage(prompt)
  }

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
                  {dayInfo
                    ? `Day ${dayInfo.day} • ${activeTopic}`
                    : activeTopic || 'Python Doubt Solver'}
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

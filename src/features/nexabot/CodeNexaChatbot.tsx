'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getDayInfo } from './curriculum.mjs';
import { parseMessageBlocks } from './messageParser';
import { RunnableCodeBlock } from './RunnableCodeBlock';
import './CodeNexaChatbot.css';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface CodeNexaChatbotProps {
  /** Backend endpoint that proxies requests to Gemini API (defaults to /api/codenexa-chat). */
  apiEndpoint?: string;
  /** Optional current course day (1 to 45) for tailored explanations. */
  currentDay?: number;
  /** Optional current topic name overriding or supplementing currentDay. */
  currentTopic?: string;
  /** Optional learner name shown to personalize responses. */
  learnerName?: string;
  /** Display name of the bot in the header and launcher. */
  botName?: string;
  /** Visual theme matching your CodeNexa site ('dark' | 'light'). */
  theme?: 'dark' | 'light';
  /** Corner position for the floating launcher and panel. */
  position?: 'bottom-right' | 'bottom-left';
  /** Optional primary accent color (e.g. '#7c3aed'). */
  accentColor?: string;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Optional controlled open state (pair with onOpenChange). */
  isOpen?: boolean;
  /** Callback fired when the widget opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Hide the floating launcher button if you open NexaBot from your own UI button. */
  hideLauncher?: boolean;
  /** Optional sessionStorage key to preserve chat history across CodeNexa lesson pages. */
  storageKey?: string;
  /** Optional custom starter chips for quick doubts. */
  quickPrompts?: string[];
}

const DEFAULT_QUICK_PROMPTS = [
  'Explain for loops with a simple example',
  'Difference between a list and a tuple?',
  'Why do I get IndentationError?',
  'Show me how functions return values',
];

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Render safe inline markdown formatting (**bold**, `code`, _italic_) without dangerouslySetInnerHTML.
 */
function renderInlineTokens(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="cn-chat-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="cn-chat-spacer" />;
    }
    if (trimmed.startsWith('> ')) {
      return (
        <blockquote key={idx} className="cn-chat-blockquote">
          {renderInlineTokens(trimmed.slice(2))}
        </blockquote>
      );
    }
    if (/^[-*]\s+/.test(trimmed)) {
      return (
        <div key={idx} className="cn-chat-list-item">
          <span className="cn-chat-bullet">•</span>
          <span>{renderInlineTokens(trimmed.replace(/^[-*]\s+/, ''))}</span>
        </div>
      );
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
      return (
        <div key={idx} className="cn-chat-list-item">
          <span className="cn-chat-bullet">{match?.[1]}</span>
          <span>{renderInlineTokens(match?.[2] ?? trimmed)}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="cn-chat-paragraph">
        {renderInlineTokens(trimmed)}
      </p>
    );
  });
}

function buildWelcomeMessage(
  dayInfo: ReturnType<typeof getDayInfo>,
  topic?: string,
  botName = 'Ask Nexa about Python'
): ChatMessage {
  const activeTopic = topic?.trim() || dayInfo?.topic;
  const intro = dayInfo
    ? `Welcome to **${botName}**! I'm your Python buddy for **Day ${dayInfo.day}/45** (${activeTopic}).`
    : `Welcome to **${botName}**! I'm your in-game Python buddy for **CodeNexa**.`;

  return {
    id: 'welcome',
    role: 'assistant',
    content: `${intro}\n\nStuck on a concept, weird error, or syntax? Ask me anything below — and click **Run ▶** on any Python example to test it live!`,
  };
}

function readStoredMessages(storageKey?: string): ChatMessage[] | null {
  if (!storageKey || typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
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
      return parsed;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return null;
}

export const CodeNexaChatbot: React.FC<CodeNexaChatbotProps> = ({
  apiEndpoint = '/api/codenexa-chat',
  currentDay,
  currentTopic,
  learnerName,
  botName = 'Ask Nexa about Python',
  theme = 'dark',
  position = 'bottom-right',
  accentColor,
  defaultOpen = false,
  isOpen: controlledOpen,
  onOpenChange,
  hideLauncher = false,
  storageKey = 'codenexa-nexabot-messages',
  quickPrompts,
}) => {
  const dayInfo = useMemo(() => getDayInfo(currentDay), [currentDay]);
  const resolvedTopic = currentTopic?.trim() || dayInfo?.topic;

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  const [messages, setMessages] = useState<ChatMessage[]>(
    () =>
      readStoredMessages(storageKey) ?? [
        buildWelcomeMessage(dayInfo, currentTopic, botName),
      ]
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiMode, setApiMode] = useState<'gemini' | 'demo' | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const starterChips = useMemo(() => {
    if (quickPrompts && quickPrompts.length > 0) {
      return quickPrompts;
    }
    if (resolvedTopic) {
      return [
        `Explain "${resolvedTopic}" with a beginner example`,
        `Give me a quick practice challenge for Day ${currentDay ?? 1}`,
        ...DEFAULT_QUICK_PROMPTS.slice(0, 2),
      ];
    }
    return DEFAULT_QUICK_PROMPTS;
  }, [quickPrompts, resolvedTopic, currentDay]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(dayInfo, currentTopic, botName)];
      }
      return prev;
    });
  }, [dayInfo, currentTopic, botName]);

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [messages, storageKey]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorBanner(null);
    const userMsg: ChatMessage = {
      id: makeId(),
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(0, -1)
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          currentDay,
          currentTopic: resolvedTopic,
          learnerName,
        }),
      });

      const rawText = await response.text();
      let data: {
        reply?: string;
        mode?: 'gemini' | 'demo';
        error?: string;
      } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as typeof data;
        } catch {
          throw new Error('Unexpected response from chatbot server.');
        }
      }

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            'Chatbot API server is not reachable. Start it (or open http://localhost:4000 for CodeNexa).'
        );
      }

      if (data.mode) {
        setApiMode(data.mode);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          content: data.reply!,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Network error. Please try again.';
      setErrorBanner(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleReset = () => {
    setErrorBanner(null);
    const fresh = [buildWelcomeMessage(dayInfo, currentTopic, botName)];
    setMessages(fresh);
    if (storageKey && typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors.
      }
    }
  };

  const handleAskAboutError = (code: string, errText: string) => {
    const prompt = `I ran this Python code and got an error. Can you explain why it happened in simple words?\n\n\`\`\`python\n${code}\n\`\`\`\n\nError:\n${errText}`;
    void sendMessage(prompt);
  };

  const rootStyle = accentColor
    ? ({ '--cn-accent': accentColor } as React.CSSProperties)
    : undefined;

  return (
    <div
      className={`cn-chat-root cn-chat-theme--${theme} cn-chat-pos--${position}`}
      style={rootStyle}
    >
      {isOpen && (
        <section
          className="cn-chat-window"
          role="dialog"
          aria-label={`${botName} Python Doubt Solver`}
        >
          <header className="cn-chat-header">
            <div className="cn-chat-header-left">
              <div className="cn-chat-avatar" aria-hidden="true">
                Py
              </div>
              <div>
                <div className="cn-chat-title-row">
                  <h2 className="cn-chat-title">{botName}</h2>
                  <span className="cn-chat-badge">
                    {apiMode === 'demo' ? 'Demo' : 'Gemini AI'}
                  </span>
                </div>
                <p className="cn-chat-subtitle">
                  {dayInfo
                    ? `Day ${dayInfo.day}/45 • ${resolvedTopic}`
                    : resolvedTopic
                    ? resolvedTopic
                    : '45-Day Python Quest Helper'}
                </p>
              </div>
            </div>

            <div className="cn-chat-header-actions">
              <button
                type="button"
                className="cn-chat-icon-btn"
                onClick={handleReset}
                title="Start a fresh chat"
                aria-label="Clear chat"
              >
                Reset
              </button>
              <button
                type="button"
                className="cn-chat-icon-btn"
                onClick={() => setOpen(false)}
                title="Minimize chat"
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="cn-chat-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`cn-chat-msg cn-chat-msg--${msg.role}`}
              >
                <div className="cn-chat-bubble">
                  {msg.role === 'user' ? (
                    <div className="cn-chat-user-text">{msg.content}</div>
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
                        <div key={idx} className="cn-chat-text-block">
                          {renderFormattedText(block.content)}
                        </div>
                      )
                    )
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="cn-chat-msg cn-chat-msg--assistant">
                <div
                  className="cn-chat-bubble cn-chat-typing"
                  aria-label={`${botName} is thinking`}
                >
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {errorBanner && (
              <div className="cn-chat-error-banner" role="alert">
                {errorBanner}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && !isLoading && (
            <div className="cn-chat-chips" aria-label="Quick Python questions">
              {starterChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="cn-chat-chip"
                  onClick={() => void sendMessage(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form className="cn-chat-input-bar" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              className="cn-chat-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Ask a Python doubt or paste code..."
              rows={1}
              aria-label="Ask a Python question"
            />
            <button
              type="submit"
              className="cn-chat-send-btn"
              disabled={isLoading || !input.trim()}
            >
              Ask
            </button>
          </form>
        </section>
      )}

      {!hideLauncher && (
        <button
          type="button"
          className={`cn-chat-launcher ${isOpen ? 'cn-chat-launcher--open' : ''}`}
          onClick={() => setOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close Python doubt chatbot' : 'Open Python doubt chatbot'}
        >
          <span className="cn-chat-launcher-dot" aria-hidden="true" />
          <span>{isOpen ? 'Hide Tutor' : botName}</span>
        </button>
      )}
    </div>
  );
};

export default CodeNexaChatbot;

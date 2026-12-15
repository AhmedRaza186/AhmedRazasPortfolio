import { useRef, useEffect, useCallback } from 'react';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { AssistantAvatar } from './AssistantAvatar';

// Starter questions fit who the visitor said they are
const SUGGESTED = {
  client: ['What can Ahmed build for my business?', 'How much does a website cost?', 'Show me a project like mine', 'How do we get started?'],
  recruiter: ['What is Ahmed doing at Graymat?', "What's his tech stack?", 'Tell me about his experience', 'Can I get his CV?'],
  developer: ['What stack does he use?', 'How did he build Graymat’s background jobs?', 'Show me his GitHub projects', 'Which project was the hardest?'],
  default: ['Tell me about Ahmed', 'What projects has he built?', 'What technologies does he use?', 'Tell me about his experience'],
};

export const ChatWindow = ({ messages, isLoading, onSendMessage, onClose, onReset, onTyped, persona, open }) => {
  const scrollRef = useRef(null);
  const suggestions = SUGGESTED[persona] || SUGGESTED.default;

  const toBottom = useCallback((force) => {
    const el = scrollRef.current;
    if (!el) return;
    // While a reply types out, follow it only if the visitor hasn't scrolled up to read
    if (force || el.scrollHeight - el.scrollTop - el.clientHeight < 90) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    toBottom(true);
  }, [messages.length, isLoading, open, toBottom]);

  return (
    <div className={`${open ? 'w-full h-full' : 'w-[calc(100vw-3rem)] h-[60dvh]'} md:w-[400px] md:h-[calc(100dvh-8rem)] md:max-h-[620px] flex flex-col overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.45)]`}>
      {/* Header */}
      <div className="relative overflow-hidden px-5 py-4 bg-[#0b0b0d] text-white">
        <div className="pointer-events-none absolute -top-16 -right-10 w-48 h-48 rounded-full opacity-50 blur-3xl" style={{ background: 'var(--color-accent)' }} />
        <div className="relative flex items-center gap-3">
          <AssistantAvatar size={40} />
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg leading-tight">Ask about Ahmed</h3>
            <p className="flex items-center gap-1.5 text-xs text-white/60 mt-0.5">
              <span className="chat-online relative inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {isLoading ? 'Typing…' : 'AI assistant · replies in seconds'}
            </p>
          </div>
          {messages.length > 1 && (
            <button
              onClick={onReset}
              className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              aria-label="Start a new chat"
              title="New chat"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0 0 12.3 2.2M18.5 9A7 7 0 0 0 6.2 6.8" />
              </svg>
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Close chat"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-4 overscroll-contain"
        data-lenis-prevent="true"
        role="log"
        aria-live="polite"
        aria-label="Conversation"
      >
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} onTyped={onTyped} onProgress={toBottom} />
        ))}

        {isLoading && (
          <div className="flex items-end gap-2.5 animate-bubble" aria-label="Assistant is typing">
            <AssistantAvatar size={28} />
            <div className="px-4 py-3.5 rounded-2xl rounded-bl-md bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] flex gap-1.5">
              {[0, 160, 320].map((d) => (
                <span key={d} className="chat-dot w-1.5 h-1.5 rounded-full bg-[var(--color-text-secondary)]" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}

        {messages.length === 1 && !isLoading && (
          <div className="pt-2 pl-[38px]">
            <p className="text-[0.6875rem] font-meta tracking-[0.18em] text-[var(--color-text-muted)] mb-2.5">TRY ASKING</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((q, i) => (
                <button
                  key={q}
                  onClick={() => onSendMessage(q)}
                  className="chat-chip text-left text-sm px-3.5 py-2 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-text-primary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-text)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
                  style={{ animationDelay: `${200 + i * 70}ms` }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-4 pt-3 pb-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-elevated)]">
        <ChatInput onSend={onSendMessage} disabled={isLoading} />
        <p className="mt-2 text-[0.6875rem] leading-snug text-[var(--color-text-muted)] text-center">
          Chats are stored and reviewed to improve this assistant. Please don't share personal info.
        </p>
      </div>
    </div>
  );
};

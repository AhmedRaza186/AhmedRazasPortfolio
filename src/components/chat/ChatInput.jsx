import React, { useState, useRef, useEffect } from 'react';

export const ChatInput = ({ onSend, disabled }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [text]);

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSend(text);
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.focus();
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const ready = !!text.trim() && !disabled;
  return (
    <div className="relative flex items-end w-full rounded-[22px] border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] focus-within:border-[var(--color-text-primary)] focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-accent)_12%,transparent)] transition-all">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything about Ahmed…"
        aria-label="Your message"
        disabled={disabled}
        rows={1}
        className="w-full max-h-[120px] py-3 pl-4 pr-14 bg-transparent resize-none outline-none text-base md:text-[0.9375rem] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] disabled:opacity-50"
      />
      <button
        onClick={handleSend}
        disabled={!ready}
        aria-label="Send message"
        className={`absolute right-1.5 bottom-1.5 w-9 h-9 grid place-items-center rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${
          ready ? 'bg-[var(--color-accent)] text-white scale-100 shadow-[0_6px_16px_-6px_var(--color-accent)]' : 'bg-[var(--color-border-subtle)] text-[var(--color-text-muted)] scale-90'
        }`}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
};

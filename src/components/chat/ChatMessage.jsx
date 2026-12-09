import { useEffect, useRef, useState } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { AssistantAvatar } from './AssistantAvatar';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Close markdown that is cut mid-way so half-typed text never shows raw ** or [link](
const tidy = (text) => {
  let t = text;
  const open = t.lastIndexOf('[');
  if (open > t.lastIndexOf(')')) t = t.slice(0, open);
  if ((t.match(/\*\*/g) || []).length % 2) t += '**';
  if ((t.match(/`/g) || []).length % 2) t += '`';
  return t;
};

// Reveals a new reply over ~0.6–2.6 s; tapping the bubble shows the rest at once.
const useReveal = (content, active, onDone, onProgress) => {
  const [shown, setShown] = useState(() => (active && !reducedMotion() ? 0 : content.length));
  const cb = useRef({ onDone, onProgress });
  useEffect(() => {
    cb.current = { onDone, onProgress };
  });

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    if (reducedMotion()) {
      raf = requestAnimationFrame(() => cb.current.onDone?.());
      return () => cancelAnimationFrame(raf);
    }
    const total = Math.min(2600, Math.max(600, content.length * 14));
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / total);
      setShown(Math.round(content.length * k));
      cb.current.onProgress?.();
      if (k < 1) raf = requestAnimationFrame(tick);
      else cb.current.onDone?.();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, content]);

  const skip = () => {
    setShown(content.length);
    cb.current.onDone?.();
  };
  return [shown, skip];
};

export const ChatMessage = ({ message, onTyped, onProgress }) => {
  const isUser = message.role === 'user';
  const typing = !isUser && !!message.fresh;
  const [shown, skip] = useReveal(message.content, typing, () => onTyped?.(message.id), onProgress);
  const revealing = typing && shown < message.content.length;
  // The caret rides at the end of the last line while the reply is being revealed
  const text = revealing ? `${tidy(message.content.slice(0, shown))}▍` : message.content;

  if (isUser) {
    return (
      <div className="flex w-full justify-end animate-bubble">
        <div className="max-w-[82%] px-4 py-2.5 rounded-2xl rounded-br-md bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-[0.9375rem] leading-relaxed shadow-sm">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full items-end gap-2.5 animate-bubble">
      <AssistantAvatar size={28} />
      <div
        onClick={revealing ? skip : undefined}
        className={`relative max-w-[85%] px-4 py-3 rounded-2xl rounded-bl-md bg-[var(--color-canvas)] text-[var(--color-text-primary)] border border-[var(--color-border-subtle)] leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.04)] break-words overflow-hidden ${revealing ? 'cursor-pointer' : ''}`}
        aria-busy={revealing}
      >
        {/* Hidden from screen readers until the whole reply is there */}
        <div aria-hidden={revealing}>
          <MarkdownRenderer content={text} />
        </div>
      </div>
    </div>
  );
};

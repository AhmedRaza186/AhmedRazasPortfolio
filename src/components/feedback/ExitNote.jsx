import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { usePersona } from '../../context/PersonaContext';
import { answered, remember, sendReaction } from '../../utils/reactions';

/*
  When a desktop visitor who has spent 2+ minutes on the site moves the
  mouse out through the top of the window (towards the tab bar), ask one
  thing: what could be better. Once per session, never again after an
  answer. Touch devices have no such signal, so they are not asked.
*/
const MIN_MS = 2 * 60 * 1000;
const START = 'rx-start';
const SHOWN = 'rx-exit-shown';

const session = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return '1';
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      // ignore
    }
  },
};

export const ExitNote = () => {
  const { pathname } = useLocation();
  const { persona } = usePersona();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (answered('exit')) return;
    if (!session.get(START)) session.set(START, String(Date.now()));
    const onOut = (e) => {
      if (e.relatedTarget || e.clientY > 0) return;
      if (session.get(SHOWN) || pathname.startsWith('/admin') || pathname === '/my-cards') return;
      if (Date.now() - Number(session.get(START) || Date.now()) < MIN_MS) return;
      session.set(SHOWN, '1');
      setOpen(true);
    };
    document.addEventListener('mouseout', onOut);
    return () => document.removeEventListener('mouseout', onOut);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    remember('exit', 'note');
    sendReaction({ kind: 'exit', path: pathname.replace(/\/$/, '') || '/', value: 'note', note: note.trim(), persona });
    setSent(true);
    setTimeout(() => setOpen(false), 1600);
  };

  return (
    <div role="dialog" aria-labelledby="rx-exit-title" className="fixed top-24 left-1/2 -translate-x-1/2 z-[1001] w-[min(420px,calc(100vw-2rem))] bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] rounded-2xl shadow-2xl p-5 animate-in fade-in slide-in-from-top-2">
      <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute top-3 right-3 p-1 rounded-md text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
        <X className="w-4 h-4" />
      </button>
      {sent ? (
        <p className="font-body text-[15px] text-[var(--color-text-primary)] py-2">Thank you, noted.</p>
      ) : (
        <form onSubmit={submit}>
          <p id="rx-exit-title" className="font-body text-[15px] font-medium text-[var(--color-text-primary)] pr-6 mb-3">
            Before you go: one thing that could be better?
          </p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={2}
            autoFocus
            placeholder="Anything: design, content, something you couldn't find"
            className="w-full resize-none bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] rounded-xl px-3 py-2 font-body text-[15px] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-text-primary)]"
          />
          <div className="flex justify-end gap-2 mt-3">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-full text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              No thanks
            </button>
            <button type="submit" disabled={!note.trim()} className="px-4 py-2 rounded-full text-sm bg-[var(--color-text-primary)] text-[var(--color-canvas)] disabled:opacity-40">
              Send
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

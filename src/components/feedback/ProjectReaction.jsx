import { useState } from 'react';
import { usePersona } from '../../context/PersonaContext';
import { answered, remember, sendReaction } from '../../utils/reactions';

/*
  End of a case study: three one-tap reactions. "I want something like this"
  also opens WhatsApp with a ready draft, so the reaction becomes a lead.
  "Didn't get it" asks (optionally) which part was unclear.
*/
const wa = (text) => `https://wa.me/923320397145?text=${encodeURIComponent(text)}`;

export const ProjectReaction = ({ slug, title }) => <Ask key={slug} slug={slug} title={title} />;

const Ask = ({ slug, title }) => {
  const { persona } = usePersona();
  const path = `/work/${slug}`;
  const [state, setState] = useState(() => answered(`project:${slug}`) || 'ask');
  const [note, setNote] = useState('');

  const react = (value) => {
    remember(`project:${slug}`, value);
    sendReaction({ kind: 'project', path, target: slug, value, persona });
    if (value === 'want') window.open(wa(`Hi Ahmed, I saw your ${title} project and I'd like something like it for my business.`), '_blank', 'noopener');
    setState(value === 'unclear' ? 'why' : value);
  };

  const sendNote = (e) => {
    e.preventDefault();
    if (note.trim()) sendReaction({ kind: 'project', path, target: slug, value: 'note', note: note.trim(), persona });
    setState('unclear');
  };

  const btn = 'px-5 py-2.5 rounded-full border border-[var(--color-border-strong)] font-body text-[15px] text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]';

  return (
    <div className="border-t border-[var(--color-border-subtle)] pt-10 md:pt-12" aria-live="polite">
      <p className="font-meta text-xs tracking-[0.2em] text-[var(--color-text-secondary)] mb-5">YOUR TAKE</p>
      {state === 'ask' && (
        <div className="flex flex-wrap gap-3">
          <button type="button" className={btn} onClick={() => react('useful')}>Useful</button>
          <button type="button" className={`${btn} bg-[var(--color-text-primary)] !text-[var(--color-canvas)]`} onClick={() => react('want')}>
            I want something like this
          </button>
          <button type="button" className={btn} onClick={() => react('unclear')}>Didn't get it</button>
        </div>
      )}
      {state === 'why' && (
        <form onSubmit={sendNote} className="flex flex-wrap items-center gap-3 max-w-2xl">
          <label htmlFor="rx-project-note" className="sr-only">Which part was unclear?</label>
          <input
            id="rx-project-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            autoFocus
            placeholder="Which part was unclear? (optional)"
            className="flex-1 min-w-[220px] bg-transparent border border-[var(--color-border-strong)] rounded-full px-5 py-2.5 font-body text-[15px] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-text-primary)]"
          />
          <button type="submit" className={btn}>{note.trim() ? 'Send' : 'Skip'}</button>
        </form>
      )}
      {state === 'useful' && <p className="font-body text-lg text-[var(--color-text-secondary)]">Thanks, glad it was useful.</p>}
      {state === 'unclear' && <p className="font-body text-lg text-[var(--color-text-secondary)]">Thanks, I'll make this one clearer.</p>}
      {state === 'want' && (
        <p className="font-body text-lg text-[var(--color-text-secondary)]">
          Thanks! If WhatsApp didn't open,{' '}
          <a className="underline text-[var(--color-text-primary)]" href={wa(`Hi Ahmed, I saw your ${title} project and I'd like something like it for my business.`)} target="_blank" rel="noopener noreferrer">
            send the message here
          </a>
          .
        </p>
      )}
    </div>
  );
};

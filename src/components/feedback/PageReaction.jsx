import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { usePersona } from '../../context/PersonaContext';
import { answered, remember, sendReaction } from '../../utils/reactions';

/*
  "Was this page useful?" at the top of the footer: the visitor only sees it
  after reading to the end. One tap sends it; a thumbs-down asks (optionally)
  what was missing. Each page is asked once per browser. Case studies have
  their own reaction, so they are skipped here.
*/
export const PageReaction = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '') || '/';
  return path.startsWith('/work/') ? null : <Ask key={path} path={path} />;
};

const Ask = ({ path }) => {
  const { persona } = usePersona();
  const [state, setState] = useState(() => (answered(`page:${path}`) ? 'hidden' : 'ask'));
  const [note, setNote] = useState('');

  if (state === 'hidden') return null;

  const vote = (value) => {
    remember(`page:${path}`, value);
    sendReaction({ kind: 'page', path, value, persona });
    setState(value === 'down' ? 'why' : 'thanks');
  };

  const sendNote = (e) => {
    e.preventDefault();
    if (note.trim()) sendReaction({ kind: 'page', path, value: 'note', note: note.trim(), persona });
    setState('thanks');
  };

  const pill = 'inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-sm text-white/80 hover:text-white hover:border-white/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60';

  return (
    <div className="border-b border-white/10">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-5 flex flex-wrap items-center gap-x-5 gap-y-3 min-h-[76px]" aria-live="polite">
        {state === 'ask' && (
          <>
            <p className="font-body text-[15px] text-white/70">Was this page useful?</p>
            <div className="flex gap-2">
              <button type="button" className={pill} onClick={() => vote('up')}>
                <ThumbsUp className="w-4 h-4" /> Yes
              </button>
              <button type="button" className={pill} onClick={() => vote('down')}>
                <ThumbsDown className="w-4 h-4" /> Not really
              </button>
            </div>
          </>
        )}
        {state === 'why' && (
          <form onSubmit={sendNote} className="flex flex-wrap items-center gap-3 w-full">
            <label htmlFor="rx-page-note" className="font-body text-[15px] text-white/70">What was missing? (optional)</label>
            <input
              id="rx-page-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              autoFocus
              className="flex-1 min-w-[200px] bg-white/5 border border-white/15 rounded-full px-4 py-2 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white/50"
              placeholder="One line is enough"
            />
            <button type="submit" className={pill}>{note.trim() ? 'Send' : 'Skip'}</button>
          </form>
        )}
        {state === 'thanks' && <p className="font-body text-[15px] text-white/70">Thanks, that helps.</p>}
      </div>
    </div>
  );
};

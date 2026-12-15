import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { BrickWall, CardPoster, PosterSkeletons } from '../components/developer/PosterWall';
import { flyAway } from '../components/developer/posterFlight';

/*
 * Reached only from the link the backend emails when one address has more than
 * one swap card: pick the public one, or remove any. The token sits after the #
 * so it never reaches a server log, and is taken off the address bar on load.
 */
const API = import.meta.env.VITE_API_URL || '';
const NOTE = { approved: 'On the wall now.', pending: 'Waiting for approval.', held: 'Not public.' };

export const MyCards = () => {
  const [token] = useState(() => window.location.hash.slice(1));
  const [cards, setCards] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState('');

  const call = useCallback(async (path, method = 'GET') => {
    const r = await fetch(`${API}/api/cards/mine${path}`, { method, headers: { 'X-Manage-Token': token } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.success) throw new Error(j.error || 'The server did not answer. Try again in a minute.');
    return j.cards;
  }, [token]);

  useEffect(() => {
    if (!token) return undefined;
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    let off = false;
    call('').then((c) => !off && setCards(c)).catch((e) => !off && setError(e.message));
    return () => { off = true; };
  }, [call, token]);

  const choose = async (id) => {
    setBusy(id);
    setError('');
    try {
      setCards(await call(`/${encodeURIComponent(id)}/public`, 'POST'));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  };
  const remove = async (id) => {
    if (sure !== id) {
      setSure(id);
      return;
    }
    setBusy(id);
    setError('');
    try {
      const left = await call(`/${encodeURIComponent(id)}`, 'DELETE');
      await flyAway(id);
      setCards(left);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
      setSure('');
    }
  };

  const replacing = cards?.some((c) => c.status === 'approved') && cards.some((c) => c.status === 'pending');
  const text = !token ? 'Open this page from the link in your email.'
    : error && !cards ? `${error}.`.replace(/\.\.$/, '.')
    : !cards ? 'Getting your cards…'
    : !cards.length ? 'No cards left. You can make a new one any time.'
    : cards.length === 1 ? 'You have one card, so there is nothing to choose.'
    : replacing ? 'Your new pick is waiting for my approval. The current poster stays up until then.'
    : 'Only one can be on the public wall. Pick which one.';

  return (
    <div className="dv min-h-screen pt-32 md:pt-40">
      <Helmet>
        <title>Your cards | Ahmed Raza</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 pb-12 md:pb-16">
        <h1 className="font-display font-medium text-[clamp(3rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.05em]">Your cards.</h1>
        <p role="status" className="mt-5 max-w-xl text-[17px] leading-relaxed text-[var(--dv-muted)]">{text}</p>
        {error && cards && <p role="alert" className="mt-3 text-[14px] text-red-500">{error}</p>}
        {(!token || error || cards?.length === 0) && <Link to="/?for=developer" className="mt-5 inline-block text-[15px] underline underline-offset-4">Back to the portfolio</Link>}
      </div>
      {token && !cards && !error && <BrickWall layoutKey="loading" title="Pick one"><PosterSkeletons count={2} /></BrickWall>}
      {cards?.length > 0 && (
        <BrickWall layoutKey={cards.map((c) => c.id).join()} title="Pick one" side="The link works for 24 hours">
          {cards.map((c) => (
            <CardPoster key={c.id} c={c} note={NOTE[c.status]}>
              <div className="mt-3 grid gap-2">
                {(c.status === 'held' || (c.status === 'approved' && replacing)) && (
                  <button type="button" onClick={() => choose(c.id)} disabled={!!busy} className="min-h-11 px-3 bg-[#171614] text-[#f4efe3] text-[14px] font-medium hover:bg-[#2443d8] transition-colors disabled:opacity-50">{c.status === 'approved' ? 'Keep this one' : 'Make this one public'}</button>
                )}
                <button type="button" onClick={() => remove(c.id)} onBlur={() => !busy && setSure('')} disabled={!!busy} className={`min-h-11 px-3 border text-[14px] transition-colors disabled:opacity-50 ${sure === c.id ? 'border-[#b3261e] text-[#b3261e]' : 'border-[#171614]/30 hover:border-[#171614]'}`}>{busy === c.id && sure === c.id ? 'Removing…' : sure === c.id ? 'Remove it for good?' : 'Remove'}</button>
              </div>
            </CardPoster>
          ))}
        </BrickWall>
      )}
    </div>
  );
};

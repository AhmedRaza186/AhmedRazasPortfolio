import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';

/*
 * Private page to approve developer swap cards before they show on the wall.
 * Not linked anywhere, noindex, locked behind ADMIN_TOKEN on the backend. It
 * shares the token slot with /admin/feedback (sessionStorage, this tab only).
 */
const API = import.meta.env.VITE_API_URL || '';
const KEY = 'rx-admin-token';

const readToken = () => {
  try {
    return sessionStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
};
const dropToken = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};

export const CardsDashboard = () => {
  const [token, setToken] = useState(readToken);
  const [draft, setDraft] = useState('');
  const [cards, setCards] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const call = useCallback(async (path, tok, init = {}) => {
    const r = await fetch(`${API}/api/cards${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${tok}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
    });
    const json = await r.json().catch(() => ({}));
    if (r.status === 401) {
      dropToken();
      setToken('');
      throw new Error('Wrong token.');
    }
    if (!r.ok || !json.success) throw new Error(json.error || `Server returned ${r.status}`);
    return json;
  }, []);

  const load = useCallback(async (tok) => {
    setError('');
    try {
      setCards((await call('/admin', tok)).cards);
    } catch (e) {
      setError(e.message || 'Could not load the cards.');
    }
  }, [call]);

  useEffect(() => {
    // Fetching when the token changes is the point of this effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (token) load(token);
  }, [token, load]);

  const unlock = (e) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    try {
      sessionStorage.setItem(KEY, t);
    } catch {
      // ignore
    }
    setDraft('');
    setToken(t);
  };

  const setStatus = async (id, status) => {
    setBusy(id);
    try {
      await call(`/admin/${encodeURIComponent(id)}`, token, { method: 'PATCH', body: JSON.stringify({ status }) });
      await load(token); // approving one can take the same person's older card down
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Delete ${name}'s card and photo? This cannot be undone.`)) return;
    setBusy(id);
    try {
      await call(`/admin/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
      await load(token);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  };

  const card = 'border border-[var(--color-border-subtle)] rounded-2xl bg-[var(--color-elevated)] p-5 md:p-6';
  const btn = 'px-4 py-2 rounded-full text-sm border disabled:opacity-50';
  const pending = cards?.filter((c) => c.status === 'pending') || [];
  const held = cards?.filter((c) => c.status === 'held') || [];
  const live = cards?.filter((c) => c.status === 'approved') || [];

  const list = (title, items, empty) => (
    <section className={card}>
      <h2 className="font-display text-2xl text-[var(--color-text-primary)] mb-4">{title} <span className="text-[var(--color-text-secondary)] text-lg">{items.length}</span></h2>
      {items.length ? (
        <ul className="grid gap-4">
          {items.map((c) => (
            <li key={c.id} className="flex gap-4 items-center border-t border-[var(--color-border-subtle)] pt-4 first:border-0 first:pt-0">
              {c.photoUrl && <a href={c.photoUrl} target="_blank" rel="noopener noreferrer" className="shrink-0"><img src={c.photoUrl} alt={`${c.name}, open full size`} width="112" height="112" className="w-28 h-28 object-cover rounded-lg" /></a>}
              <div className="min-w-0">
                <p className="font-body text-[17px] text-[var(--color-text-primary)] truncate">{c.name}</p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)] break-all">
                  {[c.github, c.linkedin, c.instagram].filter(Boolean).join(' · ') || 'no links'}
                  {c.total != null && ` · ${c.total} contributions`} · {new Date(c.createdAt).toLocaleString()}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.status === 'approved' ? (
                    <button type="button" disabled={busy === c.id} onClick={() => setStatus(c.id, 'pending')} className={`${btn} border-[var(--color-border-strong)] text-[var(--color-text-primary)]`}>Hide from wall</button>
                  ) : c.status === 'pending' && (
                    <button type="button" disabled={busy === c.id} onClick={() => setStatus(c.id, 'approved')} className={`${btn} bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-transparent`}>Approve</button>
                  )}
                  <button type="button" disabled={busy === c.id} onClick={() => remove(c.id, c.name)} className={`${btn} border-red-500/40 text-red-500`}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[var(--color-text-secondary)]">{empty}</p>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] px-5 md:px-10 pb-24">
      <Helmet>
        <title>Cards dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="max-w-4xl mx-auto">
        <h1 className="font-display text-4xl md:text-5xl text-[var(--color-text-primary)] mb-2">Swap cards</h1>
        <p className="font-body text-[var(--color-text-secondary)] mb-10">Developers who asked to be on the wall. Nothing shows publicly until you approve it.</p>

        {!token ? (
          <form onSubmit={unlock} className={`${card} max-w-md`}>
            <label htmlFor="cards-token" className="block font-body text-[15px] text-[var(--color-text-primary)] mb-3">Admin token</label>
            <input
              id="cards-token"
              type="password"
              autoComplete="off"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] rounded-xl px-4 py-2.5 text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-text-primary)]"
            />
            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
            <button type="submit" className="mt-4 px-5 py-2.5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-sm">Open</button>
          </form>
        ) : (
          <div className="grid gap-6">
            {error && <p className="text-sm text-red-500">{error}</p>}
            {!cards && !error && <p className="text-sm text-[var(--color-text-secondary)]">Loading…</p>}
            {cards && (
              <>
                {list('Waiting', pending, 'Nothing waiting.')}
                {list('On the wall', live, 'No approved cards yet.')}
                {held.length > 0 && list('Same email, not chosen', held, '')}
              </>
            )}
            <button type="button" onClick={() => { dropToken(); setToken(''); setCards(null); }} className="justify-self-start text-sm text-[var(--color-text-secondary)] underline">Lock</button>
          </div>
        )}
      </div>
    </div>
  );
};

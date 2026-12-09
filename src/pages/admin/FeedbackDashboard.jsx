import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';

/*
  Private dashboard for the one-tap reactions. Not linked anywhere and
  marked noindex; the data stays locked behind ADMIN_TOKEN on the backend.
  The token lives in sessionStorage only for this tab.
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

const KIND_LABEL = { page: 'Page', project: 'Project', exit: 'Leaving' };

export const FeedbackDashboard = () => {
  const [token, setToken] = useState(readToken);
  const [draft, setDraft] = useState('');
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (tok, d) => {
    setLoading(true);
    setError('');
    try {
      const r = await fetch(`${API}/api/reactions/summary?days=${d}`, { headers: { Authorization: `Bearer ${tok}` } });
      const json = await r.json().catch(() => ({}));
      if (r.status === 401) {
        try {
          sessionStorage.removeItem(KEY);
        } catch {
          // ignore
        }
        setToken('');
        setError('Wrong token.');
        return;
      }
      if (!r.ok || !json.success) throw new Error(json.error || `Server returned ${r.status}`);
      setData(json);
    } catch (e) {
      setError(e.message || 'Could not load the data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetching on token/range change is the point of this effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (token) load(token, days);
  }, [token, days, load]);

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

  const card = 'border border-[var(--color-border-subtle)] rounded-2xl bg-[var(--color-elevated)] p-5 md:p-6';
  const th = 'text-left font-meta text-xs tracking-wider text-[var(--color-text-secondary)] pb-3';
  const td = 'py-2.5 border-t border-[var(--color-border-subtle)] font-body text-[15px] text-[var(--color-text-primary)]';

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] px-5 md:px-10 pb-24">
      <Helmet>
        <title>Feedback dashboard</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="max-w-5xl mx-auto">
        <h1 className="font-display text-4xl md:text-5xl text-[var(--color-text-primary)] mb-2">Feedback</h1>
        <p className="font-body text-[var(--color-text-secondary)] mb-10">One-tap reactions from visitors. Voice and star feedback still arrive by email.</p>

        {!token ? (
          <form onSubmit={unlock} className={`${card} max-w-md`}>
            <label htmlFor="rx-token" className="block font-body text-[15px] text-[var(--color-text-primary)] mb-3">Admin token</label>
            <input
              id="rx-token"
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
          <>
            <div className="flex flex-wrap items-center gap-3 mb-8">
              {[7, 30, 90].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`px-4 py-2 rounded-full text-sm border ${days === d ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-transparent' : 'border-[var(--color-border-strong)] text-[var(--color-text-primary)]'}`}
                >
                  Last {d} days
                </button>
              ))}
              {loading && <span className="text-sm text-[var(--color-text-secondary)]">Loading…</span>}
              {error && <span className="text-sm text-red-500">{error}</span>}
            </div>

            {data && (
              <div className="grid gap-6">
                <section className={card}>
                  <h2 className="font-display text-2xl text-[var(--color-text-primary)] mb-4">Projects</h2>
                  {data.projects.length ? (
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={th}>PROJECT</th>
                          <th className={`${th} text-right`}>WANT ONE</th>
                          <th className={`${th} text-right`}>USEFUL</th>
                          <th className={`${th} text-right`}>UNCLEAR</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.projects.map((p) => (
                          <tr key={p.slug}>
                            <td className={td}>{p.slug}</td>
                            <td className={`${td} text-right font-medium`}>{p.want}</td>
                            <td className={`${td} text-right`}>{p.useful}</td>
                            <td className={`${td} text-right`}>{p.unclear}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-[var(--color-text-secondary)]">No project reactions yet.</p>
                  )}
                </section>

                <section className={card}>
                  <h2 className="font-display text-2xl text-[var(--color-text-primary)] mb-4">Pages</h2>
                  {data.pages.length ? (
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={th}>PAGE</th>
                          <th className={`${th} text-right`}>USEFUL</th>
                          <th className={`${th} text-right`}>NOT REALLY</th>
                          <th className={`${th} text-right`}>SCORE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.pages.map((p) => (
                          <tr key={p.path}>
                            <td className={td}>{p.path}</td>
                            <td className={`${td} text-right`}>{p.up}</td>
                            <td className={`${td} text-right`}>{p.down}</td>
                            <td className={`${td} text-right`}>{Math.round((p.up / Math.max(1, p.up + p.down)) * 100)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-[var(--color-text-secondary)]">No page reactions yet.</p>
                  )}
                </section>

                <section className={card}>
                  <h2 className="font-display text-2xl text-[var(--color-text-primary)] mb-4">Who reacted</h2>
                  <div className="flex flex-wrap gap-3">
                    {data.personas.length ? (
                      data.personas.map((p) => (
                        <span key={p.persona} className="px-4 py-2 rounded-full border border-[var(--color-border-subtle)] text-sm text-[var(--color-text-primary)]">
                          {p.persona}: <strong>{p.count}</strong>
                        </span>
                      ))
                    ) : (
                      <p className="text-[var(--color-text-secondary)]">Nobody yet.</p>
                    )}
                  </div>
                </section>

                <section className={card}>
                  <h2 className="font-display text-2xl text-[var(--color-text-primary)] mb-4">Written notes</h2>
                  {data.notes.length ? (
                    <ul className="space-y-4">
                      {data.notes.map((n, i) => (
                        <li key={i} className="border-t border-[var(--color-border-subtle)] pt-4 first:border-0 first:pt-0">
                          <p className="font-body text-[15px] text-[var(--color-text-primary)] whitespace-pre-wrap">{n.note}</p>
                          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                            {KIND_LABEL[n.kind] || n.kind} · {n.target || n.path} · {n.persona || 'unknown'} · {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[var(--color-text-secondary)]">No written notes yet.</p>
                  )}
                </section>

                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.removeItem(KEY);
                    } catch {
                      // ignore
                    }
                    setToken('');
                    setData(null);
                  }}
                  className="justify-self-start text-sm text-[var(--color-text-secondary)] underline"
                >
                  Lock
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

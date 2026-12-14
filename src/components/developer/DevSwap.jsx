import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EMAIL_RE, sendMail, EMAIL } from '../client/ClientContact';
import { useSound } from '../../context/SoundContext';
import { ACTIVITY } from '../../data/devActivity';
import { Magnetic } from '../ui/Magnetic';
import { BGS, BEARD, GLASSES, HAIR, HAIR_COLORS, MY_AVATAR, DEFAULT_AVATAR, SHAPE, SHIRT, SHIRT_COLORS, SKIN } from '../../lib/avatar';
import { Avatar2D } from './Avatar2D';

/*
 * Swap cards. Mine carries my 2D character; yours is the form, with a builder
 * for your own character (hair, beard, glasses, shirt, colours, or colours
 * tapped from a photo that never leaves the browser). You can add your GitHub
 * year and ask to go on the wall, where a card shows only after approval.
 * Sending emails your links as before.
 * props: links { github, linkedin, instagram }, Kinetic (heading component)
 */

const API = import.meta.env.VITE_API_URL || '';
const MONO = 'font-mono';
const STORE = 'dv-card';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());
const handle = {
  github: (v) => v.match(/github\.com\/([A-Za-z0-9-]{1,39})(?=$|[/?#\s])/i)?.[1],
  linkedin: (v) => v.match(/linkedin\.com\/in\/([^/?#\s]+)/i)?.[1],
  instagram: (v) => (v.trim().startsWith('@') ? v.trim().slice(1) : v.match(/instagram\.com\/([^/?#\s]+)/i)?.[1]),
};
const MY_WEEKS = (() => {
  const out = [];
  for (let i = 0; i < ACTIVITY.days.length; i += 7) out.push(ACTIVITY.days.slice(i, i + 7).reduce((a, b) => a + b, 0));
  return out;
})();
const readStore = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || 'null');
  } catch {
    return null;
  }
};
const writeStore = (v) => {
  try {
    if (v) localStorage.setItem(STORE, JSON.stringify(v));
    else localStorage.removeItem(STORE);
  } catch {
    // private mode: the remove button just won't survive a reload
  }
};

const Strip = ({ weeks, className = '' }) => {
  const max = Math.max(1, ...weeks);
  return (
    <svg viewBox={`0 0 ${weeks.length * 4} 24`} preserveAspectRatio="none" className={`w-full h-7 ${className}`} aria-hidden="true">
      {weeks.map((n, i) => {
        const h = n ? 3 + (n / max) * 21 : 1;
        return <rect key={i} x={i * 4} y={24 - h} width="3" height={h} fill="currentColor" opacity={n ? 0.85 : 0.25} />;
      })}
    </svg>
  );
};

const linkCls = 'underline decoration-current/30 underline-offset-4 hover:decoration-current';

const MyCard = ({ links }) => {
  return (
    <div className="h-full flex flex-col p-6 md:p-8 bg-[var(--dv-ink)] text-[var(--dv-bg)]">
      <div className={`flex justify-between ${MONO} text-[10.5px] opacity-60`}>
        <span>card 01 · mine</span>
        <span>2d model</span>
      </div>
      <div className="mt-5 grid grid-cols-[minmax(0,9.5rem)_1fr] sm:grid-cols-[14rem_1fr] lg:grid-cols-[minmax(0,15rem)_1fr] gap-5 items-end">
        <Avatar2D config={MY_AVATAR} label="Ahmed Raza as a 2D character" className="w-full aspect-square" />
        <div className="min-w-0 pb-1">
          <div className="font-display font-medium text-[clamp(1.7rem,2.8vw,2.5rem)] leading-[0.95] tracking-[-0.04em]">Ahmed Raza</div>
          <div className="mt-2 text-[14px] opacity-70">Full Stack Engineer at Graymat · Karachi</div>
        </div>
      </div>
      <dl className={`mt-7 grid grid-cols-[5.5rem_1fr] gap-y-2.5 ${MONO} text-[12.5px]`}>
        <dt className="opacity-55">GitHub</dt><dd><a className={linkCls} href={links.github} target="_blank" rel="noopener noreferrer">@AhmedRaza186</a></dd>
        <dt className="opacity-55">LinkedIn</dt><dd><a className={linkCls} href={links.linkedin} target="_blank" rel="noopener noreferrer">ahmed-raza-mun</a></dd>
        <dt className="opacity-55">Instagram</dt><dd><a className={linkCls} href={links.instagram} target="_blank" rel="noopener noreferrer">@the_ahmed__raza</a></dd>
        <dt className="opacity-55">Email</dt><dd className="truncate"><a className={linkCls} href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
      </dl>
      <div className="mt-auto pt-8">
        <Strip weeks={MY_WEEKS} />
        <div className={`mt-2 ${MONO} text-[11px] opacity-60`}>{ACTIVITY.total} public commits · {ACTIVITY.repos} repos · last 12 months</div>
      </div>
    </div>
  );
};

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image'));
    };
    img.src = url;
  });

const rand = (a) => a[Math.floor(Math.random() * a.length)];
const randomAvatar = () => ({
  skin: rand(SKIN), hair: rand(HAIR).id, hairColor: rand(HAIR_COLORS), beard: rand(BEARD).id,
  glasses: rand(GLASSES).id, shirt: rand(SHIRT).id, shirtColor: rand(SHIRT_COLORS), bg: rand(BGS),
});
const chipCls = (on) => `px-2.5 py-1 border ${MONO} text-[11px] transition-colors ${on ? 'bg-[var(--dv-ink)] text-[var(--dv-bg)] border-transparent' : 'border-[var(--dv-line-strong)] text-[var(--dv-muted)] hover:text-[var(--dv-ink)]'}`;

// Options for your character; the photo scan fills them in first
const Builder = ({ av, change, onPhoto, scan }) => {
  const chips = (k, list, label) => (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {list.map((o) => <button key={o.id} type="button" aria-pressed={av[k] === o.id} onClick={() => change({ [k]: o.id })} className={chipCls(av[k] === o.id)}>{o.label}</button>)}
    </div>
  );
  const swatches = (k, list, label) => {
    const all = list.includes(av[k]) ? list : [...list, av[k]];
    return (
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {all.map((c) => (
          <button key={c} type="button" aria-label={`${label} ${c}`} aria-pressed={av[k] === c} onClick={() => change({ [k]: c })}
            className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${av[k] === c ? 'ring-2 ring-offset-2 ring-[var(--dv-accent)] ring-offset-[var(--dv-bg)] border-transparent' : 'border-[var(--dv-line-strong)]'}`}
            style={{ background: c }} />
        ))}
      </div>
    );
  };
  const line = (label, body) => (
    <div className="grid grid-cols-[5.5rem_1fr] items-start gap-x-3">
      <span className={`${MONO} text-[11px] text-[var(--dv-muted)] pt-1`}>{label}</span>
      {body}
    </div>
  );

  return (
    <div className="mt-4 grid gap-3 border-t border-[var(--dv-line)] pt-4">
      {line('Photo', (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <button type="button" onClick={onPhoto} disabled={scan.state === 'loading'} className={chipCls(false)}>{scan.state === 'loading' ? 'Reading your face…' : 'Make it from my photo'}</button>
          <button type="button" onClick={() => change(randomAvatar())} className={chipCls(false)}>Shuffle</button>
        </div>
      ))}
      {line('Hair', chips('hair', HAIR, 'Hair'))}
      {line('Hair / scarf', swatches('hairColor', HAIR_COLORS, 'Hair colour'))}
      {line('Skin', swatches('skin', SKIN, 'Skin tone'))}
      {line('Beard', chips('beard', BEARD, 'Beard'))}
      {line('Glasses', chips('glasses', GLASSES, 'Glasses'))}
      {line('Shirt', <div className="grid gap-2">{chips('shirt', SHIRT, 'Shirt')}{swatches('shirtColor', SHIRT_COLORS, 'Shirt colour')}</div>)}
      {line('Backdrop', swatches('bg', BGS, 'Backdrop'))}
      {line('Face', (
        <div className="grid gap-1.5">
          {Object.entries(SHAPE).map(([k, r]) => (
            <label key={k} className={`grid grid-cols-[6.5rem_1fr] items-center gap-2 ${MONO} text-[11px] text-[var(--dv-muted)]`}>
              {r.label}
              <input type="range" min={r.min} max={r.max} step="0.01" value={av[k] ?? r.def ?? 1} onChange={(e) => change({ [k]: Number(e.target.value) })} className="w-full accent-[var(--dv-accent)]" />
            </label>
          ))}
        </div>
      ))}
    </div>
  );
};

const Wall = ({ cards, mine }) => {
  if (!cards) return null;
  return (
    <div className="mt-16 md:mt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-[var(--dv-line-strong)] pt-5">
        <h3 className="font-display font-medium text-[clamp(1.6rem,3vw,2.4rem)] tracking-[-0.04em] text-[var(--dv-ink)]">The wall</h3>
        <span className={`${MONO} text-[11px] text-[var(--dv-muted)]`}>{cards.length ? `${cards.length} developer${cards.length > 1 ? 's' : ''} swapped cards` : 'approved cards only'}</span>
      </div>
      {cards.length ? (
        <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map((c) => {
            const gh = c.github && handle.github(c.github);
            return (
              <li key={c.id} className={`group p-3 border ${c.id === mine ? 'border-[var(--dv-accent)]' : 'border-[var(--dv-line)]'} bg-[var(--dv-bg)] transition-transform duration-300 hover:-translate-y-0.5`}>
                <Avatar2D config={c.avatar} label={`${c.name} as a 2D character`} className="w-full aspect-square overflow-hidden" />
                <div className="mt-3 font-display font-medium text-[17px] leading-tight tracking-[-0.02em] text-[var(--dv-ink)] truncate">{c.name}</div>
                <div className={`mt-1 flex flex-wrap gap-x-3 ${MONO} text-[11px] text-[var(--dv-muted)]`}>
                  {gh && <a className={`${linkCls} hover:text-[var(--dv-ink)]`} href={c.github} target="_blank" rel="noopener noreferrer nofollow">@{gh}</a>}
                  {c.linkedin && <a className={`${linkCls} hover:text-[var(--dv-ink)]`} href={c.linkedin} target="_blank" rel="noopener noreferrer nofollow">in</a>}
                  {c.instagram && <a className={`${linkCls} hover:text-[var(--dv-ink)]`} href={c.instagram} target="_blank" rel="noopener noreferrer nofollow">ig</a>}
                </div>
                {Array.isArray(c.weeks) && c.weeks.length > 0 && <Strip weeks={c.weeks} className="mt-3 h-5 text-[var(--dv-accent)]" />}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 text-[15px] text-[var(--dv-muted)]">No cards up yet. Tick the box on your card and yours can be the first.</p>
      )}
    </div>
  );
};

// Links in the full https form the server expects
const fullLink = {
  github: (v) => (handle.github(v) ? `https://github.com/${handle.github(v)}` : ''),
  linkedin: (v) => (handle.linkedin(v) ? `https://www.linkedin.com/in/${handle.linkedin(v)}` : ''),
  instagram: (v) => {
    const h = handle.instagram(v);
    return h && /^[\w.]{1,30}$/.test(h) ? `https://www.instagram.com/${h}` : '';
  },
};

export const DevSwap = ({ links, Kinetic }) => {
  const { playSuccess, playError } = useSound();
  const [f, setF] = useState({ name: '', email: '', github: '', linkedin: '', instagram: '', idea: '' });
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle');
  const [av, setAv] = useState(DEFAULT_AVATAR);
  const [made, setMade] = useState(false);
  const [building, setBuilding] = useState(false);
  const [hist, setHist] = useState({ state: 'idle' });
  const [wall, setWall] = useState(false);
  const [own, setOwn] = useState(null); // { id, token, status }
  const [cardErr, setCardErr] = useState('');
  const [cards, setCards] = useState(null);
  const mine = useRef(null);
  const yours = useRef(null);
  const photoInput = useRef(null);
  const [scan, setScan] = useState({ state: 'idle' });
  const onPhoto = () => photoInput.current?.click();
  const pickPhoto = async (e) => {
    const fl = e.target.files?.[0];
    e.target.value = '';
    if (!fl) return;
    if (!/^image\//.test(fl.type) || fl.size > 15 * 1024 * 1024) {
      setScan({ state: 'error', error: 'Pick an image under 15 MB.' });
      return;
    }
    setScan({ state: 'loading' });
    setBuilding(true);
    let url;
    try {
      const loaded = await loadImage(fl);
      url = loaded.url;
      const { scanFace } = await import('../../lib/faceScan');
      changeAv(await scanFace(loaded.img));
      setScan({ state: 'done' });
    } catch (x) {
      setScan({ state: 'error', error: x.message || 'Could not read that photo.' });
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  };
  const changeAv = (patch) => {
    setAv((a) => ({ ...a, ...patch }));
    setMade(true);
    setBad((b) => b.filter((x) => x !== 'portrait'));
  };

  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    setBad((b) => (b.includes(k) ? b.filter((x) => x !== k) : b));
  };

  useEffect(() => {
    let off = false;
    fetch(`${API}/api/cards`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => !off && j?.success && setCards(j.cards))
      .catch(() => {});
    const saved = readStore();
    if (saved?.id && saved?.token) {
      fetch(`${API}/api/cards/${encodeURIComponent(saved.id)}/status`, { headers: { 'X-Card-Token': saved.token } })
        .then((r) => {
          if (r.status === 404) writeStore(null);
          return r.ok ? r.json() : null;
        })
        .then((j) => !off && j?.success && setOwn({ ...saved, status: j.status }))
        .catch(() => {});
    }
    return () => { off = true; };
  }, []);

  const gh = handle.github(f.github);
  const loadHistory = async () => {
    if (!gh) return;
    setHist({ state: 'loading', user: gh });
    try {
      const r = await fetch(`${API}/api/github/${encodeURIComponent(gh)}/contributions`);
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.error || 'GitHub did not answer');
      setHist({ state: 'done', user: gh, weeks: j.weeks, total: j.total });
    } catch (err) {
      setHist({ state: 'error', user: gh, error: err.message });
    }
  };
  const histFor = hist.user && hist.user.toLowerCase() === (gh || '').toLowerCase() ? hist : { state: 'idle' };

  const filled = ['name', 'email', 'github', 'linkedin', 'instagram'].filter((k) => f[k].trim()).length + (made ? 1 : 0);

  const swap = () => {
    if (reduced()) return;
    const a = mine.current.getBoundingClientRect();
    const b = yours.current.getBoundingClientRect();
    const dx = b.left - a.left;
    const dy = b.top - a.top;
    gsap.timeline()
      .to(mine.current, { x: dx, y: dy, rotate: -3, duration: 0.9, ease: 'power3.inOut' }, 0)
      .to(yours.current, { x: -dx, y: -dy, rotate: 3, duration: 0.9, ease: 'power3.inOut' }, 0)
      .to([mine.current, yours.current], { rotate: 0, duration: 0.5, ease: 'back.out(2)' }, 0.85);
  };

  const postCard = async () => {
    const body = {
      name: f.name.trim(),
      github: fullLink.github(f.github) || null,
      linkedin: fullLink.linkedin(f.linkedin) || null,
      instagram: fullLink.instagram(f.instagram) || null,
      avatar: av,
      ...(histFor.state === 'done' ? { weeks: histFor.weeks, total: histFor.total } : {}),
    };
    try {
      const r = await fetch(`${API}/api/cards`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.error || `Server returned ${r.status}`);
      const saved = { id: j.id, token: j.token };
      writeStore(saved);
      setOwn({ ...saved, status: j.status || 'pending' });
    } catch (err) {
      setCardErr(`Your links arrived, but the card didn't make it to the wall (${err.message}).`);
    }
  };

  const removeOwn = async () => {
    if (!own) return;
    try {
      const r = await fetch(`${API}/api/cards/${encodeURIComponent(own.id)}`, { method: 'DELETE', headers: { 'X-Card-Token': own.token } });
      if (!r.ok && r.status !== 404) throw new Error();
      writeStore(null);
      setCards((cs) => cs && cs.filter((c) => c.id !== own.id));
      setOwn(null);
    } catch {
      setCardErr('Could not remove the card just now. Try again in a minute.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const b = [];
    if (!EMAIL_RE.test(f.email.trim())) b.push('email');
    if (!isUrlOn(f.github, 'github\\.com')) b.push('github');
    if (!isUrlOn(f.linkedin, 'linkedin\\.com')) b.push('linkedin');
    if (wall && !f.name.trim()) b.push('name');
    if (wall && !made) b.push('portrait');
    setBad(b);
    if (b.length || status === 'sending') return;
    setStatus('sending');
    setCardErr('');
    const message = [
      'Developer link swap from the portfolio.',
      `GitHub: ${f.github.trim() || '-'}`,
      `LinkedIn: ${f.linkedin.trim() || '-'}`,
      `Instagram: ${f.instagram.trim() || '-'}`,
      wall ? 'Asked to be on the public wall (card waiting for approval).' : '',
      '',
      f.idea.trim() || '(no idea written, just saying hi)',
    ].filter((l, i, a) => l || a[i - 1] !== '').join('\n');
    const ok = await sendMail({ from_name: f.name.trim() || 'A developer', from_email: f.email.trim(), project_type: 'developer · link swap', message });
    if (ok && wall) await postCard();
    if (ok) { playSuccess(); swap(); } else playError();
    setStatus(ok ? 'sent' : 'error');
  };

  const sent = status === 'sent';
  const input = (k) => `w-full min-w-0 bg-transparent border-0 border-b ${bad.includes(k) ? 'border-red-500' : 'border-[var(--dv-line-strong)]'} rounded-none px-0 py-2 text-[16px] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/70 focus:outline-none disabled:opacity-100`;
  const row = (k, label, props, err, ok, extra) => (
    <div className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-3">
      <label htmlFor={`sw-${k}`} className={`${MONO} text-[11px] text-[var(--dv-muted)]`}>{label}</label>
      <span className="min-w-0">
        <span className="dv-field relative block">
          <input id={`sw-${k}`} value={f[k]} onChange={set(k)} disabled={sent} aria-invalid={bad.includes(k)} className={input(k)} {...props} />
          <span className="dv-uline" aria-hidden="true" />
        </span>
        {bad.includes(k) && <span className="mt-1 block text-[12.5px] text-red-500">{err}</span>}
        {!bad.includes(k) && (ok || extra) && (
          <span className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 ${MONO} text-[11px] text-[var(--dv-accent)]`}>
            {ok}
            {extra}
          </span>
        )}
      </span>
    </div>
  );
  const li = handle.linkedin(f.linkedin);
  const ig = handle.instagram(f.instagram);

  const ghExtra = gh && !sent && histFor.state !== 'done' && (
    <button type="button" onClick={loadHistory} disabled={histFor.state === 'loading'} className="underline underline-offset-4 decoration-current/40 hover:decoration-current disabled:opacity-60">
      {histFor.state === 'loading' ? 'reading your year…' : histFor.state === 'error' ? 'try again' : 'add my GitHub year'}
    </button>
  );

  return (
    <section id="swap" data-jarvis-explain="Developers swap cards with Ahmed: his card with his 2D character, and theirs, which they can give their own character and GitHub year and put on a public wall after approval." className="jarvis-section py-20 md:py-28 border-t border-[var(--dv-line)]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <Kinetic text="Swap cards." className="text-[clamp(3rem,7vw,6.5rem)]" />
          <p className="max-w-md text-[15.5px] leading-relaxed text-[var(--dv-muted)]">Here's my card. Fill in yours, build a 2D character like mine, and send it. I'll go through your work, and if there's something to build together, I'll say so.</p>
        </div>

        <form onSubmit={submit} noValidate className="mt-12 grid lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8 items-stretch">
          <div ref={mine} className="relative z-[1] min-h-[480px] will-change-transform"><MyCard links={links} /></div>

          <div className="flex flex-col items-center justify-center gap-4 lg:order-none order-last">
            <div className="w-full lg:w-auto [&>div]:!w-full lg:[&>div]:!w-auto">
            <Magnetic>
              <button type="submit" data-cursor-magnetic disabled={status === 'sending' || sent}
                className="group relative grid place-items-center w-full lg:w-36 h-14 lg:h-36 lg:rounded-full bg-[var(--dv-accent)] text-white text-[15px] font-medium transition-transform active:scale-[0.96] disabled:opacity-70">
                <span className="flex lg:flex-col items-center gap-2 lg:gap-1">
                  <span aria-hidden="true" className="text-[22px] leading-none transition-transform duration-500 group-hover:rotate-180">⇄</span>
                  <span>{status === 'sending' ? 'Sending…' : sent ? 'Swapped' : 'Send my links'}</span>
                </span>
              </button>
            </Magnetic>
            </div>
            {status === 'error' && <span role="alert" className="text-[13px] text-red-500 lg:max-w-[10rem] lg:text-center">That didn't send. Email me at {EMAIL} instead.</span>}
          </div>

          <div ref={yours} className={`relative z-[2] min-h-[480px] will-change-transform flex flex-col p-6 md:p-8 bg-[var(--dv-bg)] border ${filled ? 'border-[var(--dv-line-strong)]' : 'border-dashed border-[var(--dv-line-strong)]'} transition-colors`}>
            <div className={`flex justify-between ${MONO} text-[10.5px] text-[var(--dv-muted)]`}>
              <span>card 02 · yours</span>
              <span className="tabular-nums">{filled}/6 filled</span>
            </div>
            <div className="mt-5 grid grid-cols-[minmax(0,9.5rem)_1fr] sm:grid-cols-[14rem_1fr] lg:grid-cols-[minmax(0,15rem)_1fr] gap-5 items-end">
              <Avatar2D config={av} label="Your 2D character" className={`w-full aspect-square transition-opacity ${made ? '' : 'opacity-60'}`} />
              <div className="min-w-0 pb-1">
                <label className="block">
                  <span className="sr-only">Your name</span>
                  <span className="dv-field relative block">
                    <input value={f.name} onChange={set('name')} disabled={sent} autoComplete="name" placeholder="Your name" aria-invalid={bad.includes('name')}
                      className={`w-full min-w-0 bg-transparent border-0 border-b ${bad.includes('name') ? 'border-red-500' : 'border-[var(--dv-line-strong)]'} rounded-none px-0 pb-1 font-display font-medium text-[clamp(1.7rem,2.8vw,2.5rem)] leading-none tracking-[-0.04em] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/50 focus:outline-none disabled:opacity-100`} />
                    <span className="dv-uline" aria-hidden="true" />
                  </span>
                </label>
                {bad.includes('name') && <span className="mt-1 block text-[12.5px] text-red-500">The wall needs a name.</span>}
                {!sent && (
                  <div className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 ${MONO} text-[11.5px] text-[var(--dv-accent)]`}>
                    <button type="button" onClick={onPhoto} disabled={scan.state === 'loading'} className="underline underline-offset-4 decoration-current/40 hover:decoration-current disabled:opacity-60">
                      {scan.state === 'loading' ? 'Reading…' : 'Make it from my photo'}
                    </button>
                    <button type="button" aria-expanded={building} onClick={() => setBuilding((v) => !v)} className="underline underline-offset-4 decoration-current/40 hover:decoration-current">
                      {building ? 'Done editing' : made ? 'Edit by hand' : 'Build by hand'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <input ref={photoInput} type="file" accept="image/*" onChange={pickPhoto} className="sr-only" tabIndex={-1} aria-hidden="true" />
            {scan.state === 'loading' && <p role="status" className={`mt-3 ${MONO} text-[11.5px] text-[var(--dv-accent)]`}>Reading your face in this browser…</p>}
            {scan.state === 'done' && <p role="status" className={`mt-3 ${MONO} text-[11.5px] text-[var(--dv-accent)]`}>Made from your photo. The photo was not uploaded; adjust anything below.</p>}
            {scan.state === 'error' && <p role="alert" className="mt-3 text-[12.5px] text-red-500">{scan.error}</p>}
            {building && !sent && <Builder av={av} change={changeAv} onPhoto={onPhoto} scan={scan} />}
            {bad.includes('portrait') && <p className="mt-3 text-[12.5px] text-red-500">Build your 2D model to go on the wall.</p>}

            <div className="mt-6 grid gap-y-3">
              {row('email', 'Email *', { type: 'email', autoComplete: 'email', placeholder: 'So I can reply' }, 'Add an email I can reply to.')}
              {row('github', 'GitHub', { placeholder: 'github.com/you', inputMode: 'url' }, 'Use a github.com link.', gh && `@${gh}`, ghExtra)}
              {row('linkedin', 'LinkedIn', { placeholder: 'linkedin.com/in/you', inputMode: 'url' }, 'Use a linkedin.com link.', li && `in/${li}`)}
              {row('instagram', 'Instagram', { placeholder: '@you' }, null, ig && `@${ig}`)}
            </div>

            {histFor.state === 'done' && (
              <div className="mt-5 text-[var(--dv-accent)]">
                <Strip weeks={histFor.weeks} />
                <div className={`mt-2 ${MONO} text-[11px] text-[var(--dv-muted)]`}>{histFor.total.toLocaleString()} GitHub contributions · last 12 months</div>
              </div>
            )}
            {histFor.state === 'error' && <p className="mt-3 text-[12.5px] text-red-500">{histFor.error}</p>}

            <label className="mt-6 block">
              <span className={`${MONO} text-[11px] text-[var(--dv-muted)]`}>What should we build?</span>
              <span className="dv-field relative block">
                <textarea value={f.idea} onChange={set('idea')} disabled={sent} rows={2} placeholder="An idea, a repo you want help with, or just hi" className={`${input('idea')} resize-none`} />
                <span className="dv-uline" aria-hidden="true" />
              </span>
            </label>

            <label className="mt-auto pt-6 flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={wall} onChange={(e) => { setWall(e.target.checked); setBad((b) => b.filter((x) => x !== 'portrait' && x !== 'name')); }} disabled={sent}
                className="mt-0.5 w-4 h-4 shrink-0 accent-[var(--dv-accent)]" />
              <span className="text-[13.5px] leading-snug text-[var(--dv-muted)]">
                <span className="text-[var(--dv-ink)]">Put my card on the wall.</span> Shows your name, links, 2D model and GitHub year once I approve it. Never your email.
              </span>
            </label>
          </div>
        </form>

        {sent && (
          <div role="status" className="dv-cap mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--dv-line-strong)] pt-6">
            <div className="font-display font-medium text-3xl md:text-4xl tracking-[-0.04em] text-[var(--dv-ink)]">Got your links.</div>
            <p className="text-[15.5px] text-[var(--dv-muted)]">I'll look through your work and reply from {EMAIL}.</p>
          </div>
        )}

        {(own || cardErr) && (
          <div className={`mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 ${MONO} text-[12px]`}>
            {own && (
              <>
                <span className="text-[var(--dv-ink)]">{own.status === 'approved' ? 'Your card is on the wall.' : 'Your card is waiting for approval.'}</span>
                <button type="button" onClick={removeOwn} className="text-[var(--dv-muted)] underline underline-offset-4 hover:text-[var(--dv-ink)]">Remove my card</button>
              </>
            )}
            {cardErr && <span role="alert" className="text-red-500">{cardErr}</span>}
          </div>
        )}

        <Wall cards={cards} mine={own?.id} />
      </div>
    </section>
  );
};

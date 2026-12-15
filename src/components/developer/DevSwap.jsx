import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EMAIL_RE, sendMail, EMAIL } from '../client/ClientContact';
import { useSound } from '../../context/SoundContext';
import { ACTIVITY } from '../../data/devActivity';
import { Magnetic } from '../ui/Magnetic';
import { handle, squarePhoto } from './cardLinks';
import { PosterWall, Strip } from './PosterWall';
import { flyAway } from './posterFlight';

/*
 * Swap cards. Mine is filled in; yours is the form, with a photo and your
 * GitHub year if you like. Tick the box and it goes to the brick wall below
 * (PosterWall) as a poster, public only after approval. Sending emails your
 * links as before; the photo is uploaded only when the wall box is ticked.
 * One poster per person: this browser remembers its card, and the server holds
 * back a second card from the same email until its owner picks one (/my-cards).
 * props: links { github, linkedin, instagram }, Kinetic (heading component)
 */

const API = import.meta.env.VITE_API_URL || '';
const MONO = 'font-mono';
const STORE = 'dv-card';
const MY_PHOTO = '/assets/personal/ahmed-square.webp';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());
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

const linkCls = 'underline decoration-current/30 underline-offset-4 hover:decoration-current';

const MyCard = ({ links }) => {
  return (
    <div className="h-full flex flex-col p-6 md:p-8 bg-[var(--dv-ink)] text-[var(--dv-bg)]">
      <div className={`flex justify-between ${MONO} text-[10.5px] opacity-60`}>
        <span>card 01 · mine</span>
        <span>Karachi</span>
      </div>
      <div className="mt-6 grid grid-cols-[6.5rem_1fr] sm:grid-cols-[8rem_1fr] gap-5 items-end">
        <img src={MY_PHOTO} alt="Ahmed Raza" width="480" height="480" loading="lazy" className="w-full aspect-square object-cover" />
        <div className="min-w-0">
          <div className="font-display font-medium text-[clamp(2rem,3vw,2.9rem)] leading-[0.95] tracking-[-0.045em]">Ahmed Raza</div>
          <div className="mt-2 text-[14.5px] opacity-70">Full Stack Engineer at Graymat</div>
        </div>
      </div>
      <dl className={`mt-7 grid grid-cols-[5.5rem_1fr] gap-y-2.5 ${MONO} text-[12.5px]`}>
        <dt className="opacity-75">GitHub</dt><dd><a className={linkCls} href={links.github} target="_blank" rel="noopener noreferrer">@AhmedRaza186</a></dd>
        <dt className="opacity-75">LinkedIn</dt><dd><a className={linkCls} href={links.linkedin} target="_blank" rel="noopener noreferrer">ahmed-raza-mun</a></dd>
        <dt className="opacity-75">Instagram</dt><dd><a className={linkCls} href={links.instagram} target="_blank" rel="noopener noreferrer">@the_ahmed__raza</a></dd>
        <dt className="opacity-75">Email</dt><dd className="truncate"><a className={linkCls} href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
      </dl>
      <div className="mt-auto pt-8">
        <Strip weeks={MY_WEEKS} />
        <div className={`mt-2 ${MONO} text-[11px] opacity-60`}>{ACTIVITY.total} public commits · {ACTIVITY.repos} repos · last 12 months</div>
      </div>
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

const ME = (links) => ({ id: 'ahmed', name: 'Ahmed Raza', photoUrl: MY_PHOTO, github: links.github, linkedin: links.linkedin, instagram: links.instagram, weeks: MY_WEEKS });

export const DevSwap = ({ links, Kinetic }) => {
  const { playSuccess, playError } = useSound();
  const [f, setF] = useState({ name: '', email: '', github: '', linkedin: '', instagram: '', idea: '' });
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle');
  const [hist, setHist] = useState({ state: 'idle' });
  const [wall, setWall] = useState(false);
  const [own, setOwn] = useState(() => { const s = readStore(); return s?.id && s?.token ? { ...s, status: '' } : null; }); // { id, token, status }, status '' until the server answers
  const [sure, setSure] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [link, setLink] = useState({ email: '', state: 'idle' }); // the emailed 'pick one' link
  const [cardErr, setCardErr] = useState('');
  const [cards, setCards] = useState(null);
  const [fetching, setFetching] = useState(true);
  const mine = useRef(null);
  const yours = useRef(null);
  const [photo, setPhoto] = useState({ url: '', error: '' }); // a data URL, square
  const [pending, setPending] = useState(null); // the card just sent, shown on the wall to its owner
  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setPhoto((p) => ({ ...p, error: 'Pick an image under 25 MB.' }));
      return;
    }
    try {
      setPhoto({ url: await squarePhoto(file), error: '' });
    } catch (x) {
      setPhoto((p) => ({ ...p, error: x.message }));
    }
  };
  const pinMine = () => {
    setWall(true);
    const el = yours.current.querySelector('input[autocomplete="name"]');
    yours.current.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
    el?.focus({ preventScroll: true });
  };
  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    setBad((b) => (b.includes(k) ? b.filter((x) => x !== k) : b));
  };

  useEffect(() => {
    let off = false;
    // no-cache: a card removed a moment ago must not come back from the browser cache
    fetch(`${API}/api/cards`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => !off && j?.success && setCards(j.cards))
      .catch(() => {})
      .finally(() => !off && setFetching(false));
    const saved = readStore();
    if (saved?.id && saved?.token) {
      fetch(`${API}/api/cards/${encodeURIComponent(saved.id)}/status`, { headers: { 'X-Card-Token': saved.token } })
        .then((r) => {
          if (r.status === 404) {
            writeStore(null);
            if (!off) setOwn(null);
          }
          return r.ok ? r.json() : null;
        })
        .then((j) => {
          if (off || !j?.success) return;
          setOwn({ ...saved, status: j.status });
          if (j.status !== 'approved' && j.card) setPending(j.card);
        })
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

  const filled = ['name', 'email', 'github', 'linkedin', 'instagram'].filter((k) => f[k].trim()).length + (photo.url ? 1 : 0);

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
      ...(histFor.state === 'done' ? { weeks: histFor.weeks, total: histFor.total } : {}),
    };
    try {
      const r = await fetch(`${API}/api/cards`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, email: f.email.trim(), photo: photo.url || null }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.error || `Server returned ${r.status}`);
      const saved = { id: j.id, token: j.token };
      writeStore(saved);
      setOwn({ ...saved, status: j.status || 'pending' });
      setPending({ ...body, id: j.id, photoUrl: photo.url, status: j.status });
      if (j.status === 'held') setLink({ email: f.email.trim(), state: j.mailed ? 'sent' : 'failed' });
    } catch (err) {
      setCardErr(`Your links arrived, but the card didn't make it to the wall (${err.message}).`);
    }
  };

  const removeOwn = async () => {
    if (!own || removing) return;
    if (!sure) {
      setSure(true);
      return;
    }
    setRemoving(true);
    setCardErr('');
    try {
      const r = await fetch(`${API}/api/cards/${encodeURIComponent(own.id)}`, { method: 'DELETE', headers: { 'X-Card-Token': own.token } });
      if (!r.ok && r.status !== 404) throw new Error();
      writeStore(null);
      await flyAway(own.id);
      setCards((cs) => cs && cs.filter((c) => c.id !== own.id));
      setOwn(null);
      setPending(null);
    } catch {
      setCardErr('Could not remove the card just now. Try again in a minute.');
    } finally {
      setRemoving(false);
      setSure(false);
    }
  };

  const mailLink = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(link.email.trim())) {
      setLink((l) => ({ ...l, state: 'bad' }));
      return;
    }
    setLink((l) => ({ ...l, state: 'sending' }));
    try {
      const r = await fetch(`${API}/api/cards/link`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: link.email.trim() }) });
      setLink((l) => ({ ...l, state: r.ok ? 'again' : 'failed' }));
    } catch {
      setLink((l) => ({ ...l, state: 'failed' }));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const b = [];
    if (!EMAIL_RE.test(f.email.trim())) b.push('email');
    if (!isUrlOn(f.github, 'github\\.com')) b.push('github');
    if (!isUrlOn(f.linkedin, 'linkedin\\.com')) b.push('linkedin');
    if (wall && !f.name.trim()) b.push('name');
    setBad(b);
    if (b.length || status === 'sending') return;
    setStatus('sending');
    setCardErr('');
    const to = { github: fullLink.github(f.github), linkedin: fullLink.linkedin(f.linkedin), instagram: fullLink.instagram(f.instagram) };
    const asked = wall && !own;
    const idea = f.idea.trim();
    // `message` reads well on its own; the other fields feed the designed template
    const message = [
      idea,
      [to.github && `GitHub: ${to.github}`, to.linkedin && `LinkedIn: ${to.linkedin}`, to.instagram && `Instagram: ${to.instagram}`].filter(Boolean).join('\n'),
      asked ? 'They asked for a poster on the wall.' : '',
    ].filter(Boolean).join('\n\n') || 'No links this time, just their email.';
    const ok = await sendMail({
      from_name: f.name.trim() || 'A developer',
      from_email: f.email.trim(),
      project_type: 'Link swap',
      message,
      swap: 'yes',
      idea,
      ...to,
      github_name: to.github && `@${handle.github(f.github)}`,
      linkedin_name: to.linkedin && `in/${handle.linkedin(f.linkedin)}`,
      instagram_name: to.instagram && `@${handle.instagram(f.instagram)}`,
      wall: asked ? 'yes' : '',
    });
    if (ok && wall && !own) await postCard();
    if (ok) { playSuccess(); swap(); } else playError();
    setStatus(ok ? 'sent' : 'error');
  };

  const sent = status === 'sent';
  const locked = sent || !!own; // one poster per person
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
    <section id="swap" data-jarvis-explain="Developers swap cards with Ahmed: his card and theirs, which can carry their photo and GitHub year and be pinned as a poster on a brick wall after approval." className="jarvis-section pt-20 md:pt-28 border-t border-[var(--dv-line)]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <Kinetic text="Swap cards." className="text-[clamp(3rem,7vw,6.5rem)]" />
          <p className="max-w-md text-[15.5px] leading-relaxed text-[var(--dv-muted)]">Here's my card. Fill in yours, add a photo if you want to be on the wall, and send it. I'll go through your work, and if there's something to build together, I'll say so.</p>
        </div>

        <form onSubmit={submit} noValidate className="mt-12 grid lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8 items-stretch">
          <div ref={mine} className="relative z-[1] min-h-[480px] will-change-transform"><MyCard links={links} /></div>

          <div className="flex flex-col items-center justify-center gap-4 lg:order-none order-last">
            <div className="w-full lg:w-auto [&>div]:!w-full lg:[&>div]:!w-auto">
            <Magnetic>
              <button type="submit" data-cursor-magnetic disabled={status === 'sending' || sent}
                className="group relative grid place-items-center w-full lg:w-36 h-14 lg:h-36 lg:rounded-full bg-[#3157ff] text-white text-[15px] font-medium transition-transform active:scale-[0.96] disabled:opacity-70">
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
            <div className="mt-6 grid grid-cols-[6.5rem_1fr] sm:grid-cols-[8rem_1fr] gap-5 items-end">
              <label className={`group relative block aspect-square overflow-hidden ${locked ? (photo.url ? '' : 'opacity-45 pointer-events-none') : 'cursor-pointer'} ${photo.url ? '' : 'border border-dashed border-[var(--dv-line-strong)] hover:border-[var(--dv-accent)]'} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--dv-accent)] transition-colors`}>
                <input type="file" accept="image/*" onChange={pickPhoto} disabled={locked} className="sr-only" aria-label={photo.url ? 'Change your photo' : 'Add your photo'} />
                {photo.url ? (
                  <>
                    <img src={photo.url} alt="You" className="w-full h-full object-cover" />
                    {!locked && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 py-1.5 text-center text-[12.5px] bg-black/65 text-white">Change</span>}
                  </>
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 grid place-content-center justify-items-center gap-1 text-[13px] text-[var(--dv-muted)] group-hover:text-[var(--dv-accent)] transition-colors">
                    <span className="text-[26px] leading-none">+</span>
                    Your photo
                  </span>
                )}
              </label>
              <div className="min-w-0">
              <label className="block">
                <span className="sr-only">Your name</span>
                <span className="dv-field relative block">
                  <input value={f.name} onChange={set('name')} disabled={sent} autoComplete="name" placeholder="Your name" aria-invalid={bad.includes('name')}
                    className={`w-full min-w-0 bg-transparent border-0 border-b ${bad.includes('name') ? 'border-red-500' : 'border-[var(--dv-line-strong)]'} rounded-none px-0 pb-1 font-display font-medium text-[clamp(1.8rem,3vw,2.9rem)] leading-none tracking-[-0.045em] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/50 focus:outline-none disabled:opacity-100`} />
                  <span className="dv-uline" aria-hidden="true" />
                </span>
              </label>
              {bad.includes('name') && <span className="mt-1 block text-[12.5px] text-red-500">The wall needs a name.</span>}
              {!locked && photo.url && <button type="button" onClick={() => setPhoto({ url: '', error: '' })} className={`mt-2 ${MONO} text-[11.5px] text-[var(--dv-muted)] underline underline-offset-4 hover:text-[var(--dv-ink)]`}>Remove photo</button>}
              </div>
            </div>
            {photo.error && <p role="alert" className="mt-2 text-[12.5px] text-red-500">{photo.error}</p>}
            {photo.url && !wall && !locked && <p className="mt-2 text-[12.5px] text-[var(--dv-muted)]">The photo is only used on the wall. Tick the box below to send it.</p>}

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

            {own && !sent ? (
              <p className="mt-auto pt-6 text-[13.5px] leading-snug text-[var(--dv-muted)]"><span className="text-[var(--dv-ink)]">You already have a poster.</span> It's one per person, so remove that one first if you want to make a new one. You can still send me your links.</p>
            ) : (
              <label className="mt-auto pt-6 flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={wall} onChange={(e) => { setWall(e.target.checked); setBad((b) => b.filter((x) => x !== 'name')); }} disabled={sent}
                  className="mt-0.5 w-4 h-4 shrink-0 accent-[var(--dv-accent)]" />
                <span className="text-[13.5px] leading-snug text-[var(--dv-muted)]">
                  <span className="text-[var(--dv-ink)]">Put my card on the wall.</span> Shows your name, photo, links and GitHub year once I approve it. Never your email. One poster per person. <a href="/privacy" target="_blank" className="underline underline-offset-4 hover:text-[var(--dv-ink)]">How I handle it</a>.
                </span>
              </label>
            )}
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
                <span className="text-[var(--dv-ink)]">{{ approved: 'Your card is on the wall.', pending: 'Your card is waiting for approval.', held: 'This email already had a card, so this one is not public.' }[own.status] || 'You have a card here.'}</span>
                <button type="button" onClick={removeOwn} onBlur={() => !removing && setSure(false)} disabled={removing} className={`underline underline-offset-4 hover:text-[var(--dv-ink)] ${sure ? 'text-red-500' : 'text-[var(--dv-muted)]'}`}>{removing ? 'Removing…' : sure ? 'Remove it for good?' : 'Remove my card'}</button>
              </>
            )}
            {cardErr && <span role="alert" className="text-red-500">{cardErr}</span>}
          </div>
        )}

        {own?.status === 'held' && (
          <form onSubmit={mailLink} noValidate className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-[var(--dv-muted)]">
            <p role="status">
              {link.state === 'sent' ? `I emailed a link to ${link.email}. Open it to pick which card goes on the wall.`
                : link.state === 'again' ? 'If that email has cards here, the link is on its way. It works for 24 hours.'
                : link.state === 'failed' ? "The link didn't send. Try again in a minute."
                : 'Only one card can be public. Get a link by email to pick which one.'}
            </p>
            <div className="mt-2 flex items-end gap-4">
              <span className="dv-field relative block flex-1">
                <input type="email" aria-label="The email you used for your cards" autoComplete="email" placeholder="The email you used" value={link.email} onChange={(e) => setLink({ email: e.target.value, state: 'idle' })}
                  className={`w-full bg-transparent border-0 border-b ${link.state === 'bad' ? 'border-red-500' : 'border-[var(--dv-line-strong)]'} rounded-none px-0 py-2 text-[16px] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/70 focus:outline-none`} />
                <span className="dv-uline" aria-hidden="true" />
              </span>
              <button type="submit" disabled={link.state === 'sending'} className="h-11 px-5 bg-[var(--dv-ink)] text-[var(--dv-bg)] text-[14px] font-medium disabled:opacity-60 active:scale-[0.97] transition-transform">{link.state === 'sending' ? 'Sending…' : link.state === 'sent' || link.state === 'again' ? 'Send it again' : 'Email me the link'}</button>
            </div>
          </form>
        )}

      </div>
      <PosterWall cards={cards} loading={fetching} me={ME(links)} pending={pending} ownId={own?.id} onPin={sent || own ? undefined : pinMine} />
    </section>
  );
};

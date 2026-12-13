import { useRef, useState } from 'react';
import gsap from 'gsap';
import { EMAIL_RE, sendMail, EMAIL } from '../client/ClientContact';
import { useSound } from '../../context/SoundContext';
import { ACTIVITY } from '../../data/devActivity';
import { Magnetic } from '../ui/Magnetic';

/*
 * Swap links as two cards. Mine is filled in; yours is the form, and it builds
 * itself as you type (initials, handles read from the links, how complete it
 * is). Sending swaps the two cards over. The email that goes out is the same
 * plain message as before.
 * props: links { github, linkedin, instagram }, Kinetic (heading component)
 */

const MONO = 'font-mono';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());
const handle = {
  github: (v) => v.match(/github\.com\/([^/?#\s]+)/i)?.[1],
  linkedin: (v) => v.match(/linkedin\.com\/in\/([^/?#\s]+)/i)?.[1],
  instagram: (v) => (v.trim().startsWith('@') ? v.trim().slice(1) : v.match(/instagram\.com\/([^/?#\s]+)/i)?.[1]),
};
const initials = (name) => name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const WEEKS = (() => {
  const out = [];
  for (let i = 0; i < ACTIVITY.days.length; i += 7) out.push(ACTIVITY.days.slice(i, i + 7).reduce((a, b) => a + b, 0));
  return out;
})();
const MAXW = Math.max(...WEEKS);

const MyCard = ({ links }) => (
  <div className="h-full flex flex-col p-6 md:p-8 bg-[var(--dv-ink)] text-[var(--dv-bg)]">
    <div className="flex items-start justify-between gap-4">
      <span className="grid place-items-center w-12 h-12 rounded-full border border-current font-display text-[17px]">AR</span>
      <span className={`${MONO} text-[10.5px] opacity-60`}>card 01 · mine</span>
    </div>
    <div className="mt-6 font-display font-medium text-[clamp(1.8rem,3vw,2.6rem)] leading-none tracking-[-0.04em]">Ahmed Raza</div>
    <div className="mt-2 text-[14.5px] opacity-70">Full Stack Engineer at Graymat · Karachi</div>
    <dl className={`mt-7 grid grid-cols-[5.5rem_1fr] gap-y-2.5 ${MONO} text-[12.5px]`}>
      <dt className="opacity-55">GitHub</dt><dd><a className="underline decoration-current/30 underline-offset-4 hover:decoration-current" href={links.github} target="_blank" rel="noopener noreferrer">@AhmedRaza186</a></dd>
      <dt className="opacity-55">LinkedIn</dt><dd><a className="underline decoration-current/30 underline-offset-4 hover:decoration-current" href={links.linkedin} target="_blank" rel="noopener noreferrer">ahmed-raza-mun</a></dd>
      <dt className="opacity-55">Instagram</dt><dd><a className="underline decoration-current/30 underline-offset-4 hover:decoration-current" href={links.instagram} target="_blank" rel="noopener noreferrer">@the_ahmed__raza</a></dd>
      <dt className="opacity-55">Email</dt><dd className="truncate"><a className="underline decoration-current/30 underline-offset-4 hover:decoration-current" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
    </dl>
    <div className="mt-auto pt-8">
      <svg viewBox={`0 0 ${WEEKS.length * 4} 24`} preserveAspectRatio="none" className="w-full h-7" aria-hidden="true">
        {WEEKS.map((n, i) => {
          const h = n ? 3 + (n / MAXW) * 21 : 1;
          return <rect key={i} x={i * 4} y={24 - h} width="3" height={h} fill="currentColor" opacity={n ? 0.85 : 0.25} />;
        })}
      </svg>
      <div className={`mt-2 ${MONO} text-[11px] opacity-60`}>{ACTIVITY.total} public commits · {ACTIVITY.repos} repos · last 12 months</div>
    </div>
  </div>
);

export const DevSwap = ({ links, Kinetic }) => {
  const { playSuccess, playError } = useSound();
  const [f, setF] = useState({ name: '', email: '', github: '', linkedin: '', instagram: '', idea: '' });
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle');
  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    setBad((b) => (b.includes(k) ? b.filter((x) => x !== k) : b));
  };
  const mine = useRef(null);
  const yours = useRef(null);

  const filled = ['name', 'email', 'github', 'linkedin', 'instagram'].filter((k) => f[k].trim()).length;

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

  const submit = async (e) => {
    e.preventDefault();
    const b = [];
    if (!EMAIL_RE.test(f.email.trim())) b.push('email');
    if (!isUrlOn(f.github, 'github\\.com')) b.push('github');
    if (!isUrlOn(f.linkedin, 'linkedin\\.com')) b.push('linkedin');
    setBad(b);
    if (b.length || status === 'sending') return;
    setStatus('sending');
    const message = [
      'Developer link swap from the portfolio.',
      `GitHub: ${f.github.trim() || '-'}`,
      `LinkedIn: ${f.linkedin.trim() || '-'}`,
      `Instagram: ${f.instagram.trim() || '-'}`,
      '',
      f.idea.trim() || '(no idea written, just saying hi)',
    ].join('\n');
    const ok = await sendMail({ from_name: f.name.trim() || 'A developer', from_email: f.email.trim(), project_type: 'developer · link swap', message });
    if (ok) { playSuccess(); swap(); } else playError();
    setStatus(ok ? 'sent' : 'error');
  };

  const sent = status === 'sent';
  const input = (k) => `w-full min-w-0 bg-transparent border-0 border-b ${bad.includes(k) ? 'border-red-500' : 'border-[var(--dv-line-strong)]'} rounded-none px-0 py-2 text-[16px] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/70 focus:outline-none disabled:opacity-100`;
  const row = (k, label, props, err, ok) => (
    <label className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-3">
      <span className={`${MONO} text-[11px] text-[var(--dv-muted)]`}>{label}</span>
      <span className="min-w-0">
        <span className="dv-field relative block">
          <input value={f[k]} onChange={set(k)} disabled={sent} aria-invalid={bad.includes(k)} className={input(k)} {...props} />
          <span className="dv-uline" aria-hidden="true" />
        </span>
        {bad.includes(k) && <span className="mt-1 block text-[12.5px] text-red-500">{err}</span>}
        {!bad.includes(k) && ok && <span className={`mt-1 block ${MONO} text-[11px] text-[var(--dv-accent)]`}>{ok}</span>}
      </span>
    </label>
  );
  const gh = handle.github(f.github);
  const li = handle.linkedin(f.linkedin);
  const ig = handle.instagram(f.instagram);

  return (
    <section id="swap" data-jarvis-explain="Developers swap links with Ahmed: his card on one side, theirs on the other, built as they type." className="jarvis-section py-20 md:py-28 border-t border-[var(--dv-line)]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <Kinetic text="Swap links." className="text-[clamp(3rem,7vw,6.5rem)]" />
          <p className="max-w-sm text-[15.5px] leading-relaxed text-[var(--dv-muted)]">Here's my card. Fill in yours and send it. I'll go through your work, and if there's something to build together, I'll say so.</p>
        </div>

        <form onSubmit={submit} noValidate className="mt-12 grid lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8 items-stretch">
          <div ref={mine} className="relative z-[1] min-h-[480px] will-change-transform"><MyCard links={links} /></div>

          <div className="flex flex-col items-center justify-center gap-4">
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
            <div className="flex items-start justify-between gap-4">
              <span className={`grid place-items-center w-12 h-12 rounded-full border font-display text-[17px] transition-colors ${f.name.trim() ? 'border-[var(--dv-accent)] text-[var(--dv-accent)]' : 'border-dashed border-[var(--dv-line-strong)] text-[var(--dv-muted)]'}`}>{initials(f.name) || '?'}</span>
              <span className={`${MONO} text-[10.5px] text-[var(--dv-muted)] text-right`}>
                card 02 · yours<br />
                <span className="tabular-nums">{filled}/5 filled</span>
              </span>
            </div>
            <label className="mt-6 block">
              <span className="sr-only">Your name</span>
              <span className="dv-field relative block">
                <input value={f.name} onChange={set('name')} disabled={sent} autoComplete="name" placeholder="Your name"
                  className="w-full min-w-0 bg-transparent border-0 border-b border-[var(--dv-line-strong)] rounded-none px-0 pb-1 font-display font-medium text-[clamp(1.8rem,3vw,2.6rem)] leading-none tracking-[-0.04em] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/50 focus:outline-none disabled:opacity-100" />
                <span className="dv-uline" aria-hidden="true" />
              </span>
            </label>
            <div className="mt-6 grid gap-y-3">
              {row('email', 'Email *', { type: 'email', autoComplete: 'email', placeholder: 'So I can reply' }, 'Add an email I can reply to.')}
              {row('github', 'GitHub', { placeholder: 'github.com/you', inputMode: 'url' }, 'Use a github.com link.', gh && `@${gh}`)}
              {row('linkedin', 'LinkedIn', { placeholder: 'linkedin.com/in/you', inputMode: 'url' }, 'Use a linkedin.com link.', li && `in/${li}`)}
              {row('instagram', 'Instagram', { placeholder: '@you' }, null, ig && `@${ig}`)}
            </div>
            <label className="mt-auto pt-6 block">
              <span className={`${MONO} text-[11px] text-[var(--dv-muted)]`}>What should we build?</span>
              <span className="dv-field relative block">
                <textarea value={f.idea} onChange={set('idea')} disabled={sent} rows={2} placeholder="An idea, a repo you want help with, or just hi" className={`${input('idea')} resize-none`} />
                <span className="dv-uline" aria-hidden="true" />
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
      </div>
    </section>
  );
};

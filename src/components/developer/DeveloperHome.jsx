import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DevScene } from './DevScene';
import { Magnetic } from '../ui/Magnetic';
import { TransitionLink } from '../ui/TransitionLink';
import { Footer } from '../layout/Footer';
import { EMAIL_RE, sendMail, EMAIL } from '../client/ClientContact';
import { useSound } from '../../context/SoundContext';
import { projects } from '../../data/projects';
import { siteConfig } from '../../data/site';

gsap.registerPlugin(ScrollTrigger);

const GITHUB = siteConfig.sameAs.find((u) => u.includes('github'));
const LINKEDIN = siteConfig.sameAs.find((u) => u.includes('linkedin'));
const INSTAGRAM = 'https://www.instagram.com/the_ahmed__raza/';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bySlug = (s) => projects.find((p) => p.slug === s);

// One line per build, written from each project's own description.
const BUILDS = [
  { slug: 'tandembridge', line: 'A local orchestrator: one project description in, a working app out, built by a team of AI coding agents that plan, build, review and commit.' },
  { slug: 'auto-qa', line: 'Reads a GitHub repo, writes test cases, generates Playwright scripts, runs them and turns the logs into a report people can read.' },
  { slug: 'graymat', line: 'My day job: a multi-tenant operations platform for COD brands. Per-client job pipelines, ad attribution, couriers, MCP.' },
  { slug: 'chota-boss-os', line: 'An internal OS for a trading company: sales, inventory, finance, roles and an AI assistant on read-only tools.' },
  { slug: 'tradesift', line: 'Trade compliance: cross-checks the facts across trade documents before anyone types them into a system.' },
].map((b) => {
  const p = bySlug(b.slug);
  return { ...b, p, preview: p.uiScreenshots?.[0] || p.thumbnail, tech: (p.technologies || []).slice(0, 4) };
});

const REPOS = projects.filter((p) => p.githubUrl);

const STACK_A = ['Next.js', 'TypeScript', 'React', 'Node.js', 'Express', 'PostgreSQL', 'Drizzle ORM', 'Prisma', 'MongoDB'];
const STACK_B = ['MCP', 'Playwright', 'Vitest', 'GSAP', 'three.js', 'Tailwind CSS', 'Gemini AI', 'Shopify API', 'WhatsApp Cloud API'];

const PROFILE = [
  ['name', '"Ahmed Raza"'],
  ['role', '"Full Stack Engineer"'],
  ['at', '"Graymat (IDM Pakistan)"'],
  ['based', '"Karachi, PK"'],
  ['stack', '["Next.js", "TypeScript", "PostgreSQL", "Node.js"]'],
  ['building', '["job pipelines", "AI dev tools", "MCP"]'],
  ['open_to', '["pairing", "open source", "side projects"]'],
];

/* ---------------- Hero ---------------- */
const Clock = () => {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Karachi' }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t} PKT</span>;
};

const Hero = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    gsap.set(el.querySelectorAll('.dh-char'), { yPercent: 115 });
    gsap.set(el.querySelectorAll('.dh-fade'), { opacity: 0, y: 18 });
    gsap.set(el.querySelector('.dh-scene'), { opacity: 0, scale: 0.92 });
    let done = false;
    const play = () => {
      if (done) return;
      done = true;
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .to(el.querySelectorAll('.dh-char'), { yPercent: 0, duration: 1.4, stagger: 0.035 }, 0.1)
        .to(el.querySelector('.dh-scene'), { opacity: 1, scale: 1, duration: 2 }, 0)
        .to(el.querySelectorAll('.dh-fade'), { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out' }, 0.6);
    };
    // Loaded lazily: if the curtain has already lifted, play right away.
    if (window.__appReady) requestAnimationFrame(play);
    window.addEventListener('app-ready', play);
    const fb = setTimeout(play, 1600);
    return () => { window.removeEventListener('app-ready', play); clearTimeout(fb); };
  }, []);

  const word = (w) => [...w].map((c, i) => <span key={i} className="dh-char inline-block will-change-transform">{c}</span>);

  return (
    <section ref={ref} data-jarvis-explain="Ahmed is a full-stack engineer in Karachi. He builds multi-tenant platforms at Graymat and AI developer tools on the side." className="jarvis-section relative min-h-[calc(100svh-80px)] flex flex-col justify-end lg:justify-center overflow-hidden pt-24 pb-28 md:pb-20 lg:pt-4 lg:pb-36">
      <DevScene className="dh-scene absolute inset-0 lg:left-[30%] pointer-events-none" />
      <div aria-hidden="true" className="lg:hidden absolute inset-0 bg-gradient-to-t from-[var(--color-canvas)] via-[var(--color-canvas)]/75 to-transparent pointer-events-none" />
      <div className="relative max-w-[1400px] w-full mx-auto px-5 md:px-10">
        <div className="dh-fade flex flex-wrap items-center gap-x-6 gap-y-2 mb-8 font-mono text-[11px] md:text-xs tracking-wider text-[var(--color-text-secondary)] uppercase">
          <span className="inline-flex items-center gap-2"><span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" /><span className="relative w-2 h-2 rounded-full bg-emerald-500" /></span>Open to collabs</span>
          <span>Karachi · <Clock /></span>
          <span className="hidden sm:inline">{REPOS.length} public repos</span>
        </div>

        <h1 aria-label="Ahmed Raza, full-stack engineer" className="font-display font-semibold text-[var(--color-text-primary)] leading-[0.82] tracking-[-0.065em] text-[22vw] md:text-[clamp(6rem,12.5vw,12rem)]">
          <span aria-hidden="true" className="block overflow-hidden pb-[0.06em]">{word('Ahmed')}</span>
          <span aria-hidden="true" className="block overflow-hidden pb-[0.06em] text-[var(--color-text-secondary)]">{word('Raza')}<span className="dh-char inline-block text-[var(--color-accent)]">.</span></span>
        </h1>

        <div className="mt-7 md:mt-8 grid md:grid-cols-12 gap-8 items-end">
          <p className="dh-fade md:col-span-6 font-body text-lg md:text-xl leading-relaxed text-[var(--color-text-secondary)] max-w-xl">
            Full-stack engineer. I build multi-tenant platforms at <span className="text-[var(--color-text-primary)]">Graymat</span> and AI developer tools on the side, mostly in TypeScript, Node and Postgres.
          </p>
          <div className="dh-fade md:col-span-6 flex flex-wrap md:justify-end items-center gap-3">
            <Magnetic>
              <a href="#builds" className="group inline-flex items-center gap-3 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-6 pr-2 py-2 font-body text-[15px] font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300">
                See the builds
                <span className="grid place-items-center w-9 h-9 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)] transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
              </a>
            </Magnetic>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] px-5 py-3 font-mono text-[13px] text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)] active:scale-[0.98] transition">
              <GhIcon /> AhmedRaza186 ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

const GhIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
);

/* ---------------- 01 Builds ---------------- */
const Builds = () => {
  const ref = useRef(null);
  const previewRef = useRef(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const pv = previewRef.current;
    if (!pv || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const x = gsap.quickTo(pv, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(pv, 'y', { duration: 0.6, ease: 'power3.out' });
    const move = (e) => { x(e.clientX); y(e.clientY); };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <section ref={ref} id="builds" data-jarvis-explain="Five builds Ahmed is proudest of: TandemBridge, Auto-QA, Graymat, Chota Boss OS and TradeSift." className="jarvis-section relative py-20 md:py-32 border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <SectionHead n="01" label="SELECTED BUILDS" title="Things I'm proud of." aside="Five builds, from AI agent orchestration to a production platform. Hover a row, open the case study or the code." />

        <ol className="mt-12 md:mt-16 border-t border-[var(--color-border-subtle)]" onMouseLeave={() => setActive(-1)}>
          {BUILDS.map((b, i) => (
            <li key={b.slug} onMouseEnter={() => setActive(i)} className="group relative border-b border-[var(--color-border-subtle)]">
              <TransitionLink to={`/work/${b.slug}`} className="grid grid-cols-12 gap-x-4 gap-y-3 py-7 md:py-10 items-baseline">
                <span className="col-span-2 md:col-span-1 font-mono text-xs text-[var(--color-text-secondary)] pt-2">{String(i + 1).padStart(2, '0')}</span>
                <span className="col-span-10 md:col-span-6 font-display font-semibold text-[clamp(2.4rem,6.2vw,6rem)] leading-[0.9] tracking-[-0.05em] text-[var(--color-text-primary)] transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:translate-x-4 group-hover:text-[var(--color-accent)]">
                  {b.p.title}
                </span>
                <span className="col-span-10 col-start-3 md:col-span-5 md:col-start-auto font-body text-[15px] md:text-base leading-relaxed text-[var(--color-text-secondary)]">
                  {b.line}
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {b.tech.map((t) => <span key={t} className="font-mono text-[11px] rounded-full border border-[var(--color-border-subtle)] px-2.5 py-0.5 text-[var(--color-text-primary)]/80">{t}</span>)}
                  </span>
                </span>
              </TransitionLink>
              {/* phone: the picture sits inline */}
              <img src={b.preview} alt="" loading="lazy" className="md:hidden mb-7 ml-[16.66%] w-[83.33%] aspect-[16/10] object-cover object-top rounded-xl border border-[var(--color-border-subtle)] bg-white" />
              {b.p.githubUrl && (
                <a href={b.p.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${b.p.title} on GitHub`} className="absolute right-0 top-7 md:top-10 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
                  <GhIcon size={14} /> code
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* desktop: the picture follows the pointer */}
      <div ref={previewRef} aria-hidden="true" className="hidden md:block pointer-events-none fixed left-0 top-0 z-40 -translate-x-1/2 -translate-y-1/2">
        {BUILDS.map((b, i) => (
          <div key={b.slug} className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-[360px] aspect-[16/10] overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.5)] transition-[opacity,transform,clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active === i ? 'opacity-100 scale-100 [clip-path:inset(0_0_0_0_round_12px)]' : 'opacity-0 scale-90 [clip-path:inset(50%_0_50%_0_round_12px)]'}`}>
            <img src={b.preview} alt="" className="w-full h-full object-cover object-top" />
          </div>
        ))}
      </div>
    </section>
  );
};

const SectionHead = ({ n, label, title, aside, light = false }) => (
  <div className="grid md:grid-cols-12 gap-6 items-end">
    <div className={aside ? 'md:col-span-8' : 'md:col-span-12'}>
      <div className={`font-mono text-xs tracking-widest mb-5 flex items-center gap-3 ${light ? 'text-white/50' : 'text-[var(--color-text-secondary)]'}`}>
        <span className="text-[var(--color-accent)]">{n}</span><span className="w-8 h-px bg-current opacity-40" />{label}
      </div>
      <h2 className={`whitespace-pre-line font-display font-semibold text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.9] tracking-[-0.055em] ${light ? 'text-white' : 'text-[var(--color-text-primary)]'}`}>{title}</h2>
    </div>
    {aside && <p className={`md:col-span-4 font-body text-base md:text-lg leading-relaxed ${light ? 'text-white/60' : 'text-[var(--color-text-secondary)]'}`}>{aside}</p>}
  </div>
);

/* ---------------- 02 Stack: terminal + marquees ---------------- */
const Terminal = () => {
  const ref = useRef(null);
  const [n, setN] = useState(() => (reduced() ? 1e9 : 0)); // characters typed
  const lines = ['$ cat ahmed.json', '{', ...PROFILE.map(([k, v], i) => `  "${k}": ${v}${i < PROFILE.length - 1 ? ',' : ''}`), '}'];
  const full = lines.join('\n');

  useEffect(() => {
    if (reduced()) return undefined;
    let id;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      id = setInterval(() => setN((c) => { if (c >= full.length) { clearInterval(id); return c; } return c + 3; }), 16);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); clearInterval(id); };
  }, [full.length]);

  const shown = full.slice(0, n);
  const colour = (line) => {
    if (line.startsWith('$')) return <span className="text-emerald-400">{line}</span>;
    const m = line.match(/^(\s*)("[^"]+")(:?)(.*)$/);
    if (!m) return <span className="text-white/70">{line}</span>;
    return <>{m[1]}<span className="text-sky-300">{m[2]}</span><span className="text-white/50">{m[3]}</span><span className="text-amber-200">{m[4]}</span></>;
  };

  return (
    <div ref={ref} className="rounded-2xl border border-white/10 bg-[#0d0d10] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.7)] overflow-hidden">
      <div className="flex items-center gap-1.5 px-4 h-10 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" /><span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" /><span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-3 font-mono text-[11px] text-white/40">~/ahmed — zsh</span>
      </div>
      <pre aria-label={full} className="p-5 md:p-7 font-mono text-[12.5px] md:text-sm leading-[1.75] whitespace-pre-wrap break-words min-h-[300px] md:min-h-[330px]">
        {shown.split('\n').map((l, i) => <div key={i}>{colour(l)}</div>)}
        <span className="inline-block w-2 h-4 align-middle bg-emerald-400 animate-pulse" />
      </pre>
    </div>
  );
};

const MarqueeRow = ({ items, reverse = false }) => (
  <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
    {[0, 1].map((k) => (
      <div key={k} aria-hidden={k === 1} className={`flex shrink-0 items-center gap-3 pr-3 ${reverse ? 'animate-[dh-marquee_38s_linear_infinite_reverse]' : 'animate-[dh-marquee_32s_linear_infinite]'} motion-reduce:animate-none`}>
        {items.map((t) => (
          <span key={t} className="whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-5 py-2.5 font-display text-lg md:text-2xl tracking-tight text-white/85">{t}</span>
        ))}
      </div>
    ))}
  </div>
);

const Stack = () => (
  <section id="stack" data-jarvis-explain="Ahmed's everyday stack: Next.js, TypeScript, Node.js and PostgreSQL, plus MCP, Playwright and the tools around them." className="jarvis-section relative overflow-hidden py-20 md:py-32 bg-[#0b0b0d] text-white">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
      <div className="lg:col-span-5">
        <SectionHead n="02" label="THE STACK" title="What I reach for." light />
        <p className="mt-6 font-body text-lg leading-relaxed text-white/60 max-w-md">Typed end to end. Postgres underneath, Node in the middle, React or Next on top, and Playwright or Vitest keeping it honest.</p>
      </div>
      <div className="lg:col-span-7"><Terminal /></div>
    </div>
    <div className="mt-16 md:mt-24 space-y-3">
      <MarqueeRow items={STACK_A} />
      <MarqueeRow items={STACK_B} reverse />
    </div>
  </section>
);

/* ---------------- Scroll band (the page's moment) ---------------- */
const Band = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.dh-band-a', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
      gsap.fromTo('.dh-band-b', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    }, ref);
    return () => ctx.revert();
  }, []);
  const words = ['Plan', 'Build', 'Test', 'Review', 'Ship'];
  const row = (cls, outline) => (
    <div className={`${cls} flex whitespace-nowrap gap-[0.35em] font-display font-semibold text-[clamp(4rem,13vw,12rem)] leading-[0.95] tracking-[-0.06em] will-change-transform`}>
      {[...words, ...words].map((w, i) => (
        <span key={i} className={outline && i % 2 === 0 ? 'text-transparent [-webkit-text-stroke:1.5px_var(--color-text-primary)]' : i % 5 === 4 ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'}>
          {w}<span className="text-[var(--color-text-secondary)]">{i % 5 === 4 ? '.' : ' →'}</span>
        </span>
      ))}
    </div>
  );
  return (
    <section ref={ref} aria-label="Plan, build, test, review, ship" className="relative overflow-hidden py-16 md:py-24 border-y border-[var(--color-border-subtle)]">
      {row('dh-band-a', false)}
      {row('dh-band-b', true)}
    </section>
  );
};

/* ---------------- 03 Open source ---------------- */
const Repos = () => (
  <section id="repos" data-jarvis-explain={`All ${REPOS.length} of Ahmed's public repositories that appear on this site, each linking to its code on GitHub.`} className="jarvis-section py-20 md:py-32">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10">
      <SectionHead n="03" label="OPEN SOURCE" title="Read the code." aside={`${REPOS.length} public repos from this site. Fork anything, open an issue, or send a PR.`} />
      <ul className="mt-12 md:mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] rounded-2xl overflow-hidden">
        {REPOS.map((p) => (
          <li key={p.slug} className="bg-[var(--color-canvas)]">
            <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col justify-between gap-6 p-5 md:p-6 hover:bg-[var(--color-elevated)] transition-colors duration-300">
              <span className="flex items-start justify-between gap-3">
                <span className="font-mono text-[13px] text-[var(--color-text-secondary)] truncate">
                  AhmedRaza186/<span className="text-[var(--color-text-primary)]">{p.githubUrl.split('/').pop()}</span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-[var(--color-text-secondary)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]">↗</span>
              </span>
              <span>
                <span className="block font-display text-xl md:text-2xl tracking-tight text-[var(--color-text-primary)] mb-2">{p.title}</span>
                <span className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--color-text-secondary)]">
                  {(p.technologies || []).slice(0, 3).map((t) => <span key={t} className="inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]/70" />{t}</span>)}
                  {p.year && <span>{p.year}</span>}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ---------------- 04 Collaborate + link swap ---------------- */
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());

const LinkSwap = () => {
  const { playSuccess, playError } = useSound();
  const [f, setF] = useState({ name: '', email: '', github: '', linkedin: '', instagram: '', idea: '' });
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const b = [];
    if (!EMAIL_RE.test(f.email.trim())) b.push('email');
    if (!isUrlOn(f.github, 'github\\.com')) b.push('github');
    if (!isUrlOn(f.linkedin, 'linkedin\\.com')) b.push('linkedin');
    setBad(b);
    if (b.length || status === 'sending') return;
    setStatus('sending');
    const lines = [
      'Developer link swap from the portfolio.',
      `GitHub: ${f.github.trim() || '-'}`,
      `LinkedIn: ${f.linkedin.trim() || '-'}`,
      `Instagram: ${f.instagram.trim() || '-'}`,
      '',
      f.idea.trim() || '(no idea written, just saying hi)',
    ];
    const ok = await sendMail({ from_name: f.name.trim() || 'A developer', from_email: f.email.trim(), project_type: 'developer · link swap', message: lines.join('\n') });
    if (ok) playSuccess(); else playError();
    setStatus(ok ? 'sent' : 'error');
  };

  const field = (k) => `w-full bg-transparent border-0 border-b ${bad.includes(k) ? 'border-red-500' : 'border-white/20'} px-0 py-3 font-body text-[16px] text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-accent)] transition-colors`;
  const label = 'block font-mono text-[11px] tracking-widest text-white/45 uppercase';

  if (status === 'sent') {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:p-10 min-h-[420px] flex flex-col justify-center">
        <div className="font-mono text-xs tracking-widest text-emerald-400 mb-4">200 OK</div>
        <div className="font-display text-4xl md:text-5xl tracking-tight mb-4">Got your links.</div>
        <p className="font-body text-lg text-white/60 max-w-sm">I'll look through your work and reply from {EMAIL}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-10">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="font-display text-2xl md:text-3xl tracking-tight">Swap links</div>
        <div className="font-mono text-[11px] text-white/40">POST /hello</div>
      </div>
      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
        <label className="block"><span className={label}>Name</span><input value={f.name} onChange={set('name')} autoComplete="name" className={field('name')} placeholder="Your name" /></label>
        <label className="block"><span className={label}>Email *</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" className={field('email')} placeholder="So I can reply" aria-invalid={bad.includes('email')} />{bad.includes('email') && <span className="mt-1 block text-[13px] text-red-400">Add an email I can reply to.</span>}</label>
        <label className="block"><span className={label}>GitHub</span><input value={f.github} onChange={set('github')} className={field('github')} placeholder="github.com/you" aria-invalid={bad.includes('github')} />{bad.includes('github') && <span className="mt-1 block text-[13px] text-red-400">Use a github.com link.</span>}</label>
        <label className="block"><span className={label}>LinkedIn</span><input value={f.linkedin} onChange={set('linkedin')} className={field('linkedin')} placeholder="linkedin.com/in/you" aria-invalid={bad.includes('linkedin')} />{bad.includes('linkedin') && <span className="mt-1 block text-[13px] text-red-400">Use a linkedin.com link.</span>}</label>
        <label className="block sm:col-span-2"><span className={label}>Instagram</span><input value={f.instagram} onChange={set('instagram')} className={field('instagram')} placeholder="@you" /></label>
        <label className="block sm:col-span-2"><span className={label}>What should we build?</span><textarea value={f.idea} onChange={set('idea')} rows={3} className={`${field('idea')} resize-none`} placeholder="An idea, a repo you want help with, or just hi" /></label>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === 'sending'} className="group inline-flex items-center gap-3 rounded-full bg-white text-black pl-6 pr-2 py-2 font-body text-[15px] font-medium hover:bg-[var(--color-accent)] hover:text-white active:scale-[0.98] transition disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Send my links'}
          <span className="grid place-items-center w-9 h-9 rounded-full bg-black text-white transition-transform duration-300 group-hover:translate-x-0.5">→</span>
        </button>
        {status === 'error' && <span role="alert" className="font-body text-sm text-red-400">That didn't send. Email me at {EMAIL} instead.</span>}
      </div>
    </form>
  );
};

const SOCIALS = [
  { label: 'GitHub', handle: '@AhmedRaza186', href: GITHUB },
  { label: 'LinkedIn', handle: 'in/ahmed-raza-mun', href: LINKEDIN },
  { label: 'Instagram', handle: '@the_ahmed__raza', href: INSTAGRAM },
  { label: 'Email', handle: EMAIL, href: `mailto:${EMAIL}` },
];

const Collaborate = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.dh-soc', { yPercent: 100 }, { yPercent: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.dh-socs', start: 'top 85%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="contact" data-jarvis-explain="Developers can follow Ahmed on GitHub, LinkedIn and Instagram, or send their own links and an idea through the form." className="jarvis-section py-20 md:py-32 bg-[#0b0b0d] text-white">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-6">
          <SectionHead n="04" label="COLLABORATE" title={'Build something\nwith me.'} light />
          <p className="mt-6 font-body text-lg leading-relaxed text-white/60 max-w-md">Pair on a side project, review each other's code, or just follow along. Drop your links and I'll check out your work.</p>
          <ul className="dh-socs mt-10 border-t border-white/10">
            {SOCIALS.map((s) => (
              <li key={s.label} className="overflow-hidden border-b border-white/10">
                <a href={s.href} target={s.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="dh-soc group flex items-baseline justify-between gap-4 py-5">
                  <span className="font-display text-3xl md:text-5xl tracking-[-0.04em] transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 group-hover:text-[var(--color-accent)]">{s.label}</span>
                  <span className="font-mono text-xs md:text-sm text-white/45 group-hover:text-white transition-colors truncate">{s.handle} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-6 lg:sticky lg:top-28"><LinkSwap /></div>
      </div>
    </section>
  );
};

export const DeveloperHome = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <>
      <Hero />
      <Builds />
      <Stack />
      <Band />
      <Repos />
      <Collaborate />
      <Footer />
    </>
  );
};

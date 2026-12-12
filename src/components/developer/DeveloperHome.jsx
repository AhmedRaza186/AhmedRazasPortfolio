import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DevOrb } from './DevOrb';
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

/* ---------------- Grounds ---------------- */
// Theme-aware grounds: a night-blue (dawn-blue in light) hero, a void, and a mist.
const G_NIGHT = 'bg-[radial-gradient(ellipse_at_50%_38%,#dfe7f6_0%,#b4c3de_45%,#8c9fc4_100%)] dark:bg-[radial-gradient(ellipse_at_50%_38%,#41578a_0%,#22335a_45%,#0c1324_100%)]';
const G_VOID = 'bg-[#f3f1ec] dark:bg-[#050608]';
const G_MIST = 'bg-[radial-gradient(ellipse_at_50%_45%,#f1f4f9_0%,#c6cfdc_100%)] dark:bg-[radial-gradient(ellipse_at_50%_45%,#2b3443_0%,#11151d_100%)]';
const INK = 'text-[#121a2b] dark:text-white';
const INK_SOFT = 'text-[#121a2b]/60 dark:text-white/55';

const Grain = () => <div aria-hidden="true" className="dh-grain pointer-events-none absolute inset-0" />;

/** "( Label )" link: the brackets open on hover. */
const Bracket = ({ href, to, children, className = '', ...rest }) => {
  const inner = (
    <>
      <span aria-hidden="true" className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1.5">(</span>
      <span className="px-2">{children}</span>
      <span aria-hidden="true" className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">)</span>
    </>
  );
  const cls = `group inline-flex items-center font-body text-[15px] md:text-base active:scale-[0.97] transition-transform ${className}`;
  if (to) return <TransitionLink to={to} className={cls} {...rest}>{inner}</TransitionLink>;
  return <a href={href} className={cls} {...rest}>{inner}</a>;
};

/* ---------------- Hero ---------------- */
const Clock = () => {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t} PKT</span>;
};

const HEADLINE = ['I build the systems', 'that keep products running.'];

const Hero = () => {
  const ref = useRef(null);
  const progress = useRef(0);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const el = ref.current;
    const words = el.querySelectorAll('.dh-w');
    gsap.set(words, { opacity: 0, filter: 'blur(14px)', y: 12 });
    gsap.set(el.querySelectorAll('.dh-fade'), { opacity: 0 });
    gsap.set(el.querySelector('.dh-orb'), { opacity: 0, scale: 0.85 });
    let done = false;
    const play = () => {
      if (done) return;
      done = true;
      gsap.timeline()
        .to(el.querySelector('.dh-orb'), { opacity: 1, scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
        .to(words, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.3, stagger: 0.06, ease: 'power3.out' }, 0.5)
        .to(el.querySelectorAll('.dh-fade'), { opacity: 1, duration: 1, stagger: 0.1 }, 1.1);
    };
    if (window.__appReady) requestAnimationFrame(play);
    window.addEventListener('app-ready', play);
    const fb = setTimeout(play, 1600);

    // Scroll: the hero holds, the orb swells and dims, the words blur away, the void rises.
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: el, start: 'top top', end: '+=100%', scrub: 0.6, pin: true,
          onUpdate: (self) => { progress.current = self.progress; },
        },
      })
        .to(el.querySelector('.dh-copy'), { opacity: 0, filter: 'blur(16px)', y: -40, ease: 'none' }, 0)
        .fromTo(el.querySelector('.dh-veil'), { opacity: 0 }, { opacity: 1, ease: 'none' }, 0.25);
    }, el);
    return () => { window.removeEventListener('app-ready', play); clearTimeout(fb); ctx.revert(); };
  }, []);

  return (
    <section ref={ref} data-jarvis-explain="Ahmed is a full-stack engineer in Karachi. He builds multi-tenant platforms at Graymat and AI developer tools on the side." className={`jarvis-section relative -mt-24 md:-mt-32 h-[100svh] overflow-hidden ${G_NIGHT}`}>
      <DevOrb progress={progress} className="dh-orb absolute inset-0 pointer-events-none" />
      <Grain />
      <div className="dh-copy absolute inset-x-0 bottom-[13%] md:bottom-[8%] px-14 md:px-5 text-center">
        <div className={`dh-fade mb-6 font-mono text-[11px] md:text-xs tracking-[0.18em] uppercase ${INK_SOFT}`}>
          Ahmed Raza · Full-stack engineer · Karachi <Clock />
        </div>
        <h1 aria-label={HEADLINE.join(' ')} className={`font-normal text-[clamp(1.85rem,4.3vw,4.1rem)] leading-[1.04] tracking-[-0.035em] ${INK}`}>
          {HEADLINE.map((line) => (
            <span key={line} aria-hidden="true" className="block">
              {line.split(' ').map((w, i) => <span key={i} className="dh-w inline-block will-change-[filter,opacity]">{w}&nbsp;</span>)}
            </span>
          ))}
        </h1>
        <div className={`dh-fade mt-8 flex justify-center gap-6 ${INK}`}>
          <Bracket href="#builds">See the builds</Bracket>
          <Bracket href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</Bracket>
        </div>
      </div>
      <div aria-hidden="true" className={`dh-veil pointer-events-none absolute inset-0 opacity-0 ${G_VOID}`} />
    </section>
  );
};

/* ---------------- Statement ---------------- */
const STATEMENT = "Full-stack engineer at Graymat, building a multi-tenant platform for cash-on-delivery brands. On the side I build AI developer tools, and the code is open.";

const Statement = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.dh-sw', { opacity: 0.12, filter: 'blur(6px)' }, {
        opacity: 1, filter: 'blur(0px)', stagger: 0.05, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=120%', scrub: 0.5, pin: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} aria-label="About" className={`relative h-[100svh] flex items-center justify-center overflow-hidden px-5 ${G_VOID}`}>
      <p className={`max-w-[1100px] text-center font-normal text-[clamp(1.7rem,3.6vw,3.4rem)] leading-[1.18] tracking-[-0.03em] ${INK}`}>
        {STATEMENT.split(' ').map((w, i) => <span key={i} className="dh-sw inline-block">{w}&nbsp;</span>)}
      </p>
    </section>
  );
};

/* ---------------- 01 Builds: pinned, one in focus at a time ---------------- */
const ALL_NAMES = projects.map((p) => p.title);

const Builds = () => {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('.dh-build');
      gsap.set(items, { opacity: 0, filter: 'blur(24px)', scale: 1.04 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.dh-stage', start: 'top top', end: `+=${items.length * 90 + 40}%`, scrub: 0.6, pin: true,
          onUpdate: (self) => setActive(Math.min(items.length - 1, Math.floor(self.progress * items.length * 0.999))),
        },
      });
      tl.fromTo('.dh-intro', { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(18px)', duration: 0.6 });
      items.forEach((it, i) => {
        tl.to(it, { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.6, ease: 'power2.out' });
        tl.to({}, { duration: 0.6 });
        if (i < items.length - 1) tl.to(it, { opacity: 0, filter: 'blur(24px)', scale: 0.96, duration: 0.6, ease: 'power2.in' });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const still = typeof window !== 'undefined' && reduced();

  return (
    <section ref={ref} id="builds" data-jarvis-explain="Five builds Ahmed is proudest of: TandemBridge, Auto-QA, Graymat, Chota Boss OS and TradeSift." className={`jarvis-section relative ${G_MIST}`}>
      <div className="dh-stage relative h-[100svh] overflow-hidden">
        <Grain />
        {!still && (
          <div className="dh-intro absolute inset-0 flex items-center justify-center px-5">
            <h2 className={`max-w-[900px] text-center font-normal text-[clamp(2rem,4.2vw,4rem)] leading-[1.1] tracking-[-0.035em] ${INK}`}>Some of the things I've built along the way.</h2>
          </div>
        )}
        <div className={still ? 'relative max-w-[1400px] mx-auto px-5 py-24 space-y-24' : 'absolute inset-0'}>
          {BUILDS.map((b, i) => (
            <article key={b.slug} aria-hidden={!still && active !== i} className={`dh-build ${still ? '' : 'absolute inset-0'} flex flex-col items-center justify-center px-5 text-center ${!still && active !== i ? 'pointer-events-none' : ''}`}>
              <div className={`mb-6 font-mono text-[11px] md:text-xs tracking-[0.18em] uppercase ${INK_SOFT}`}>
                {String(i + 1).padStart(2, '0')} / {String(BUILDS.length).padStart(2, '0')} · {b.p.category} · {b.p.year}
              </div>
              <h3 className={`font-medium text-[clamp(3.4rem,11vw,10.5rem)] leading-[0.9] tracking-[-0.055em] ${INK}`}>{b.p.title}</h3>
              <p className={`mt-6 max-w-[640px] font-body text-base md:text-xl leading-relaxed ${INK_SOFT}`}>{b.line}</p>
              {b.tech.length > 0 && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {b.tech.map((t) => <span key={t} className={`font-mono text-[11px] rounded-full border border-current/20 px-3 py-1 ${INK_SOFT}`}>{t}</span>)}
                </div>
              )}
              <div className={`mt-9 flex flex-wrap justify-center gap-6 ${INK}`}>
                <Bracket to={`/work/${b.slug}`} tabIndex={!still && active !== i ? -1 : undefined}>Case study</Bracket>
                {b.p.githubUrl && <Bracket href={b.p.githubUrl} target="_blank" rel="noopener noreferrer" tabIndex={!still && active !== i ? -1 : undefined}>Code</Bracket>}
                {b.p.liveUrl && <Bracket href={b.p.liveUrl} target="_blank" rel="noopener noreferrer" tabIndex={!still && active !== i ? -1 : undefined}>Live</Bracket>}
              </div>
            </article>
          ))}
        </div>
        {!still && (
          <div aria-hidden="true" className="absolute right-5 md:right-10 top-1/2 -translate-y-1/2 flex flex-col gap-2.5">
            {BUILDS.map((b, i) => <span key={b.slug} className={`w-1.5 rounded-full transition-all duration-500 ${active === i ? 'h-6 bg-[var(--color-accent)]' : 'h-1.5 bg-current/25'} ${INK}`} />)}
          </div>
        )}
        <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 border-t border-current/15 py-5 md:py-6 overflow-hidden ${INK_SOFT}`}>
          <div className="flex w-max animate-[dh-marquee_60s_linear_infinite] motion-reduce:animate-none">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 gap-14 pr-14 text-lg md:text-2xl tracking-tight whitespace-nowrap">
                {ALL_NAMES.map((n) => <span key={n}>{n}</span>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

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
          <span key={t} className="whitespace-nowrap rounded-full border border-[#121a2b]/15 dark:border-white/12 px-5 py-2.5 text-lg md:text-2xl tracking-tight text-[#121a2b]/80 dark:text-white/85">{t}</span>
        ))}
      </div>
    ))}
  </div>
);

const Stack = () => (
  <section id="stack" data-jarvis-explain="Ahmed's everyday stack: Next.js, TypeScript, Node.js and PostgreSQL, plus MCP, Playwright and the tools around them." className={`jarvis-section relative overflow-hidden py-24 md:py-36 ${G_VOID}`}>
    <div className="max-w-[900px] mx-auto px-5 text-center">
      <div className={`mb-6 font-mono text-[11px] md:text-xs tracking-[0.18em] uppercase ${INK_SOFT}`}>The stack</div>
      <h2 className={`font-normal text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.06] tracking-[-0.035em] ${INK}`}>Typed end to end. Postgres underneath, Node in the middle, React on top.</h2>
    </div>
    <div className="max-w-[860px] mx-auto px-5 mt-14 md:mt-20 text-left"><Terminal /></div>
    <div className="mt-16 md:mt-24 space-y-3">
      <MarqueeRow items={STACK_A} />
      <MarqueeRow items={STACK_B} reverse />
    </div>
  </section>
);

/* ---------------- 03 Open source ---------------- */
const Repos = () => (
  <section id="repos" data-jarvis-explain={`All ${REPOS.length} of Ahmed's public repositories that appear on this site, each linking to its code on GitHub.`} className={`jarvis-section relative overflow-hidden py-24 md:py-36 ${G_MIST}`}>
    <Grain />
    <div className="relative max-w-[1400px] mx-auto px-5 md:px-10">
      <div className="max-w-[900px] mx-auto text-center">
        <div className={`mb-6 font-mono text-[11px] md:text-xs tracking-[0.18em] uppercase ${INK_SOFT}`}>Open source · {REPOS.length} repos</div>
        <h2 className={`font-normal text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.06] tracking-[-0.035em] ${INK}`}>Read the code. Fork it, open an issue, send a PR.</h2>
      </div>
      <ul className="mt-14 md:mt-20 grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#121a2b]/15 dark:border-white/12">
        {REPOS.map((p) => (
          <li key={p.slug} className="border-r border-b border-[#121a2b]/15 dark:border-white/12">
            <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className={`group flex h-full flex-col justify-between gap-8 p-6 md:p-7 transition-colors duration-500 hover:bg-white/40 dark:hover:bg-white/[0.04] ${INK}`}>
              <span className="flex items-start justify-between gap-3">
                <span className="text-xl md:text-2xl tracking-[-0.02em]">{p.title}</span>
                <span aria-hidden="true" className="shrink-0 opacity-50 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100">↗</span>
              </span>
              <span className={`flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] ${INK_SOFT}`}>
                <span>{p.githubUrl.split('/').pop()}</span>
                {(p.technologies || []).slice(0, 2).map((t) => <span key={t}>· {t}</span>)}
                {p.year && <span>· {p.year}</span>}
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
      gsap.fromTo('.dh-cw', { opacity: 0.12, filter: 'blur(6px)' }, {
        opacity: 1, filter: 'blur(0px)', stagger: 0.06, ease: 'none',
        scrollTrigger: { trigger: '.dh-close', start: 'top 80%', end: 'top 30%', scrub: 0.5 },
      });
      gsap.fromTo('.dh-soc', { yPercent: 100 }, { yPercent: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.dh-socs', start: 'top 85%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  const CLOSE_LINE = "There's only one way to find out what we could build together.";
  return (
    <section ref={ref} id="contact" data-jarvis-explain="Developers can follow Ahmed on GitHub, LinkedIn and Instagram, or send their own links and an idea through the form." className="jarvis-section dark relative overflow-hidden py-24 md:py-36 text-white bg-[radial-gradient(ellipse_at_50%_0%,#41578a_0%,#1d2b4d_40%,#070b16_100%)]">
      <Grain />
      <div className="relative max-w-[1400px] mx-auto px-5 md:px-10">
        <h2 className="dh-close max-w-[1000px] mx-auto text-center font-normal text-[clamp(2.2rem,5vw,4.75rem)] leading-[1.06] tracking-[-0.035em]">
          {CLOSE_LINE.split(' ').map((w, i) => <span key={i} className="dh-cw inline-block">{w}&nbsp;</span>)}
        </h2>
        <div className="mt-20 md:mt-28 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="mb-4 font-mono text-[11px] tracking-[0.18em] uppercase text-white/50">Find me</div>
            <ul className="dh-socs border-t border-white/15">
              {SOCIALS.map((s) => (
                <li key={s.label} className="overflow-hidden border-b border-white/15">
                  <a href={s.href} target={s.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="dh-soc group flex items-baseline justify-between gap-4 py-5">
                    <span className="text-3xl md:text-4xl tracking-[-0.03em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2">{s.label}</span>
                    <span className="font-mono text-xs text-white/50 group-hover:text-white transition-colors truncate">{s.handle} ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7"><LinkSwap /></div>
        </div>
      </div>
    </section>
  );
};

export const DeveloperHome = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    // The page's typeface, loaded only here.
    if (!document.getElementById('dh-font')) {
      const l = document.createElement('link');
      l.id = 'dh-font';
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap';
      document.head.appendChild(l);
    }
  }, []);
  return (
    <>
      <div className="dh-font">
        <Hero />
        <Statement />
        <Builds />
        <Stack />
        <Repos />
        <Collaborate />
      </div>
      <Footer />
    </>
  );
};

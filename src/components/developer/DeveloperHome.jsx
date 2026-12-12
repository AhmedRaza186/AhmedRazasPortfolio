import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createGitWorld, shortHash } from './gitWorld';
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
const MONO = 'font-mono';

const REPOS = projects.filter((p) => p.githubUrl);
const FIRST = projects.filter((p) => p.year === 2025);

/* ---------------- The commit history ---------------- */
const project = (slug, extra) => {
  const p = bySlug(slug);
  return {
    key: slug,
    title: p.title,
    preview: p.uiScreenshots?.[0] || p.thumbnail,
    diff: (p.caseStudy?.features || []).slice(0, 4).map((f) => f.name),
    tech: (p.technologies || []).slice(0, 5),
    links: [
      { label: 'case study', to: `/work/${slug}` },
      p.githubUrl && { label: 'code', href: p.githubUrl },
      p.liveUrl && { label: 'live', href: p.liveUrl },
    ].filter(Boolean),
    ...extra,
  };
};

const STOPS = [
  {
    key: 'init', x: 500, lane: 'main', short: 'init', when: '2025', title: 'First commits',
    msg: `chore: init, ${FIRST.length} small apps in HTML, CSS and JavaScript`,
    diff: FIRST.slice(0, 5).map((p) => p.title), tech: ['HTML', 'CSS', 'JavaScript', 'APIs'],
    links: [{ label: 'see the repos', href: '#repos' }],
  },
  {
    key: 'saylani', x: 1350, lane: 'main', short: 'Saylani', when: 'May 2026', title: 'Saylani bootcamp',
    msg: 'feat: three months of full-stack apps at Zaitoon Ashraf IT Park',
    diff: ['React, Node.js, Express, MongoDB, TypeScript', 'Built with developers, designers and AI folks', 'Web & App Development internship certificate'],
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript'],
    links: [{ label: 'experience', to: '/experience' }],
  },
  project('tandembridge', { x: 2400, lane: 'branch', short: 'TandemBridge', when: '2026', msg: 'feat: AI coding agents that plan, build, review and commit' }),
  project('chota-boss-os', { x: 3100, lane: 'main', short: 'Chota Boss OS', when: '2026', msg: 'feat: an internal OS for a trading company, 393 tests' }),
  project('auto-qa', { x: 3800, lane: 'branch', short: 'Auto-QA', when: '2026', msg: 'feat: repo in, Playwright tests and a readable report out' }),
  project('tradesift', { x: 4500, lane: 'main', short: 'TradeSift', when: '2026', msg: 'feat: cross-check trade documents before data entry' }),
  project('graymat', { x: 5600, lane: 'main', short: 'Graymat', when: 'Aug 2026 → now', head: true, msg: 'feat: per-client job pipelines on a live multi-tenant platform' }),
].map((s) => ({ ...s, hash: shortHash(s.key), branch: s.lane === 'branch' ? 'feat/ai-tools' : 'main' }));

const START_X = 120;
const FORK_X = 1900;
const MERGE_X = 5000;
const END_X = 5600;

// Scroll -> world x, with a pause at every commit
const SEGMENTS = (() => {
  const segs = [];
  let from = START_X;
  STOPS.forEach((s, i) => {
    segs.push({ type: 'walk', from, to: s.x, w: (s.x - from) / 900 });
    segs.push({ type: 'dwell', at: s.x, i, w: 0.9 });
    from = s.x;
  });
  const total = segs.reduce((a, s) => a + s.w, 0);
  let acc = 0;
  return segs.map((s) => { const o = { ...s, a: acc / total, b: (acc + s.w) / total }; acc += s.w; return o; });
})();

const worldAt = (p) => {
  if (p <= 0) return { x: START_X, dwell: -1 };
  const s = SEGMENTS.find((seg) => p <= seg.b) || SEGMENTS[SEGMENTS.length - 1];
  const k = Math.min(1, Math.max(0, (p - s.a) / (s.b - s.a)));
  if (s.type === 'dwell') return { x: s.at, dwell: s.i };
  const e = k * k * (3 - 2 * k);
  return { x: s.from + (s.to - s.from) * e, dwell: -1 };
};

/* ---------------- Editor card ---------------- */
const Card = ({ s, i }) => (
  <div className="dh-card pointer-events-auto rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)]/90 backdrop-blur-xl shadow-[0_40px_100px_-40px_rgba(0,0,0,0.6)] overflow-hidden">
    <div className="flex items-center gap-2 px-4 h-10 border-b border-[var(--color-border-subtle)] bg-[var(--color-canvas)]/60">
      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" /><span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" /><span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
      <span className={`ml-2 truncate ${MONO} text-[11px] text-[var(--color-text-secondary)]`}>{s.key}.md</span>
      <span className={`ml-auto shrink-0 ${MONO} text-[10px] rounded-full px-2 py-0.5 ${s.lane === 'branch' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--color-accent)]/15 text-[var(--color-accent)]'}`}>{s.branch}</span>
    </div>
    <div className="p-4 md:p-6">
      <div className={`${MONO} text-[11px] md:text-xs text-[var(--color-text-secondary)] mb-2 truncate`}>
        <span className="text-amber-600 dark:text-amber-300">{s.hash}</span> {s.msg}
      </div>
      <div className="flex items-start gap-5">
        <div className="min-w-0 flex-1">
          <h3 className="font-display font-semibold text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[0.95] tracking-[-0.045em] text-[var(--color-text-primary)]">{s.title}</h3>
          <ul className={`mt-4 space-y-1 ${MONO} text-[12px] md:text-[13px]`}>
            {s.diff.map((d, k) => (
              <li key={d} className="dh-diff flex gap-2 text-emerald-700 dark:text-emerald-300" style={{ animationDelay: `${0.25 + k * 0.08}s` }}>
                <span className="select-none opacity-60">+</span><span className="truncate">{d}</span>
              </li>
            ))}
          </ul>
        </div>
        {s.preview && (
          <img src={s.preview} alt="" className="hidden md:block w-44 lg:w-52 aspect-[4/3] shrink-0 rounded-lg object-cover object-top border border-[var(--color-border-subtle)] bg-white" />
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {s.tech.map((t) => <span key={t} className={`${MONO} text-[10.5px] rounded-md border border-[var(--color-border-subtle)] px-2 py-0.5 text-[var(--color-text-secondary)]`}>{t}</span>)}
      </div>
      <div className={`mt-5 flex flex-wrap items-center gap-2 ${MONO} text-[12px]`}>
        {s.links.map((l) => {
          const cls = 'group inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-[var(--color-text-primary)] hover:bg-[var(--color-text-primary)] hover:text-[var(--color-canvas)] active:scale-[0.97] transition';
          const inner = <>{l.label}<span className="transition-transform group-hover:translate-x-0.5">→</span></>;
          if (l.to) return <TransitionLink key={l.label} to={l.to} className={cls}>{inner}</TransitionLink>;
          const local = l.href.startsWith('#');
          return <a key={l.label} href={l.href} target={local ? undefined : '_blank'} rel={local ? undefined : 'noopener noreferrer'} className={cls}>{inner}</a>;
        })}
        <span className="ml-auto text-[11px] text-[var(--color-text-secondary)]">{String(i + 1).padStart(2, '0')}/{String(STOPS.length).padStart(2, '0')}</span>
      </div>
    </div>
  </div>
);

/* ---------------- The walk (hero + history, pinned) ---------------- */
const Walk = () => {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const progress = useRef(0);
  const [active, setActive] = useState(-1);
  const [started, setStarted] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    const still = reduced();
    const world = createGitWorld(canvasRef.current, { stops: STOPS, forkX: FORK_X, mergeX: MERGE_X, endX: END_X });
    const ro = new ResizeObserver(() => world.resize());
    ro.observe(canvasRef.current);

    // Hero entrance: Ahmed walks in, the title rises
    const intro = { off: still ? 0 : -520 };
    const titleEls = el.querySelectorAll('.dh-t');
    let played = false;
    const ctx = gsap.context(() => {
      if (!still) gsap.set(titleEls, { yPercent: 110 });
    }, el);
    const play = () => {
      if (played) return;
      played = true;
      setStarted(true);
      ctx.add(() => {
        gsap.fromTo(intro, { off: still ? 0 : -520 }, { off: 0, duration: 2.4, ease: 'power2.out' });
        gsap.fromTo(titleEls, { yPercent: still ? 0 : 110 }, { yPercent: 0, duration: 1.3, stagger: 0.06, ease: 'expo.out', delay: 0.5 });
      });
    };
    let first = 0;
    if (still || window.__appReady) first = requestAnimationFrame(play);
    window.addEventListener('app-ready', play);
    const fb = setTimeout(play, 1600);

    ctx.add(() => {
      if (still) return;
      ScrollTrigger.create({
        trigger: el, start: 'top top', end: `+=${STOPS.length * 95 + 60}%`, pin: true, scrub: true,
        onUpdate: (self) => { progress.current = self.progress; },
      });
    });

    const hero = el.querySelector('.dh-hero');
    let heroK = -1;
    let x = START_X - 520, look = 0, stand = 1, lastActive = -2, raf = 0, t = 0, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      const w = still ? { x: START_X, dwell: -1 } : worldAt(progress.current);
      // the title clears out in the first steps of the walk
      const k = Math.min(1, progress.current / 0.022);
      if (k !== heroK) {
        heroK = k;
        hero.style.opacity = String(1 - k);
        hero.style.transform = `translateY(${-40 * k}px)`;
        hero.style.visibility = k >= 1 ? 'hidden' : '';
      }
      const target = w.x + intro.off;
      x += (target - x) * Math.min(1, dt * 7);
      const moving = Math.abs(target - x) > 1.5;
      stand += ((moving ? 0 : 1) - stand) * Math.min(1, dt * 6);
      // the open commit: the one he stands at, or the one he is walking up to
      let act = w.dwell;
      if (act < 0) STOPS.forEach((s, i) => { if (Math.abs(s.x - x) < 200) act = i; });
      if (intro.off < -80 || still) act = -1;
      if (act !== lastActive) { lastActive = act; setActive(act); }
      look += ((act >= 0 && STOPS[act].lane === 'branch' ? 0.8 : 0) - look) * Math.min(1, dt * 4);
      world.render({ x, stand, t, active: act, look });
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(first);
      ro.disconnect();
      window.removeEventListener('app-ready', play);
      clearTimeout(fb);
      ctx.revert();
    };
  }, []);

  const jump = (i) => {
    const seg = SEGMENTS.find((s) => s.type === 'dwell' && s.i === i);
    const st = ScrollTrigger.getAll().find((s) => s.trigger === ref.current && s.pin);
    if (!seg || !st) return;
    window.scrollTo({ top: st.start + (st.end - st.start) * ((seg.a + seg.b) / 2), behavior: 'smooth' });
  };

  return (
    <section ref={ref} data-jarvis-explain="Scroll to walk with Ahmed along his commit history: first apps, the Saylani bootcamp, TandemBridge, Chota Boss OS, Auto-QA, TradeSift and Graymat." className="jarvis-section relative -mt-24 md:-mt-32 h-[100svh] overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />

      {/* Hero copy over the world */}
      <div className="dh-hero absolute left-0 right-0 top-[15%] md:top-[18%] px-5 md:px-10 max-w-[1400px] mx-auto pointer-events-none">
        <div className={`${MONO} text-[11px] md:text-[13px] text-[var(--color-text-secondary)] mb-4 overflow-hidden`}>
          <span className="dh-t inline-block">~/ahmed-raza <span className="text-[var(--color-accent)]">on</span> <span className="text-emerald-600 dark:text-emerald-400">main</span> · git log --graph</span>
        </div>
        <h1 aria-label="Ahmed Raza, full-stack engineer" className="font-display font-semibold text-[var(--color-text-primary)] text-[clamp(3.6rem,10vw,9.5rem)] leading-[0.86] tracking-[-0.06em]">
          <span aria-hidden="true" className="block overflow-hidden pb-[0.05em]"><span className="dh-t inline-block">Ahmed Raza<span className="text-[var(--color-accent)] animate-pulse">_</span></span></span>
        </h1>
        <p className="mt-5 max-w-md font-body text-base md:text-lg text-[var(--color-text-secondary)] overflow-hidden">
          <span className="dh-t inline-block">Full-stack engineer at Graymat. Scroll and walk through my commit history with me.</span>
        </p>
        <div className="mt-6 pointer-events-auto overflow-hidden">
          <span className="dh-t inline-flex flex-wrap gap-2">
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 rounded-lg bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-4 py-2.5 ${MONO} text-[13px] hover:bg-[var(--color-accent)] hover:text-white active:scale-[0.97] transition`}>github ↗</a>
            <a href="#contact" className={`inline-flex items-center gap-2 rounded-lg border border-[var(--color-border-strong)] px-4 py-2.5 ${MONO} text-[13px] text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)] active:scale-[0.97] transition`}>open a PR →</a>
          </span>
        </div>
      </div>

      {/* The open commit */}
      <div className="absolute inset-x-4 top-[11%] md:inset-x-auto md:left-[50%] md:right-10 md:top-[14%] md:max-w-[600px] pointer-events-none">
        {active >= 0 && <Card key={STOPS[active].key} s={STOPS[active]} i={active} />}
      </div>

      {/* Commit scrubber */}
      <div className={`absolute left-1/2 -translate-x-1/2 bottom-[3.5%] md:bottom-[5%] flex items-center gap-1.5 md:gap-2 transition-opacity duration-700 ${started ? 'opacity-100' : 'opacity-0'}`}>
        {STOPS.map((s, i) => (
          <button key={s.key} type="button" onClick={() => jump(i)} aria-label={`Go to ${s.title}`} className="group grid place-items-center w-7 h-7 md:w-8 md:h-8">
            <span className={`block rounded-full transition-all duration-500 ${active === i ? 'w-3 h-3 bg-[var(--color-accent)]' : 'w-2 h-2 bg-[var(--color-text-secondary)]/40 group-hover:bg-[var(--color-text-primary)]'}`} />
          </button>
        ))}
      </div>
    </section>
  );
};

/* Reduced motion: the same history as a plain list */
const History = () => (
  <section className="py-16 border-t border-[var(--color-border-subtle)]">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid md:grid-cols-2 gap-5">
      {STOPS.map((s, i) => <Card key={s.key} s={s} i={i} />)}
    </div>
  </section>
);

/* ---------------- Section heading ---------------- */
const Head = ({ cmd, title, aside }) => (
  <div className="grid md:grid-cols-12 gap-6 items-end">
    <div className={aside ? 'md:col-span-8' : 'md:col-span-12'}>
      <div className={`${MONO} text-xs md:text-[13px] text-[var(--color-text-secondary)] mb-4`}><span className="text-emerald-600 dark:text-emerald-400">$</span> {cmd}</div>
      <h2 className="whitespace-pre-line font-display font-semibold text-[clamp(2.6rem,6.5vw,6rem)] leading-[0.9] tracking-[-0.055em] text-[var(--color-text-primary)]">{title}</h2>
    </div>
    {aside && <p className="md:col-span-4 font-body text-base md:text-lg leading-relaxed text-[var(--color-text-secondary)]">{aside}</p>}
  </div>
);

/* ---------------- Stack ---------------- */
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

const Terminal = () => {
  const ref = useRef(null);
  const [n, setN] = useState(() => (reduced() ? 1e9 : 0));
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
  const colour = (line) => {
    if (line.startsWith('$')) return <span className="text-emerald-400">{line}</span>;
    const m = line.match(/^(\s*)("[^"]+")(:?)(.*)$/);
    if (!m) return <span className="text-white/70">{line}</span>;
    return <>{m[1]}<span className="text-sky-300">{m[2]}</span><span className="text-white/50">{m[3]}</span><span className="text-amber-200">{m[4]}</span></>;
  };
  return (
    <div ref={ref} className="rounded-2xl border border-white/10 bg-[#0d0f15] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.6)] overflow-hidden">
      <div className="flex items-center gap-1.5 px-4 h-10 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" /><span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" /><span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
        <span className={`ml-3 ${MONO} text-[11px] text-white/40`}>~/ahmed — zsh</span>
      </div>
      <pre aria-label={full} className={`p-5 md:p-7 ${MONO} text-[12.5px] md:text-sm leading-[1.75] whitespace-pre-wrap break-words min-h-[300px] md:min-h-[330px]`}>
        {full.slice(0, n).split('\n').map((l, i) => <div key={i}>{colour(l)}</div>)}
        <span className="inline-block w-2 h-4 align-middle bg-emerald-400 animate-pulse" />
      </pre>
    </div>
  );
};

const MarqueeRow = ({ items, reverse = false }) => (
  <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
    {[0, 1].map((k) => (
      <div key={k} aria-hidden={k === 1} className={`flex shrink-0 items-center gap-3 pr-3 ${reverse ? 'animate-[dh-marquee_38s_linear_infinite_reverse]' : 'animate-[dh-marquee_32s_linear_infinite]'} motion-reduce:animate-none`}>
        {items.map((t) => <span key={t} className={`whitespace-nowrap rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] px-4 py-2 ${MONO} text-sm md:text-base text-[var(--color-text-primary)]`}>{t}</span>)}
      </div>
    ))}
  </div>
);

const Stack = () => (
  <section id="stack" data-jarvis-explain="Ahmed's everyday stack: Next.js, TypeScript, Node.js and PostgreSQL, plus MCP, Playwright and the tools around them." className="jarvis-section relative overflow-hidden py-20 md:py-32 border-t border-[var(--color-border-subtle)]">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
      <div className="lg:col-span-5">
        <Head cmd="cat stack.txt" title={'What I\nreach for.'} />
        <p className="mt-6 font-body text-lg leading-relaxed text-[var(--color-text-secondary)] max-w-md">Typed end to end. Postgres underneath, Node in the middle, React or Next on top, and Playwright or Vitest keeping it honest.</p>
      </div>
      <div className="lg:col-span-7"><Terminal /></div>
    </div>
    <div className="mt-16 md:mt-24 space-y-3">
      <MarqueeRow items={STACK_A} />
      <MarqueeRow items={STACK_B} reverse />
    </div>
  </section>
);

/* ---------------- Repos ---------------- */
const Repos = () => (
  <section id="repos" data-jarvis-explain={`All ${REPOS.length} of Ahmed's public repositories that appear on this site, each linking to its code on GitHub.`} className="jarvis-section py-20 md:py-32 border-t border-[var(--color-border-subtle)]">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10">
      <Head cmd={`ls ~/repos | wc -l  # ${REPOS.length}`} title="Read the code." aside="Every public repo from this site. Fork anything, open an issue, or send a PR." />
      <ul className="mt-12 md:mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] rounded-2xl overflow-hidden">
        {REPOS.map((p) => (
          <li key={p.slug} className="bg-[var(--color-canvas)]">
            <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col justify-between gap-6 p-5 md:p-6 hover:bg-[var(--color-elevated)] transition-colors duration-300">
              <span className="flex items-start justify-between gap-3">
                <span className={`${MONO} text-[13px] text-[var(--color-text-secondary)] truncate`}>AhmedRaza186/<span className="text-[var(--color-text-primary)]">{p.githubUrl.split('/').pop()}</span></span>
                <span aria-hidden="true" className="shrink-0 text-[var(--color-text-secondary)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]">↗</span>
              </span>
              <span>
                <span className="block font-display text-xl md:text-2xl tracking-tight text-[var(--color-text-primary)] mb-2">{p.title}</span>
                <span className={`flex flex-wrap gap-x-3 gap-y-1 ${MONO} text-[11px] text-[var(--color-text-secondary)]`}>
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

/* ---------------- Collaborate: "open a PR" ---------------- */
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());

const PullRequest = () => {
  const { playSuccess, playError } = useSound();
  const [f, setF] = useState({ name: '', email: '', github: '', linkedin: '', instagram: '', idea: '' });
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const branch = useMemo(() => `collab/${(f.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'you').slice(0, 24)}`, [f.name]);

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
    if (ok) playSuccess(); else playError();
    setStatus(ok ? 'sent' : 'error');
  };

  const field = (k) => `w-full rounded-lg border ${bad.includes(k) ? 'border-red-500' : 'border-[var(--color-border-subtle)]'} bg-[var(--color-canvas)] px-3.5 py-2.5 font-body text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:border-[var(--color-accent)] transition-colors`;
  const label = `block mb-1.5 ${MONO} text-[11px] text-[var(--color-text-secondary)]`;

  if (status === 'sent') {
    return (
      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-8 md:p-10 min-h-[420px] flex flex-col justify-center">
        <div className={`${MONO} text-xs text-emerald-600 dark:text-emerald-400 mb-4`}>● Open · {branch} → ahmed/main</div>
        <div className="font-display font-semibold text-4xl md:text-5xl tracking-[-0.04em] mb-4 text-[var(--color-text-primary)]">PR opened.</div>
        <p className="font-body text-lg text-[var(--color-text-secondary)] max-w-sm">I'll review your links and reply from {EMAIL}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] overflow-hidden">
      <div className="px-5 md:px-7 py-4 border-b border-[var(--color-border-subtle)]">
        <div className="font-display font-semibold text-xl md:text-2xl tracking-tight text-[var(--color-text-primary)]">Open a pull request</div>
        <div className={`mt-1 ${MONO} text-[11px] text-[var(--color-text-secondary)] truncate`}>
          <span className="rounded bg-[var(--color-accent)]/12 text-[var(--color-accent)] px-1.5 py-0.5">ahmed/main</span> ← <span className="rounded bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5">{branch}</span>
        </div>
      </div>
      <div className="p-5 md:p-7 grid sm:grid-cols-2 gap-4">
        <label className="block"><span className={label}>name</span><input value={f.name} onChange={set('name')} autoComplete="name" className={field('name')} placeholder="Your name" /></label>
        <label className="block"><span className={label}>email *</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" className={field('email')} placeholder="So I can reply" aria-invalid={bad.includes('email')} />{bad.includes('email') && <span className="mt-1 block text-[13px] text-red-500">Add an email I can reply to.</span>}</label>
        <label className="block"><span className={label}>github</span><input value={f.github} onChange={set('github')} className={field('github')} placeholder="github.com/you" aria-invalid={bad.includes('github')} />{bad.includes('github') && <span className="mt-1 block text-[13px] text-red-500">Use a github.com link.</span>}</label>
        <label className="block"><span className={label}>linkedin</span><input value={f.linkedin} onChange={set('linkedin')} className={field('linkedin')} placeholder="linkedin.com/in/you" aria-invalid={bad.includes('linkedin')} />{bad.includes('linkedin') && <span className="mt-1 block text-[13px] text-red-500">Use a linkedin.com link.</span>}</label>
        <label className="block sm:col-span-2"><span className={label}>instagram</span><input value={f.instagram} onChange={set('instagram')} className={field('instagram')} placeholder="@you" /></label>
        <label className="block sm:col-span-2"><span className={label}>description</span><textarea value={f.idea} onChange={set('idea')} rows={3} className={`${field('idea')} resize-none`} placeholder="An idea, a repo you want help with, or just hi" /></label>
      </div>
      <div className="px-5 md:px-7 pb-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === 'sending'} className={`inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 ${MONO} text-[13px] font-medium active:scale-[0.97] transition disabled:opacity-60`}>
          {status === 'sending' ? 'Opening…' : 'Create pull request'}
        </button>
        {status === 'error' && <span role="alert" className="font-body text-sm text-red-500">That didn't send. Email me at {EMAIL} instead.</span>}
      </div>
    </form>
  );
};

const REMOTES = [
  { label: 'github', handle: 'AhmedRaza186', href: GITHUB },
  { label: 'linkedin', handle: 'in/ahmed-raza-mun', href: LINKEDIN },
  { label: 'instagram', handle: '@the_ahmed__raza', href: INSTAGRAM },
  { label: 'email', handle: EMAIL, href: `mailto:${EMAIL}` },
];

const Collaborate = () => (
  <section id="contact" data-jarvis-explain="Developers can follow Ahmed on GitHub, LinkedIn and Instagram, or open a pull request with their own links and an idea." className="jarvis-section py-20 md:py-32 border-t border-[var(--color-border-subtle)]">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
      <div className="lg:col-span-5">
        <Head cmd="git checkout -b collab/you" title={'Build\nsomething\nwith me.'} />
        <p className="mt-6 font-body text-lg leading-relaxed text-[var(--color-text-secondary)] max-w-md">Pair on a side project, review each other's code, or just follow along. Open a PR with your links and I'll check out your work.</p>
        <div className={`mt-10 ${MONO} text-xs text-[var(--color-text-secondary)] mb-3`}>$ git remote -v</div>
        <ul className="border-t border-[var(--color-border-subtle)]">
          {REMOTES.map((r) => (
            <li key={r.label} className="border-b border-[var(--color-border-subtle)]">
              <a href={r.href} target={r.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="group flex items-baseline justify-between gap-4 py-4">
                <span className="font-display font-semibold text-2xl md:text-3xl tracking-[-0.03em] text-[var(--color-text-primary)] transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-hover:text-[var(--color-accent)]">{r.label}</span>
                <span className={`${MONO} text-xs text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] transition-colors truncate`}>{r.handle} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-7 lg:sticky lg:top-28"><PullRequest /></div>
    </div>
  </section>
);

export const DeveloperHome = () => {
  const [still] = useState(reduced);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <>
      <Walk />
      {still && <History />}
      <Stack />
      <Repos />
      <Collaborate />
      <Footer />
    </>
  );
};

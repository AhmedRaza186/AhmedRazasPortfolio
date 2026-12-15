import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SoftImg } from '../ui/Loading';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { TransitionLink } from '../ui/TransitionLink';
import { Footer } from '../layout/Footer';
import { EMAIL } from '../client/ClientContact';
import { projects } from '../../data/projects';
import { siteConfig } from '../../data/site';
import { ACTIVITY } from '../../data/devActivity';
import { DevTerminal } from './DevTerminal';
import { DevFlows } from './DevFlows';
import { CityJourney } from './CityJourney';
import { DevRepos } from './DevRepos';
import { DevSwap } from './DevSwap';

// three.js comes in its own file, after the text
const CommitCity = lazy(() => import('./CommitCity').then((m) => ({ default: m.CommitCity })));

const GITHUB = siteConfig.sameAs.find((u) => u.includes('github'));
const LINKEDIN = siteConfig.sameAs.find((u) => u.includes('linkedin'));
const INSTAGRAM = 'https://www.instagram.com/the_ahmed__raza/';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bySlug = (s) => projects.find((p) => p.slug === s);
const REPOS = projects.filter((p) => p.githubUrl);
const MONO = 'font-mono';

const Wrap = ({ children, className = '' }) => <div className={`max-w-[1320px] mx-auto px-5 md:px-10 ${className}`}>{children}</div>;

const TextLink = ({ href, to, children, className = '' }) => {
  const cls = `group inline-flex items-baseline gap-1 text-[var(--dv-ink)] underline decoration-[var(--dv-line-strong)] underline-offset-[5px] decoration-1 hover:decoration-[var(--dv-accent)] hover:text-[var(--dv-accent)] transition-colors ${className}`;
  if (to) return <TransitionLink to={to} className={cls}>{children}</TransitionLink>;
  const local = href.startsWith('#') || href.startsWith('mailto');
  return <a href={href} target={local ? undefined : '_blank'} rel={local ? undefined : 'noopener noreferrer'} className={cls}>{children}</a>;
};

// true once the element has been on screen (and right away under reduced motion)
const useInView = (threshold = 0.25) => {
  const ref = useRef(null);
  const [on, setOn] = useState(() => reduced());
  useEffect(() => {
    if (on) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [on, threshold]);
  return [ref, on];
};

// Heading whose letters rise in when it comes on screen
const Kinetic = ({ text, className = '' }) => {
  const [ref, on] = useInView(0.4);
  let k = 0;
  return (
    <h2 ref={ref} aria-label={text} className={`font-display font-medium leading-[0.95] tracking-[-0.05em] text-[var(--dv-ink)] ${className}`}>
      {text.split(' ').map((w, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] mr-[0.22em] last:mr-0 align-top">
          {[...w].map((ch, ci) => {
            k += 1;
            return <span key={ci} className={`dv-ch inline-block ${on ? 'in' : ''}`} style={{ transitionDelay: `${k * 0.025}s` }}>{ch}</span>;
          })}
        </span>
      ))}
    </h2>
  );
};


/* ---------------- Contribution graph, from the real commits ---------------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const level = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4);
const LEVEL_BG = ['var(--dv-cell)', 'color-mix(in srgb, var(--dv-accent) 30%, transparent)', 'color-mix(in srgb, var(--dv-accent) 55%, transparent)', 'color-mix(in srgb, var(--dv-accent) 80%, transparent)', 'var(--dv-accent)'];

const Graph = () => {
  const ref = useRef(null);
  const [tip, setTip] = useState(null);
  const scroller = useRef(null);
  // On narrow screens open on the most recent months
  useEffect(() => { const el = scroller.current; el.scrollLeft = el.scrollWidth; }, []);
  const { cols, months } = useMemo(() => {
    const start = new Date(`${ACTIVITY.start}T00:00:00`);
    const lead = start.getDay(); // empty cells before the first day, so rows are weekdays
    const cells = [...Array(lead).fill(null), ...ACTIVITY.days.map((n, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return { n, d };
    })];
    const c = [];
    for (let i = 0; i < cells.length; i += 7) c.push(cells.slice(i, i + 7));
    const m = [];
    let prev = -1;
    c.forEach((col, i) => {
      const first = col.find(Boolean);
      const month = first.d.getMonth();
      if (month !== prev) {
        if (!m.length || i - m[m.length - 1].i > 2) m.push({ i, label: MONTHS[month] });
        prev = month;
      }
    });
    return { cols: c, months: m };
  }, []);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      const columns = ref.current.querySelectorAll('.dv-col');
      gsap.set(columns, { opacity: 0, y: 6 });
      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        ctx.add(() => gsap.fromTo(columns, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.018, ease: 'power2.out', delay: 0.4 }));
      };
      if (window.__appReady) requestAnimationFrame(play);
      window.addEventListener('app-ready', play, { once: true });
      setTimeout(play, 1600);
    }, ref);
    return () => ctx.revert();
  }, []);

  const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <figure className="relative">
      <div ref={scroller} className="overflow-x-auto pb-2 -mx-5 px-5 md:mx-0 md:px-0">
        <div ref={ref} className="relative inline-block min-w-full [--cell:11px] [--gap:3px] md:[--cell:calc((min(100vw,1320px)-80px-52*3px)/53)] md:[--gap:3px]">
          <div className={`relative h-5 ${MONO} text-[10.5px] text-[var(--dv-muted)]`}>
            {months.map((m) => <span key={`${m.i}-${m.label}`} className="absolute top-0" style={{ left: `calc(${m.i} * (var(--cell) + var(--gap)))` }}>{m.label}</span>)}
          </div>
          <div className="flex gap-[var(--gap)]" onMouseLeave={() => setTip(null)}>
            {cols.map((col, ci) => (
              <div key={ci} className="dv-col flex flex-col gap-[var(--gap)]">
                {Array.from({ length: 7 }, (_, ri) => {
                  const c = col[ri];
                  if (!c) return <span key={ri} className="block w-[var(--cell)] h-[var(--cell)]" />;
                  return (
                    <span key={ri} onMouseEnter={() => setTip({ c })}
                      className="block w-[var(--cell)] h-[var(--cell)] rounded-[2px] transition-transform duration-150 hover:scale-[1.35]"
                      style={{ background: LEVEL_BG[level(c.n)] }} />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className={`mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 ${MONO} text-[12px] text-[var(--dv-muted)]`}>
        <span aria-live="polite">
          {tip ? <><span className="text-[var(--dv-ink)]">{tip.c.n} {tip.c.n === 1 ? 'commit' : 'commits'}</span> on {fmt(tip.c.d)}</> : <><span className="text-[var(--dv-ink)]">{ACTIVITY.total} commits</span> across {ACTIVITY.repos} public repos in the last 12 months. Graymat is private, so it isn't counted.</>}
        </span>
        <span className="inline-flex items-center gap-1.5">less {LEVEL_BG.map((b) => <span key={b} className="inline-block w-[10px] h-[10px] rounded-[2px]" style={{ background: b }} />)} more</span>
      </figcaption>
    </figure>
  );
};

/* ---------------- 3D city of the same commits ---------------- */
const City = () => {
  const [tip, setTip] = useState(null);
  const [failed, setFailed] = useState(false);
  const [weeks] = useState(() => (window.innerWidth < 768 ? 22 : 53));
  const onFail = useCallback(() => setFailed(true), []);
  const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  if (failed) return <Wrap className="order-2 mt-8 mb-8 w-full md:m-auto md:absolute md:inset-x-0 md:bottom-8"><Graph /></Wrap>;
  return (
    // phones: its own block under the copy. Wider: the whole hero, behind the copy.
    <figure className="order-2 relative m-0 md:absolute md:inset-0">
      <div className="relative h-[300px] md:absolute md:inset-0 md:h-auto cursor-crosshair">
        <Suspense fallback={null}>
          <CommitCity weeks={weeks} onHover={setTip} onFail={onFail} shift={weeks < 53 ? 0.14 : 0.27} />
        </Suspense>
      </div>
      <Wrap className="pt-3 pb-10 md:py-0 md:absolute md:inset-x-0 md:bottom-5 pointer-events-none">
        <figcaption className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-2 ${MONO} text-[12px] text-[var(--dv-muted)]`}>
          <span aria-live="polite">
            {tip ? <><span className="text-[var(--dv-ink)]">{fmt(tip.d)} · {tip.n} {tip.n === 1 ? 'commit' : 'commits'}</span>{tip.log && <> in {tip.log.repos.join(', ')} · last: <span className="text-[var(--dv-accent)]">{tip.log.hash}</span> <span className="text-[var(--dv-ink)]">{tip.log.msg}</span></>}</> : <><span className="text-[var(--dv-ink)]">{ACTIVITY.total} commits</span> across {ACTIVITY.repos} public repos in the last 12 months{weeks < 53 ? ' (last 5 months shown)' : ''}. One column per day. Graymat is private, so it isn't counted.</>}
          </span>
          <span className="inline-flex items-center gap-1.5">less {LEVEL_BG.map((b) => <span key={b} className="inline-block w-[10px] h-[10px] rounded-[2px]" style={{ background: b }} />)} more</span>
        </figcaption>
      </Wrap>
    </figure>
  );
};

/* ---------------- Hero ---------------- */
const Hero = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      const rise = ref.current.querySelectorAll('.dv-rise');
      gsap.set(rise, { yPercent: 105 });
      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        ctx.add(() => gsap.fromTo(rise, { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' }));
      };
      if (window.__appReady) requestAnimationFrame(play);
      window.addEventListener('app-ready', play, { once: true });
      setTimeout(play, 1600);
      // the copy drifts up and fades as the city takes over the scroll
      gsap.to(ref.current.querySelector('.dv-hero-copy'), {
        yPercent: -28, opacity: 0.15, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} data-jarvis-explain={`Ahmed Raza, full-stack engineer at Graymat. The grid shows his real commits: ${ACTIVITY.total} across ${ACTIVITY.repos} public repos in the last year.`} className="jarvis-section relative -mt-24 md:-mt-32 flex flex-col md:block md:h-[100svh] md:min-h-[680px] overflow-hidden border-b border-[var(--dv-line)]">
      <City />
      <Wrap className="dv-hero-copy order-1 w-full relative z-10 pt-28 md:pt-40 pointer-events-none">
        <div className="flex flex-wrap items-baseline justify-between gap-4 overflow-hidden">
          <div className={`dv-rise ${MONO} text-[12px] text-[var(--dv-muted)]`}>Ahmed Raza · @AhmedRaza186 · Full Stack Engineer at Graymat · Karachi</div>
          <div className="dv-rise flex flex-wrap gap-x-5 gap-y-1 text-[15px] pointer-events-auto">
            <TextLink href={GITHUB}>GitHub ↗</TextLink>
            <TextLink href={LINKEDIN}>LinkedIn ↗</TextLink>
            <TextLink href={INSTAGRAM}>Instagram ↗</TextLink>
            <TextLink href="#swap">Swap links ↓</TextLink>
          </div>
        </div>
        <h1 className="mt-8 md:mt-10 font-display font-medium text-[clamp(2.5rem,6vw,5.6rem)] leading-[0.98] tracking-[-0.05em]">
          <span className="block overflow-hidden pb-[0.06em]"><span className="dv-rise block text-[var(--dv-ink)]">I build software</span></span>
          <span className="block overflow-hidden pb-[0.08em]"><span className="dv-rise block text-[var(--dv-accent)]">that holds up in production.</span></span>
        </h1>
        <div className="mt-8 grid md:grid-cols-12 gap-6 items-end overflow-hidden">
          <p className="dv-rise pr-14 md:pr-0 md:col-span-6 text-base md:text-lg leading-relaxed text-[var(--dv-muted)] max-w-lg">Job pipelines, AI dev tools and the tests that keep them honest. This page shows the real thing: my commits, my code, my repos.</p>
        </div>
      </Wrap>
    </section>
  );
};

/* ---------------- Real code from the public repos ---------------- */
const AUTOQA_CODE = {
  file: 'Auto-QA / sandbox/net-guard.mjs',
  commit: { hash: '6572a07', date: '19 Sep 2026', msg: 'Harden API security, sandbox test execution, add tests and CI' },
  code: `/** True for loopback, private, link-local, CGNAT, multicast and other non-public addresses. */
export function isPrivateAddress(ip) {
  const version = isIP(ip);
  if (version === 4) {
    const value = ipv4ToInt(ip);
    return PRIVATE_V4_RANGES.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return (value & mask) === (base & mask);
    });
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    const mapped = lower.match(/^::ffff:(\\d+\\.\\d+\\.\\d+\\.\\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return (
      lower === "::" ||
      lower === "::1" ||
      /^f[cd]/.test(lower) || // fc00::/7 unique local
      /^fe[89ab]/.test(lower) || // fe80::/10 link local
      /^ff/.test(lower) // multicast
    );
  }
  return true; // not an IP at all: treat as unsafe
}`,
  start: 23,
};

const TANDEM_CODE = {
  file: 'TandemBridge / src/core/workflow.js',
  commit: { hash: 'dd65a48', date: '12 Nov 2026', msg: 'TandemBridge: local orchestrator for a team of AI coding agents' },
  code: `const seen = new Set();
for (const t of spec.tasks) {
  const at = \`task \${t.seq}\`;
  if (!Number.isInteger(t.seq) || t.seq < 1) errs.push(\`\${at}: seq must be a positive integer\`);
  if (seen.has(t.seq)) errs.push(\`\${at}: duplicate seq\`);
  if (!AGENTS.includes(t.assignee)) errs.push(\`\${at}: unknown assignee \${t.assignee}\`);
  if (!KINDS.includes(t.kind)) errs.push(\`\${at}: unknown kind \${t.kind}\`);
  if (!t.goal) errs.push(\`\${at}: goal missing\`);
  if (!Array.isArray(t.scope) || !t.scope.every(validScopeEntry)) errs.push(\`\${at}: scope must list relative paths, folders ending in /\`);
  for (const d of t.depends_on || []) {
    // A dependency must come earlier, which also rules out cycles.
    if (!seen.has(d)) errs.push(\`\${at}: depends_on \${d} must reference an earlier step\`);
  }
  seen.add(t.seq);
}`,
  start: 91,
};

// Very small highlighter: comments, strings, a few keywords
const KW = /\b(const|let|return|if|for|of|export|function|true|false|new)\b/g;
const paint = (line) => {
  const ci = line.search(/\/\/|\/\*\*/);
  const body = ci >= 0 ? line.slice(0, ci) : line;
  const comment = ci >= 0 ? line.slice(ci) : '';
  const parts = body.split(/("[^"]*"|`[^`]*`)/g).map((p, i) => {
    if (i % 2) return <span key={i} className="text-[#e8c48a]">{p}</span>;
    return p.split(KW).map((q, j) => (j % 2 ? <span key={`${i}-${j}`} className="text-[#9fb2ff]">{q}</span> : q));
  });
  return <>{parts}{comment && <span className="text-white/35">{comment}</span>}</>;
};

const Code = ({ c }) => {
  const lines = c.code.split('\n');
  const [ref, on] = useInView(0.3);
  const [n, setN] = useState(() => (reduced() ? lines.length : 0));
  useEffect(() => {
    if (!on || n >= lines.length) return undefined;
    const id = setTimeout(() => setN((v) => v + 1), 55);
    return () => clearTimeout(id);
  }, [on, n, lines.length]);
  return (
  <div ref={ref} className="border border-[var(--dv-line-strong)] bg-[#0d0e11] text-white/85">
    <div className={`flex items-center justify-between gap-4 px-4 py-2.5 border-b border-white/10 ${MONO} text-[11.5px] text-white/50`}>
      <span className="truncate">{c.file}</span>
      <span className="shrink-0">public</span>
    </div>
    <pre className={`overflow-x-auto py-4 ${MONO} text-[12px] md:text-[12.5px] leading-[1.7]`}>
      {lines.map((l, i) => (
        <div key={i} className={`flex transition-[opacity,background-color] duration-300 ${i < n ? 'opacity-100' : 'opacity-0'} ${i === n - 1 && n < lines.length ? 'bg-white/[0.06]' : ''}`}>
          <span className="select-none w-12 shrink-0 pr-4 text-right text-white/25">{c.start + i}</span>
          <span className="whitespace-pre pr-6">{paint(l)}</span>
        </div>
      ))}
    </pre>
    <div className={`px-4 py-2.5 border-t border-white/10 ${MONO} text-[11.5px] text-white/50 truncate`}>
      <span className="text-[#e8c48a]">{c.commit.hash}</span> {c.commit.msg} <span className="text-white/30">· {c.commit.date}</span>
    </div>
  </div>
  );
};

// Screenshot that wipes up into place when it comes on screen
const Shot = ({ w }) => {
  const [ref, on] = useInView(0.2);
  return (
    <div ref={ref}>
    <TransitionLink to={`/work/${w.slug}`} className="group block">
      <div className={`dv-wipe relative aspect-[16/10] overflow-hidden border border-[var(--dv-line-strong)] bg-[var(--dv-surface)] ${on ? 'in' : ''}`}>
        <SoftImg src={w.img} alt={`${w.title} screen`} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]" />
      </div>
      <div className={`mt-2.5 ${MONO} text-[11.5px] text-[var(--dv-muted)]`}>{w.note}</div>
    </TransitionLink>
    </div>
  );
};

/* ---------------- Work ---------------- */
const WORK = [
  { slug: 'graymat', role: 'Full Stack Engineer · Aug 2026 → now', line: 'My day job. A multi-tenant operations platform for COD brands: per-client job pipelines, ad attribution, couriers, warehouse and MCP.', img: '/assets/projects/Graymat/screen-1.webp', note: 'Private codebase' },
  { slug: 'auto-qa', role: 'Solo · 2026', line: 'Connect a GitHub repo and get Playwright tests, sandboxed runs and a report people can read. AI-written scripts run in an isolated process that cannot reach private networks.', code: AUTOQA_CODE },
  { slug: 'chota-boss-os', role: 'Solo · 2026', line: 'An internal OS for a trading company: sales, stock, cash, roles, Shopify and a WhatsApp agent. 393 automated tests on a real Postgres.', img: '/assets/projects/ChotaBoss/screen-1.webp', note: 'Client codebase', shots: [1, 2, 3, 4, 5, 6].map((n) => `/assets/projects/ChotaBoss/screen-${n}.webp`) },
  { slug: 'tandembridge', role: 'Solo · 2026', line: 'A local orchestrator for a team of AI coding agents. A planner writes a spec, and every step is checked before any agent touches the code.', code: TANDEM_CODE },
  { slug: 'tradesift', role: '2026', line: 'Trade compliance: pulls the facts out of trade documents and cross-checks them before anyone types them into a system.', img: '/assets/projects/TradeSift/Dashboard.webp', note: 'Private codebase', shots: ['Dashboard', 'ImportGateIn', 'ReviewExtraction', 'humanReview'].map((n) => `/assets/projects/TradeSift/${n}.webp`) },
].map((w) => {
  const p = bySlug(w.slug);
  return { ...w, title: p.title, stack: (p.technologies || []).slice(0, 5), code_url: p.githubUrl, live: p.liveUrl };
});

// Reduced motion: the plain list
const WorkList = () => (
  <>
    {WORK.map((w, i) => (
      <article key={w.slug} className="grid md:grid-cols-12 gap-8 md:gap-10 py-12 md:py-16 border-t border-[var(--dv-line)]">
        <div className="md:col-span-4 flex flex-col">
          <div className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>{String(i + 1).padStart(2, '0')} / {String(WORK.length).padStart(2, '0')}</div>
          <h3 className="mt-4 font-display font-medium text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.02] tracking-[-0.04em] text-[var(--dv-ink)]">{w.title}</h3>
          <div className={`mt-2 ${MONO} text-[12px] text-[var(--dv-muted)]`}>{w.role}</div>
          <p className="mt-5 text-[16px] leading-relaxed text-[var(--dv-muted)] max-w-md">{w.line}</p>
          <div className={`mt-5 ${MONO} text-[12px] text-[var(--dv-muted)]`}>{w.stack.join(' / ')}</div>
          <div className="mt-6 md:mt-auto pt-2 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
            <TextLink to={`/work/${w.slug}`}>Case study →</TextLink>
            {w.code_url && <TextLink href={w.code_url}>Code ↗</TextLink>}
            {w.live && <TextLink href={w.live}>Live ↗</TextLink>}
          </div>
        </div>
        <div className="md:col-span-8">{w.code ? <Code c={w.code} /> : <Shot w={w} />}</div>
      </article>
    ))}
  </>
);

// One screen in the 3D stack: a screenshot, or the real code for public repos
const Panel = ({ w }) => (
  <div className="dv-panel absolute inset-x-0 top-1/2 aspect-[16/10] will-change-transform [transform-style:preserve-3d]">
    <div className="absolute inset-0 overflow-hidden border border-[var(--dv-line-strong)] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.55)] bg-[var(--dv-surface)]">
      {w.code ? (
        <div className="absolute inset-0 flex flex-col bg-[#0d0e11] text-white/85">
          <div className={`flex items-center justify-between gap-4 px-4 py-2.5 border-b border-white/10 ${MONO} text-[11px] text-white/50`}>
            <span className="truncate">{w.code.file}</span><span className="shrink-0">public repo</span>
          </div>
          <pre className={`flex-1 overflow-hidden py-3 ${MONO} text-[10px] md:text-[11.5px] leading-[1.65]`}>
            {w.code.code.split('\n').map((l, i) => (
              <div key={i} className="flex">
                <span className="select-none w-10 shrink-0 pr-3 text-right text-white/25">{w.code.start + i}</span>
                <span className="whitespace-pre pr-6">{paint(l)}</span>
              </div>
            ))}
          </pre>
          <div className={`px-4 py-2 border-t border-white/10 ${MONO} text-[11px] text-white/50 truncate`}>
            <span className="text-[#e8c48a]">{w.code.commit.hash}</span> {w.code.commit.msg} <span className="text-white/30">· {w.code.commit.date}</span>
          </div>
        </div>
      ) : (
        <>
          <SoftImg src={w.img} alt={`${w.title} screen`} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top" />
          <span className={`absolute left-3 bottom-3 bg-black/70 text-white/80 px-2 py-1 ${MONO} text-[10.5px]`}>{w.note}</span>
        </>
      )}
    </div>
  </div>
);

const Work = () => {
  const [still] = useState(reduced);
  const pin = useRef(null);
  const stage = useRef(null);
  const [active, setActive] = useState(0);
  const N = WORK.length;

  useLayoutEffect(() => {
    if (still) return undefined;
    const panels = stage.current.querySelectorAll('.dv-panel');
    // d < 0: already shown, flies out toward you. d >= 0: waiting, stacked back and up.
    const apply = (p) => {
      panels.forEach((el, i) => {
        const d = i - p;
        let tf;
        let o;
        if (d < 0) {
          const k = -d;
          tf = `translate3d(${-k * 18}%, calc(-50% + ${k * 30}%), ${k * 360}px) rotateX(${-k * 10}deg) rotateY(${k * 8}deg)`;
          o = Math.max(0, 1 - k * 1.5);
        } else {
          tf = `translate3d(${-d * 5}%, calc(-50% - ${d * 7}%), ${-d * 230}px)`;
          o = d > 3.4 ? 0 : 1 - d * 0.2;
        }
        el.style.transform = tf;
        el.style.opacity = String(o);
        el.style.zIndex = String(100 - Math.round(d * 10));
        el.style.pointerEvents = Math.abs(d) < 0.5 ? 'auto' : 'none';
      });
    };
    // Desktop: the same stack drawn in WebGL, so screens can curl and ripple
    let gl = null;
    let gone = false;
    let at = 0;
    const stageEl = stage.current;
    if (window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) {
      import('./workGL').then(({ createWorkGL }) => {
        if (gone) return;
        gl = createWorkGL({ host: pin.current, box: stageEl.parentElement, items: WORK });
        gl?.apply(at);
        gl?.whenReady(() => { stageEl.style.visibility = 'hidden'; });
      }, () => {});
    }
    const draw = (p) => { at = p; apply(p); gl?.apply(p); };
    draw(0);
    // the whole stack sits at an angle and leans toward the pointer
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => { tilt.tx = (e.clientX / innerWidth - 0.5) * 8; tilt.ty = (e.clientY / innerHeight - 0.5) * -6; };
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      tilt.x += (tilt.tx - tilt.x) * 0.06;
      tilt.y += (tilt.ty - tilt.y) * 0.06;
      stage.current.style.transform = `rotateY(${-18 + tilt.x}deg) rotateX(${6 + tilt.y}deg)`;
      gl?.setTilt(tilt.tx, tilt.ty);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { rootMargin: '200px' });
    io.observe(pin.current);
    window.addEventListener('pointermove', onMove);
    let last = 0;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pin.current,
        start: 'top top',
        end: `+=${(N - 1) * 90 + 30}%`,
        pin: true,
        scrub: 0.6,
        snap: { snapTo: 1 / (N - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' },
        onUpdate: (self) => {
          const p = self.progress * (N - 1);
          draw(p);
          gl?.setVelocity(self.getVelocity());
          const a = Math.min(N - 1, Math.max(0, Math.round(p)));
          if (a !== last) { last = a; setActive(a); }
          pin.current.style.setProperty('--dv-prog', String(self.progress));
        },
      });
    }, pin);
    return () => {
      gone = true;
      io.disconnect();
      ctx.revert(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove);
      gl?.dispose();
      stageEl.style.visibility = '';
    };
  }, [still, N]);

  const jump = (i) => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger === pin.current);
    if (st) window.scrollTo({ top: st.start + (st.end - st.start) * (i / (N - 1)), behavior: 'smooth' });
  };

  const w = WORK[active];
  return (
    <section id="work" data-jarvis-explain="Ahmed's work as a stack of screens: scroll to move through Graymat, Auto-QA, Chota Boss OS, TandemBridge and TradeSift. Private projects show a screenshot; public ones show their real code." className="jarvis-section">
      <Wrap>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pt-20 md:pt-28 pb-6">
          <Kinetic text="Work" className="text-[clamp(4rem,13vw,12rem)]" />
          <span className={`${MONO} text-[12px] text-[var(--dv-muted)] md:text-right`}>Private work as screenshots. Public work as the code itself.</span>
        </div>
        {still && <WorkList />}
      </Wrap>
      {!still && (
        <div ref={pin} className="relative h-[100svh] overflow-hidden border-t border-[var(--dv-line)]">
          <Wrap className="h-full grid md:grid-cols-12 gap-6 md:gap-10 items-center pt-20 md:pt-16 pb-8">
            <div className="md:col-span-5 relative z-10 flex flex-col">
              {/* git log style index */}
              <ol className={`hidden md:block mb-10 ${MONO} text-[12px]`}>
                {WORK.map((x, i) => (
                  <li key={x.slug}>
                    <button type="button" onClick={() => jump(i)} className={`group flex items-center gap-3 py-1 transition-colors ${i === active ? 'text-[var(--dv-ink)]' : 'text-[var(--dv-muted)] hover:text-[var(--dv-ink)]'}`}>
                      <span className={`w-2.5 h-2.5 rounded-full border transition-colors ${i === active ? 'bg-[var(--dv-accent)] border-[var(--dv-accent)]' : 'border-[var(--dv-line-strong)]'}`} />
                      {x.title}
                    </button>
                  </li>
                ))}
              </ol>
              <div className={`flex items-center gap-4 ${MONO} text-[12px] text-[var(--dv-muted)]`}>
                <span className="tabular-nums">{String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
                <span className="relative h-px flex-1 max-w-40 bg-[var(--dv-line-strong)] overflow-hidden"><span className="absolute inset-y-0 left-0 w-full origin-left bg-[var(--dv-accent)] [transform:scaleX(var(--dv-prog,0))]" /></span>
              </div>
              <div key={w.slug} className="dv-swap">
                <h3 className="mt-4 md:mt-5 font-display font-medium text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[0.98] tracking-[-0.045em] text-[var(--dv-ink)]">{w.title}</h3>
                <div className={`mt-2 ${MONO} text-[12px] text-[var(--dv-muted)]`}>{w.role}</div>
                <p className="mt-4 text-[15px] md:text-[16px] leading-relaxed text-[var(--dv-muted)] max-w-md line-clamp-3 md:line-clamp-none">{w.line}</p>
                <div className={`mt-4 hidden md:block ${MONO} text-[12px] text-[var(--dv-muted)]`}>{w.stack.join(' / ')}</div>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
                  <TextLink to={`/work/${w.slug}`}>Case study →</TextLink>
                  {w.code_url && <TextLink href={w.code_url}>Code ↗</TextLink>}
                  {w.live && <TextLink href={w.live}>Live ↗</TextLink>}
                </div>
              </div>
            </div>
            <div className="md:col-span-7 h-[38svh] md:h-[64svh] relative [perspective:1800px]">
              <div ref={stage} className="absolute inset-0 [transform-style:preserve-3d] will-change-transform">
                {WORK.map((x) => <Panel key={x.slug} w={x} />)}
              </div>
            </div>
          </Wrap>
        </div>
      )}
    </section>
  );
};

/* ---------------- Terminal ---------------- */
const Shell = () => (
  <section id="terminal" data-jarvis-explain="A live terminal: run commands like help, ls, cat, git log and swap-links." className="jarvis-section pt-20 md:pt-28 border-t border-[var(--dv-line)]">
    <DevTerminal
      work={WORK}
      links={{ github: GITHUB, linkedin: LINKEDIN, instagram: INSTAGRAM, email: EMAIL }}
      repos={REPOS.length}
      aside={(
        <>
          <Kinetic text="Ask the repos." className="text-[clamp(2.8rem,5.6vw,5.4rem)]" />
          <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-[var(--dv-muted)]">A real shell over my projects and commits. Type help, or pick a command below.</p>
        </>
      )}
    />
  </section>
);

/* ---------------- Architecture: two systems traced on a board ---------------- */
const Flows = () => (
  <section id="architecture" data-jarvis-explain="How TandemBridge and Auto-QA work inside, traced step by step as you scroll." className="jarvis-section pt-20 md:pt-28 border-t border-[var(--dv-line)]">
    <Wrap className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <Kinetic text="How it runs." className="text-[clamp(2.6rem,7vw,6.5rem)]" />
      <span className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>Traced from each repo's own docs and code.</span>
    </Wrap>
    <DevFlows />
  </section>
);

// The page below the fold is built one section at a time once the opening has played,
// or all at once on the first touch, scroll or key. Building it up front froze phones
// for over a second, right when the headline should appear.
const BELOW = 5;
const WAKE = ['pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'];
const useStagedMount = () => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    let id = 0;
    let n = 0;
    const idle = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 30);
    const off = () => WAKE.forEach((e) => window.removeEventListener(e, all, true));
    const next = () => {
      if (n >= BELOW) { off(); return; }
      n += 1;
      setStep(n);
      idle(next);
    };
    const all = () => { off(); clearTimeout(id); n = BELOW; setStep(BELOW); };
    const begin = () => { clearTimeout(id); id = setTimeout(next, 1300); }; // after the headline has risen
    id = setTimeout(next, 4000);
    if (window.__appReady) begin();
    else window.addEventListener('app-ready', begin, { once: true });
    const arm = setTimeout(() => WAKE.forEach((e) => window.addEventListener(e, all, { capture: true, passive: true })), 0);
    return () => { clearTimeout(id); clearTimeout(arm); n = BELOW; off(); window.removeEventListener('app-ready', begin); };
  }, []);
  // the page has its full height now: let every scroll position settle on it
  useEffect(() => { if (step >= BELOW) ScrollTrigger.refresh(); }, [step]);
  return step;
};

export const DeveloperHome = () => {
  const root = useRef(null);
  const step = useStagedMount();
  const below = step >= 2;
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Desktop with motion: hero and work become one flight through the commit city.
  const [flight, setFlight] = useState(() => typeof window !== 'undefined'
    && window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches && !reduced());
  const onFlightFail = useCallback(() => setFlight(false), []);

  // Floating controls shrink into the gutters once the hero is behind you,
  // and the page turns dark (light theme) for the terminal and the architecture.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const onScroll = () => {
      if (scrollY > innerHeight * 0.5) html.dataset.hud = 'compact';
      else delete html.dataset.hud;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); delete html.dataset.hud; };
  }, []);

  useLayoutEffect(() => {
    if (!below) return undefined;
    const el = root.current;
    let id = 0;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#terminal',
        endTrigger: '#architecture',
        start: 'top 55%',
        end: 'bottom 45%',
        // the background fades; the rest of the palette follows once, halfway through
        onToggle: ({ isActive }) => {
          el.classList.toggle('dv-dusk', isActive);
          clearTimeout(id);
          id = setTimeout(() => el.classList.toggle('dv-night', isActive), 190);
        },
      });
    }, root);
    return () => { clearTimeout(id); ctx.revert(); el.classList.remove('dv-dusk', 'dv-night'); };
  }, [below]);

  return (
    <div ref={root} className="dv">
      {flight ? (
        <CityJourney items={WORK} links={{ github: GITHUB, linkedin: LINKEDIN, instagram: INSTAGRAM }} TextLink={TextLink} onFail={onFlightFail} />
      ) : (
        <>
          <Hero />
          <Work />
        </>
      )}
      {step >= 1 && <Shell />}
      {step >= 2 && <Flows />}
      {step >= 3 && <DevRepos repos={REPOS} Kinetic={Kinetic} />}
      {step >= 4 && <DevSwap links={{ github: GITHUB, linkedin: LINKEDIN, instagram: INSTAGRAM }} Kinetic={Kinetic} />}
      {step >= 5 && <Footer />}
    </div>
  );
};

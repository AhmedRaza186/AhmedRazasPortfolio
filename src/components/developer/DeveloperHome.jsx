import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { TransitionLink } from '../ui/TransitionLink';
import { Footer } from '../layout/Footer';
import { EMAIL_RE, sendMail, EMAIL } from '../client/ClientContact';
import { useSound } from '../../context/SoundContext';
import { projects } from '../../data/projects';
import { siteConfig } from '../../data/site';
import { ACTIVITY } from '../../data/devActivity';
import { CommitCity } from './CommitCity';
import { DevTerminal } from './DevTerminal';
import { DevFlows } from './DevFlows';
import { Magnetic } from '../ui/Magnetic';
import { createWorkGL } from './workGL';
import { CityJourney } from './CityJourney';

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
  if (failed) return <Wrap className="absolute inset-x-0 bottom-8"><Graph /></Wrap>;
  return (
    <figure className="absolute inset-0 m-0">
      <div className="absolute inset-0 cursor-crosshair">
        <CommitCity weeks={weeks} onHover={setTip} onFail={onFail} shift={weeks < 53 ? 0.3 : 0.27} />
      </div>
      <Wrap className="absolute inset-x-0 bottom-5 pointer-events-none">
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
    <section ref={ref} data-jarvis-explain={`Ahmed Raza, full-stack engineer at Graymat. The grid shows his real commits: ${ACTIVITY.total} across ${ACTIVITY.repos} public repos in the last year.`} className="jarvis-section relative -mt-24 md:-mt-32 h-[100svh] min-h-[680px] overflow-hidden border-b border-[var(--dv-line)]">
      <City />
      <Wrap className="dv-hero-copy relative z-10 pt-32 md:pt-40 pointer-events-none">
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
          <p className="dv-rise md:col-span-6 text-base md:text-lg leading-relaxed text-[var(--dv-muted)] max-w-lg">Job pipelines, AI dev tools and the tests that keep them honest. This page shows the real thing: my commits, my code, my repos.</p>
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
        <img src={w.img} alt={`${w.title} screen`} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]" />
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
  { slug: 'tradesift', role: '2026', line: 'Trade compliance: pulls the facts out of trade documents and cross-checks them before anyone types them into a system.', img: '/assets/projects/TradeSift/Dashboard.jpeg', note: 'Private codebase', shots: ['Dashboard', 'ImportGateIn', 'ReviewExtraction', 'humanReview'].map((n) => `/assets/projects/TradeSift/${n}.jpeg`) },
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
          <img src={w.img} alt={`${w.title} screen`} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top" />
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
    const stageEl = stage.current;
    if (window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) {
      gl = createWorkGL({ host: pin.current, box: stage.current.parentElement, items: WORK });
      gl?.whenReady(() => { stageEl.style.visibility = 'hidden'; });
    }
    const draw = (p) => { apply(p); gl?.apply(p); };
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
    raf = requestAnimationFrame(tick);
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

/* ---------------- Repos ---------------- */
// A thumbnail that follows the cursor over the repo table (mouse only)
const Preview = ({ src }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || reduced()) return undefined;
    const pos = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    const move = (e) => { pos.tx = e.clientX; pos.ty = e.clientY; };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      pos.x += (pos.tx - pos.x) * 0.18;
      pos.y += (pos.ty - pos.y) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${pos.x + 24}px, ${pos.y - 90}px, 0)`;
    };
    window.addEventListener('pointermove', move);
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="hidden md:block fixed left-0 top-0 z-40 pointer-events-none">
      <div className={`w-64 aspect-[16/10] overflow-hidden border border-[var(--dv-line-strong)] bg-[var(--dv-surface)] shadow-2xl transition-[opacity,transform] duration-300 ${src ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
        {src && <img src={src} alt="" className="w-full h-full object-cover object-top" />}
      </div>
    </div>
  );
};

const Repos = () => {
  const [all, setAll] = useState(false);
  const [hover, setHover] = useState(null);
  const list = all ? REPOS : REPOS.slice(0, 8);
  return (
    <section id="repos" data-jarvis-explain={`Ahmed's ${REPOS.length} public repositories that appear on this site.`} className="jarvis-section py-20 md:py-28 border-t border-[var(--dv-line)]">
      <Wrap>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <Kinetic text="Repos" className="text-[clamp(4rem,13vw,12rem)]" />
          <span className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>{REPOS.length} public</span>
        </div>
        <table className="mt-10 w-full text-left">
          <thead className={`${MONO} text-[11px] uppercase tracking-[0.12em] text-[var(--dv-muted)]`}>
            <tr className="border-b border-[var(--dv-line-strong)]">
              <th className="py-3 font-normal">Name</th>
              <th className="py-3 font-normal hidden md:table-cell">Stack</th>
              <th className="py-3 font-normal hidden sm:table-cell text-right">Year</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.slug} onMouseEnter={() => setHover(p.uiScreenshots?.[0] || p.thumbnail || null)} onMouseLeave={() => setHover(null)} className="group border-b border-[var(--dv-line)]">
                <td className="py-4">
                  <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-baseline gap-2 text-[17px] text-[var(--dv-ink)] group-hover:text-[var(--dv-accent)] group-hover:translate-x-2 transition-[color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                    {p.title}<span className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>{p.githubUrl.split('/').pop()} ↗</span>
                  </a>
                </td>
                <td className={`py-4 hidden md:table-cell ${MONO} text-[12px] text-[var(--dv-muted)]`}>{(p.technologies || []).slice(0, 3).join(' / ')}</td>
                <td className={`py-4 hidden sm:table-cell text-right ${MONO} text-[12px] text-[var(--dv-muted)] tabular-nums`}>{p.year}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Preview src={hover} />
        {REPOS.length > 8 && (
          <button type="button" onClick={() => setAll((v) => !v)} className="mt-6 text-[15px] text-[var(--dv-ink)] underline decoration-[var(--dv-line-strong)] underline-offset-[5px] hover:decoration-[var(--dv-accent)] hover:text-[var(--dv-accent)] transition-colors">
            {all ? 'Show fewer' : `Show all ${REPOS.length}`}
          </button>
        )}
      </Wrap>
    </section>
  );
};

/* ---------------- Swap links ---------------- */
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());

const FieldRow = ({ label, children, error }) => (
  <label className="block">
    <span className={`block ${MONO} text-[11px] uppercase tracking-[0.12em] text-[var(--dv-muted)]`}>{label}</span>
    <span className="dv-field relative block">{children}<span className="dv-uline" aria-hidden="true" /></span>
    {error && <span className="mt-1.5 block text-[13px] text-red-500">{error}</span>}
  </label>
);

const SwapForm = () => {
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

  const field = (k) => `w-full border-0 border-b ${bad.includes(k) ? 'border-red-500' : 'border-[var(--dv-line-strong)]'} bg-transparent px-0 py-2.5 text-[17px] text-[var(--dv-ink)] placeholder:text-[var(--dv-muted)]/70 focus:outline-none transition-colors rounded-none`;
  const err = (k, msg) => (bad.includes(k) ? msg : null);

  if (status === 'sent') {
    return (
      <div className="py-10 border-t border-[var(--dv-line-strong)]">
        <div className="font-display font-medium text-3xl md:text-4xl tracking-[-0.04em] text-[var(--dv-ink)]">Got your links.</div>
        <p className="mt-3 text-[16px] text-[var(--dv-muted)]">I'll look through your work and reply from {EMAIL}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid sm:grid-cols-2 gap-x-8 gap-y-7">
      <FieldRow label="Name"><input value={f.name} onChange={set('name')} autoComplete="name" className={field('name')} placeholder="Your name" /></FieldRow>
      <FieldRow label="Email *" error={err('email', 'Add an email I can reply to.')}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" className={field('email')} placeholder="So I can reply" aria-invalid={bad.includes('email')} /></FieldRow>
      <FieldRow label="GitHub" error={err('github', 'Use a github.com link.')}><input value={f.github} onChange={set('github')} className={field('github')} placeholder="github.com/you" aria-invalid={bad.includes('github')} /></FieldRow>
      <FieldRow label="LinkedIn" error={err('linkedin', 'Use a linkedin.com link.')}><input value={f.linkedin} onChange={set('linkedin')} className={field('linkedin')} placeholder="linkedin.com/in/you" aria-invalid={bad.includes('linkedin')} /></FieldRow>
      <div className="sm:col-span-2"><FieldRow label="Instagram"><input value={f.instagram} onChange={set('instagram')} className={field('instagram')} placeholder="@you" /></FieldRow></div>
      <div className="sm:col-span-2"><FieldRow label="What should we build?"><textarea value={f.idea} onChange={set('idea')} rows={2} className={`${field('idea')} resize-none`} placeholder="An idea, a repo you want help with, or just hi" /></FieldRow></div>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-5">
        <Magnetic>
          <button type="submit" data-cursor-magnetic disabled={status === 'sending'} className="bg-[var(--dv-ink)] text-[var(--dv-bg)] px-6 py-3.5 text-[15px] font-medium hover:bg-[var(--dv-accent)] transition-colors active:scale-[0.97] disabled:opacity-60">
            {status === 'sending' ? 'Sending…' : 'Send my links →'}
          </button>
        </Magnetic>
        {status === 'error' && <span role="alert" className="text-sm text-red-500">That didn't send. Email me at {EMAIL} instead.</span>}
      </div>
    </form>
  );
};

const Swap = () => (
  <section id="swap" data-jarvis-explain="Developers can send Ahmed their GitHub, LinkedIn and Instagram with an idea, or find him on those sites." className="jarvis-section py-20 md:py-28 border-t border-[var(--dv-line)]">
    <Wrap className="grid lg:grid-cols-12 gap-12 lg:gap-16">
      <div className="lg:col-span-5">
        <Kinetic text="Swap links." className="text-[clamp(3rem,7vw,6.5rem)]" />
        <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-[var(--dv-muted)]">Send me yours and I'll go through your work. If there's something we can build together, I'll say so.</p>
        <dl className={`mt-10 grid grid-cols-[6rem_1fr] gap-y-3 ${MONO} text-[13px]`}>
          <dt className="text-[var(--dv-muted)]">GitHub</dt><dd><TextLink href={GITHUB}>AhmedRaza186</TextLink></dd>
          <dt className="text-[var(--dv-muted)]">LinkedIn</dt><dd><TextLink href={LINKEDIN}>ahmed-raza-mun</TextLink></dd>
          <dt className="text-[var(--dv-muted)]">Instagram</dt><dd><TextLink href={INSTAGRAM}>the_ahmed__raza</TextLink></dd>
          <dt className="text-[var(--dv-muted)]">Email</dt><dd><TextLink href={`mailto:${EMAIL}`}>{EMAIL}</TextLink></dd>
        </dl>
      </div>
      <div className="lg:col-span-7"><SwapForm /></div>
    </Wrap>
  </section>
);

export const DeveloperHome = () => {
  const root = useRef(null);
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
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#terminal',
        endTrigger: '#architecture',
        start: 'top 55%',
        end: 'bottom 45%',
        toggleClass: { targets: root.current, className: 'dv-night' },
      });
    }, root);
    return () => { window.removeEventListener('scroll', onScroll); delete html.dataset.hud; ctx.revert(); };
  }, []);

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
      <Shell />
      <Flows />
      <Repos />
      <Swap />
      <Footer />
    </div>
  );
};

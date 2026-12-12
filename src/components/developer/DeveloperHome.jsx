import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

const REPOS = projects.filter((p) => p.githubUrl);

const WORK = [
  { slug: 'graymat', img: '/assets/projects/Graymat/screen-1.webp', line: 'My day job. A multi-tenant operations platform running COD brands across six countries.' },
  { slug: 'chota-boss-os', img: '/assets/projects/ChotaBoss/screen-1.webp', line: 'An internal OS for a trading company. Sales, stock, cash and an AI assistant, with 393 tests.' },
  { slug: 'auto-qa', img: '/assets/projects/AutoQA/thumbnail.png', line: 'Connect a repo and get Playwright tests, real runs and a report people can read.' },
  { slug: 'tradesift', img: '/assets/projects/TradeSift/Dashboard.jpeg', line: 'Cross-checks the facts across trade documents before anyone types them in.' },
  { slug: 'tandembridge', img: '/assets/projects/TandemBridge/watch-terminal.svg', line: 'A team of AI coding agents that plan, build, review and commit, watched from one terminal.', wide: true },
].map((w) => {
  const p = bySlug(w.slug);
  return { ...w, title: p.title, tags: (p.technologies || []).slice(0, 4), code: p.githubUrl, live: p.liveUrl };
});

/* ---------------- Shared bits ---------------- */
const ArrowBtn = ({ children, href, to, solid = false, onClick }) => {
  const cls = `group inline-flex items-center gap-3 rounded-full pl-5 pr-1.5 py-1.5 text-[15px] font-medium transition-[background-color,color,transform] duration-300 active:scale-[0.97] ${solid ? 'bg-[var(--dv-ink)] text-[var(--dv-bg)] hover:bg-[var(--dv-accent)] hover:text-[var(--dv-bg)]' : 'border border-[var(--dv-line-strong)] text-[var(--dv-ink)] hover:border-[var(--dv-ink)]'}`;
  const dot = (
    <span className={`grid place-items-center w-8 h-8 rounded-full ${solid ? 'bg-[var(--dv-bg)] text-[var(--dv-ink)]' : 'bg-[var(--dv-ink)] text-[var(--dv-bg)]'}`}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="transition-transform duration-300 group-hover:rotate-45" aria-hidden="true"><path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
  if (to) return <TransitionLink to={to} className={cls}>{children}{dot}</TransitionLink>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{children}{dot}</button>;
  const local = href.startsWith('#') || href.startsWith('mailto');
  return <a href={href} target={local ? undefined : '_blank'} rel={local ? undefined : 'noopener noreferrer'} className={cls}>{children}{dot}</a>;
};

// Heading with a rule that draws in once it is on screen
const Title = ({ children, aside }) => {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref}>
      <div className="flex items-end justify-between gap-6">
        <h2 className="font-display font-medium text-[clamp(2.4rem,5vw,4.25rem)] leading-[1] tracking-[-0.04em] text-[var(--dv-ink)]">{children}</h2>
        {aside}
      </div>
      <div className={`mt-6 h-px bg-[var(--dv-line-strong)] origin-left transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? 'scale-x-100' : 'scale-x-0'}`} />
    </div>
  );
};

const Wrap = ({ children, className = '' }) => <div className={`max-w-[1320px] mx-auto px-5 md:px-10 ${className}`}>{children}</div>;

/* ---------------- Hero ---------------- */
const SLIDES = WORK.filter((w) => !w.wide);

const Hero = () => {
  const ref = useRef(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (reduced()) return undefined;
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 3800);
    return () => clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    const still = reduced();
    const ctx = gsap.context(() => {
      if (still) return;
      const rise = el.querySelectorAll('.dv-rise');
      gsap.set(rise, { yPercent: 105 });
      gsap.set('.dv-frame', { y: 80, opacity: 0 });
      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        ctx.add(() => {
          gsap.fromTo(rise, { yPercent: 105 }, { yPercent: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
          gsap.fromTo('.dv-frame', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out', delay: 0.35 });
        });
      };
      if (window.__appReady) requestAnimationFrame(play);
      window.addEventListener('app-ready', play, { once: true });
      setTimeout(play, 1600);
      // the work frame opens up to full width as you scroll into it
      gsap.fromTo('.dv-frame-inner', { scale: 0.88 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.dv-frame', start: 'top 85%', end: 'top 15%', scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} data-jarvis-explain="Ahmed Raza, full-stack engineer at Graymat. Below the headline, his work cycles through Graymat, Chota Boss OS, Auto-QA and TradeSift." className="jarvis-section relative -mt-24 md:-mt-32 pt-36 md:pt-48 pb-10">
      <Wrap>
        <h1 className="font-display font-medium text-[clamp(2.9rem,7.4vw,7rem)] leading-[0.98] tracking-[-0.05em]">
          <span className="block overflow-hidden pb-[0.06em]"><span className="dv-rise block text-[var(--dv-ink)]">I build software</span></span>
          <span className="block overflow-hidden pb-[0.08em]"><span className="dv-rise block text-[var(--dv-accent)]">that holds up in production.</span></span>
        </h1>
        <div className="mt-8 md:mt-10 grid md:grid-cols-12 gap-8 items-end">
          <p className="md:col-span-6 overflow-hidden text-lg md:text-xl leading-relaxed text-[var(--dv-muted)]">
            <span className="dv-rise block">I'm Ahmed, a full-stack engineer at Graymat. Job pipelines, AI dev tools and the tests that keep them honest.</span>
          </p>
          <div className="md:col-span-6 md:justify-self-end overflow-hidden">
            <div className="dv-rise flex flex-wrap gap-3">
              <ArrowBtn href="#work" solid>See the work</ArrowBtn>
              <ArrowBtn href="#swap">Swap links</ArrowBtn>
            </div>
          </div>
        </div>
      </Wrap>

      <Wrap className="mt-14 md:mt-20">
        <div className="dv-frame">
          <div className="dv-frame-inner relative aspect-[16/10] md:aspect-[16/8.4] rounded-[22px] md:rounded-[28px] overflow-hidden bg-[var(--dv-surface)] border border-[var(--dv-line)] will-change-transform">
            {SLIDES.map((s, i) => (
              <img key={s.slug} src={s.img} alt={i === slide ? `${s.title} screen` : ''} loading={i ? 'lazy' : 'eager'}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-[opacity,transform] duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] ${i === slide ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.04]'}`} />
            ))}
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
            <div className="absolute left-4 right-4 bottom-4 md:left-6 md:right-6 md:bottom-6 flex items-end justify-between gap-4">
              <TransitionLink to={`/work/${SLIDES[slide].slug}`} className="group inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-4 py-2 text-sm font-medium text-[#141416] hover:bg-white transition-colors">
                {SLIDES[slide].title}<span className="transition-transform group-hover:translate-x-0.5">→</span>
              </TransitionLink>
              <div className="flex gap-1.5">
                {SLIDES.map((s, i) => (
                  <button key={s.slug} type="button" onClick={() => setSlide(i)} aria-label={`Show ${s.title}`} className="grid place-items-center w-6 h-6">
                    <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === slide ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
};

/* ---------------- Intro ---------------- */
const FACTS = [
  { k: 'Based in', v: 'Karachi', s: 'Pakistan' },
  { k: 'Working at', v: 'Graymat', s: 'IDM Pakistan, since Aug 2026' },
  { k: 'Most tests', v: '393', s: 'on Chota Boss OS' },
];

const Intro = () => (
  <section data-jarvis-explain="A short introduction: Ahmed is based in Karachi and works at Graymat as a full-stack engineer." className="jarvis-section py-20 md:py-32">
    <Wrap>
      <Title>Hey, I'm Ahmed.</Title>
      <div className="mt-10 md:mt-14 grid md:grid-cols-12 gap-8 md:gap-14 items-start">
        <div className="md:col-span-5">
          <div className="group aspect-[4/5] rounded-[22px] overflow-hidden bg-[var(--dv-surface)]">
            <img src="/assets/personal/ahmedRazaPhoto-clean.jpg" alt="Ahmed Raza" loading="lazy" className="w-full h-full object-cover object-[50%_60%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]" />
          </div>
        </div>
        <div className="md:col-span-7">
          <p className="text-[clamp(1.35rem,2.2vw,1.9rem)] leading-[1.35] tracking-[-0.015em] text-[var(--dv-ink)]">
            I like the unglamorous parts: the job that runs at 3am, the webhook that arrives twice, the test that catches it. Most of my work is TypeScript end to end, Postgres underneath, and AI wired in where it earns its place.
          </p>
          <div className="mt-10 grid sm:grid-cols-3 gap-3">
            {FACTS.map((f) => (
              <div key={f.k} className="rounded-2xl border border-[var(--dv-line)] bg-[var(--dv-surface)] p-5">
                <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--dv-muted)]">{f.k}</div>
                <div className="mt-3 font-display text-2xl tracking-[-0.03em] text-[var(--dv-ink)]">{f.v}</div>
                <div className="mt-1 text-sm text-[var(--dv-muted)]">{f.s}</div>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <ArrowBtn href={GITHUB} solid>GitHub</ArrowBtn>
            <ArrowBtn to="/experience">My experience</ArrowBtn>
          </div>
        </div>
      </div>
    </Wrap>
  </section>
);

/* ---------------- Stack strip ---------------- */
const STACK = ['Next.js', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Drizzle ORM', 'Prisma', 'Express', 'MCP', 'Playwright', 'Vitest', 'Gemini AI', 'Shopify API', 'WhatsApp Cloud API', 'GSAP', 'Tailwind CSS'];

const Stack = () => (
  <section aria-label="Tools I use" className="py-8 border-y border-[var(--dv-line)]">
    <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      {[0, 1].map((k) => (
        <div key={k} aria-hidden={k === 1} className="flex shrink-0 items-center gap-10 pr-10 animate-[dh-marquee_45s_linear_infinite] motion-reduce:animate-none">
          {STACK.map((t) => (
            <span key={t} className="inline-flex items-center gap-10 whitespace-nowrap font-display text-2xl md:text-3xl tracking-[-0.03em] text-[var(--dv-muted)]">
              {t}<span className="w-1.5 h-1.5 rounded-full bg-[var(--dv-accent)]" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </section>
);

/* ---------------- Selected work ---------------- */
const WorkCard = ({ w }) => (
  <article className={w.wide ? 'md:col-span-2' : ''}>
    <TransitionLink to={`/work/${w.slug}`} className="group block">
      <div className={`relative overflow-hidden rounded-[20px] border border-[var(--dv-line)] ${w.wide ? 'aspect-[16/9] md:aspect-[21/8] bg-[#0b0d12]' : 'aspect-[4/3] bg-[var(--dv-surface)]'}`}>
        <img src={w.img} alt={`${w.title} screen`} loading="lazy" className={`absolute inset-0 w-full h-full ${w.wide ? 'object-contain p-6 md:p-10' : 'object-cover object-top'} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]`} />
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display font-medium text-2xl md:text-[1.7rem] tracking-[-0.03em] text-[var(--dv-ink)]">{w.title}</h3>
          <p className="mt-1.5 max-w-xl text-[15px] md:text-base leading-relaxed text-[var(--dv-muted)]">{w.line}</p>
        </div>
        <span aria-hidden="true" className="mt-1 grid place-items-center shrink-0 w-10 h-10 rounded-full border border-[var(--dv-line-strong)] text-[var(--dv-ink)] transition-[background-color,color,transform] duration-300 group-hover:bg-[var(--dv-ink)] group-hover:text-[var(--dv-bg)] group-hover:-rotate-45">→</span>
      </div>
    </TransitionLink>
    <div className="mt-4 flex flex-wrap gap-1.5">
      {w.tags.map((t) => <span key={t} className="rounded-full border border-[var(--dv-line)] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[var(--dv-muted)]">{t}</span>)}
      {w.code && <a href={w.code} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[var(--dv-surface)] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[var(--dv-ink)] hover:bg-[var(--dv-ink)] hover:text-[var(--dv-bg)] transition-colors">Code ↗</a>}
      {w.live && <a href={w.live} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[var(--dv-surface)] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[var(--dv-ink)] hover:bg-[var(--dv-ink)] hover:text-[var(--dv-bg)] transition-colors">Live ↗</a>}
    </div>
  </article>
);

const Work = () => (
  <section id="work" data-jarvis-explain="Ahmed's selected work: Graymat, Chota Boss OS, Auto-QA, TradeSift and TandemBridge. Each opens its case study." className="jarvis-section py-20 md:py-32">
    <Wrap>
      <Title aside={<TransitionLink to="/work" className="hidden sm:inline-block text-[15px] text-[var(--dv-muted)] hover:text-[var(--dv-ink)] transition-colors pb-2">All projects →</TransitionLink>}>Selected work</Title>
      <div className="mt-10 md:mt-14 grid md:grid-cols-2 gap-x-6 gap-y-14 md:gap-y-20">
        {WORK.map((w) => <WorkCard key={w.slug} w={w} />)}
      </div>
    </Wrap>
  </section>
);

/* ---------------- What I build ---------------- */
const BUILD = [
  { t: 'Platforms and pipelines', d: 'Multi-tenant back ends where every client gets its own jobs, locks and retries. Ad, courier and warehouse integrations that keep running when an API has a bad day.', tags: ['Next.js', 'PostgreSQL', 'Drizzle', 'Webhooks'] },
  { t: 'AI dev tools and MCP', d: 'Agents that plan, build and review code, MCP servers that give assistants safe read-only tools, and shared memory between them.', tags: ['MCP', 'Claude Code', 'Gemini', 'SQLite'] },
  { t: 'Testing and QA', d: 'Playwright and Vitest suites that run in CI, integration tests on a real database, and tools that write tests for other people\'s repos.', tags: ['Playwright', 'Vitest', 'CI'] },
  { t: 'Interfaces and motion', d: 'Dashboards people use all day, and the occasional page like this one: React, Tailwind and GSAP, light and dark, fast on a phone.', tags: ['React', 'Tailwind', 'GSAP', 'three.js'] },
];

const Build = () => {
  const [open, setOpen] = useState(0);
  return (
    <section data-jarvis-explain="What Ahmed builds: platforms and pipelines, AI dev tools and MCP servers, testing and QA, and interfaces with motion." className="jarvis-section py-20 md:py-32">
      <Wrap>
        <Title>What I build</Title>
        <ul className="mt-4">
          {BUILD.map((b, i) => {
            const on = open === i;
            return (
              <li key={b.t} className="border-b border-[var(--dv-line)]">
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="group w-full flex items-center justify-between gap-6 py-6 md:py-8 text-left">
                  <span className={`font-display text-[clamp(1.6rem,3.2vw,2.6rem)] tracking-[-0.035em] transition-colors duration-300 ${on ? 'text-[var(--dv-ink)]' : 'text-[var(--dv-muted)] group-hover:text-[var(--dv-ink)]'}`}>{b.t}</span>
                  <span aria-hidden="true" className={`grid place-items-center shrink-0 w-10 h-10 rounded-full border border-[var(--dv-line-strong)] text-[var(--dv-ink)] transition-transform duration-500 ${on ? 'rotate-45' : ''}`}>+</span>
                </button>
                <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <div className="pb-8 grid md:grid-cols-12 gap-4">
                      <p className="md:col-span-7 text-base md:text-lg leading-relaxed text-[var(--dv-muted)]">{b.d}</p>
                      <div className="md:col-span-5 md:justify-self-end flex flex-wrap content-start gap-1.5">
                        {b.tags.map((t) => <span key={t} className="rounded-full border border-[var(--dv-line)] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[var(--dv-muted)]">{t}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Wrap>
    </section>
  );
};

/* ---------------- Repos ---------------- */
const Repos = () => {
  const [all, setAll] = useState(false);
  const list = all ? REPOS : REPOS.slice(0, 6);
  return (
    <section id="repos" data-jarvis-explain={`Ahmed's ${REPOS.length} public repositories on GitHub that appear on this site.`} className="jarvis-section py-20 md:py-32">
      <Wrap>
        <Title aside={<span className="hidden sm:block pb-2 text-[15px] text-[var(--dv-muted)]">{REPOS.length} public repos</span>}>Read the code</Title>
        <ul>
          {list.map((p) => (
            <li key={p.slug} className="border-b border-[var(--dv-line)]">
              <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[1fr_auto] md:grid-cols-[1.2fr_1fr_auto_auto] items-center gap-4 md:gap-8 py-5">
                <span className="font-display text-xl md:text-2xl tracking-[-0.03em] text-[var(--dv-ink)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2">{p.title}</span>
                <span className="hidden md:block text-sm text-[var(--dv-muted)] truncate">{(p.technologies || []).slice(0, 3).join(' · ')}</span>
                <span className="hidden md:block text-sm text-[var(--dv-muted)] tabular-nums">{p.year}</span>
                <span aria-hidden="true" className="text-[var(--dv-muted)] transition-[color,transform] duration-300 group-hover:text-[var(--dv-accent)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </a>
            </li>
          ))}
        </ul>
        {REPOS.length > 6 && (
          <div className="mt-8">
            <ArrowBtn onClick={() => setAll((v) => !v)}>{all ? 'Show fewer' : `Show all ${REPOS.length}`}</ArrowBtn>
          </div>
        )}
      </Wrap>
    </section>
  );
};

/* ---------------- Collaborate ---------------- */
const STEPS = [
  { n: '01', t: 'Swap links', d: 'Send your GitHub, LinkedIn or Instagram below. I look at every one.' },
  { n: '02', t: 'Pick something', d: 'A repo of yours, one of mine, or an idea neither of us has started.' },
  { n: '03', t: 'Build it', d: 'Pair on a call, review each other\'s PRs, and ship it.' },
];

const Together = () => (
  <section data-jarvis-explain="How to collaborate with Ahmed: swap links, pick a repo or idea, and build it together." className="jarvis-section py-20 md:py-32">
    <Wrap className="grid md:grid-cols-12 gap-10 md:gap-14">
      <div className="md:col-span-5">
        <h2 className="font-display font-medium text-[clamp(2.4rem,5vw,4.25rem)] leading-[1] tracking-[-0.04em] text-[var(--dv-ink)]">From hello<br />to first commit.</h2>
        <p className="mt-6 max-w-sm text-lg leading-relaxed text-[var(--dv-muted)]">No forms to nowhere. You write to me, I write back.</p>
      </div>
      <ol className="md:col-span-7 md:border-l border-[var(--dv-line)] md:pl-12">
        {STEPS.map((s) => (
          <li key={s.n} className="grid grid-cols-[3.5rem_1fr] gap-4 py-7 border-b border-[var(--dv-line)] last:border-0">
            <span className="font-display text-3xl tracking-[-0.04em] text-[var(--dv-accent)] tabular-nums">{s.n}</span>
            <div>
              <h3 className="font-display text-2xl tracking-[-0.03em] text-[var(--dv-ink)]">{s.t}</h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--dv-muted)]">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </Wrap>
  </section>
);

/* ---------------- Swap links (the closing card) ---------------- */
const isUrlOn = (v, host) => !v.trim() || new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i').test(v.trim());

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

  const field = (k) => `w-full rounded-xl border ${bad.includes(k) ? 'border-red-400' : 'border-white/15'} bg-white/[0.06] px-4 py-3 text-[15px] text-white placeholder:text-white/40 focus:outline-none focus:border-white/50 transition-colors`;
  const label = 'block mb-1.5 text-[11px] uppercase tracking-[0.14em] text-white/55';
  const err = (k, msg) => bad.includes(k) && <span className="mt-1.5 block text-[13px] text-red-300">{msg}</span>;

  if (status === 'sent') {
    return (
      <div className="min-h-[380px] flex flex-col justify-center">
        <div className="font-display font-medium text-4xl md:text-5xl tracking-[-0.04em] text-white">Got your links.</div>
        <p className="mt-4 text-lg text-white/65 max-w-sm">I'll look through your work and reply from {EMAIL}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid sm:grid-cols-2 gap-4">
      <label className="block"><span className={label}>Name</span><input value={f.name} onChange={set('name')} autoComplete="name" className={field('name')} placeholder="Your name" /></label>
      <label className="block"><span className={label}>Email *</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" className={field('email')} placeholder="So I can reply" aria-invalid={bad.includes('email')} />{err('email', 'Add an email I can reply to.')}</label>
      <label className="block"><span className={label}>GitHub</span><input value={f.github} onChange={set('github')} className={field('github')} placeholder="github.com/you" aria-invalid={bad.includes('github')} />{err('github', 'Use a github.com link.')}</label>
      <label className="block"><span className={label}>LinkedIn</span><input value={f.linkedin} onChange={set('linkedin')} className={field('linkedin')} placeholder="linkedin.com/in/you" aria-invalid={bad.includes('linkedin')} />{err('linkedin', 'Use a linkedin.com link.')}</label>
      <label className="block sm:col-span-2"><span className={label}>Instagram</span><input value={f.instagram} onChange={set('instagram')} className={field('instagram')} placeholder="@you" /></label>
      <label className="block sm:col-span-2"><span className={label}>What should we build?</span><textarea value={f.idea} onChange={set('idea')} rows={3} className={`${field('idea')} resize-none`} placeholder="An idea, a repo you want help with, or just hi" /></label>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
        <button type="submit" disabled={status === 'sending'} className="group inline-flex items-center gap-3 rounded-full bg-white text-[#141416] pl-5 pr-1.5 py-1.5 text-[15px] font-medium hover:bg-[var(--dv-accent-on-dark)] transition-colors active:scale-[0.97] disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Send my links'}
          <span className="grid place-items-center w-8 h-8 rounded-full bg-[#141416] text-white"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="transition-transform duration-300 group-hover:rotate-45" aria-hidden="true"><path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        </button>
        {status === 'error' && <span role="alert" className="text-sm text-red-300">That didn't send. Email me at {EMAIL} instead.</span>}
      </div>
    </form>
  );
};

const SOCIALS = [
  { label: 'GitHub', href: GITHUB },
  { label: 'LinkedIn', href: LINKEDIN },
  { label: 'Instagram', href: INSTAGRAM },
  { label: 'Email', href: `mailto:${EMAIL}` },
];

const Swap = () => (
  <section id="swap" data-jarvis-explain="Developers can send Ahmed their GitHub, LinkedIn and Instagram with an idea, or follow him on those sites." className="jarvis-section pt-6 pb-20 md:pb-28">
    <div className="max-w-[1320px] mx-auto px-3 md:px-6">
      <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px] bg-[#101114] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_10%_0%,rgba(122,146,255,0.30),transparent_60%),radial-gradient(60%_60%_at_100%_100%,rgba(122,146,255,0.12),transparent_60%)]" />
        <div className="relative grid lg:grid-cols-12 gap-12 p-7 md:p-14 lg:p-16">
          <div className="lg:col-span-5 flex flex-col">
            <h2 className="font-display font-medium text-[clamp(2.4rem,5vw,4.25rem)] leading-[1] tracking-[-0.04em]">Got a repo<br /><span className="text-[var(--dv-accent-on-dark)]">worth pairing on?</span></h2>
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/65">Share your links and I'll check out your work. Or find me here first.</p>
            <ul className="mt-10 lg:mt-auto pt-6 grid grid-cols-2 gap-x-6">
              {SOCIALS.map((s) => (
                <li key={s.label} className="border-t border-white/12">
                  <a href={s.href} target={s.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="group flex items-center justify-between py-3.5 text-[15px] text-white/80 hover:text-white transition-colors">
                    {s.label}<span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7"><SwapForm /></div>
        </div>
      </div>
    </div>
  </section>
);

export const DeveloperHome = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="dv">
      <Hero />
      <Intro />
      <Stack />
      <Work />
      <Build />
      <Repos />
      <Together />
      <Swap />
      <Footer />
    </div>
  );
};

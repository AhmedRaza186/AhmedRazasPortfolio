import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACTIVITY } from '../../data/devActivity';

gsap.registerPlugin(ScrollTrigger);

/*
 * A terminal the visitor can use. As it scrolls in, it opens out of a dot (the
 * HEAD node the city ends on) and opens with a hint to type help. The commands
 * on the left type themselves in only when clicked. Every answer comes from real data.
 * props: work [{ slug, title, line, stack, code_url, live }], links { github, linkedin, instagram, email }, repos (count),
 *        aside: node shown left of the window
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PROMPT = 'ahmed@karachi ~ %';
const TRY = [
  ['whoami', 'who this is'],
  ['ls', 'the projects'],
  ['cat auto-qa', 'one project in detail'],
  ['git log', 'my latest commits'],
  ['swap-links', 'send me yours'],
];

// The latest commits, newest first, from the activity log
const recentCommits = (n) => Object.entries(ACTIVITY.log)
  .map(([i, v]) => ({ i: Number(i), ...v }))
  .sort((a, b) => b.i - a.i)
  .slice(0, n)
  .map((c) => {
    const d = new Date(`${ACTIVITY.start}T00:00:00`);
    d.setDate(d.getDate() + c.i);
    return { ...c, date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) };
  });

// Output lines are [text, tone]; tone picks a colour
const T = { dim: 'text-white/40', ink: 'text-white/85', acc: 'text-[#9fb2ff]', ok: 'text-[#7ee2a8]', warn: 'text-[#e8c48a]', err: 'text-[#ff8f8f]' };

const useCommands = ({ work, links, repos, navigate }) => useMemo(() => {
  const bySlug = (s) => work.find((w) => w.slug === s || w.title.toLowerCase().replace(/\s+/g, '-') === s);
  const slugs = work.map((w) => w.slug);
  const cmds = {
    help: () => [
      ['Commands', 'dim'],
      ['  whoami              who this is', 'ink'],
      ['  ls                  the projects', 'ink'],
      ['  cat <project>       details, e.g. cat auto-qa', 'ink'],
      ['  open <project>      open its case study', 'ink'],
      ['  git log             my latest commits', 'ink'],
      ['  stack               what I build with', 'ink'],
      ['  repos               my public repos', 'ink'],
      ['  github | linkedin | instagram', 'ink'],
      ['  swap-links          send me yours', 'ink'],
      ['  clear', 'ink'],
    ],
    whoami: () => [
      ['Ahmed Raza', 'acc'],
      ['Full Stack Engineer at Graymat (IDM Pakistan) · Karachi', 'ink'],
      [`${ACTIVITY.total} commits across ${ACTIVITY.repos} public repos in the last 12 months`, 'dim'],
    ],
    ls: () => [[slugs.map((s) => `${s}/`).join('   '), 'acc']],
    cat: (arg) => {
      const w = bySlug(arg);
      if (!arg) return [['usage: cat <project>   (try: ls)', 'warn']];
      if (!w) return [[`cat: ${arg}: no such project. Try: ls`, 'err']];
      return [
        [`# ${w.title}`, 'acc'],
        [w.line, 'ink'],
        [`stack: ${w.stack.join(', ')}`, 'dim'],
        [`case study: /work/${w.slug}${w.code_url ? `   code: ${w.code_url}` : ''}${w.live ? `   live: ${w.live}` : ''}`, 'dim'],
        [`type "open ${w.slug}" to read the case study`, 'ok'],
      ];
    },
    open: (arg) => {
      const w = bySlug(arg);
      if (!w) return [[arg ? `open: ${arg}: no such project. Try: ls` : 'usage: open <project>', 'err']];
      setTimeout(() => navigate(`/work/${w.slug}`), 500);
      return [[`opening /work/${w.slug} …`, 'ok']];
    },
    git: (arg) => {
      if (!arg.startsWith('log')) return [[`git: '${arg || ''}' is not something this terminal does. Try: git log`, 'warn']];
      return recentCommits(7).map((c) => [`${c.hash}  ${c.date}  ${c.repos[0]}: ${c.msg}`, 'ink']);
    },
    stack: () => [
      ['Next.js  TypeScript  React  Node.js  Express', 'ink'],
      ['PostgreSQL  Drizzle  Prisma  MongoDB', 'ink'],
      ['MCP  Playwright  Vitest  GSAP  three.js', 'ink'],
    ],
    repos: () => [[`${repos} public repos on github.com/AhmedRaza186. Type "github" to open.`, 'ink']],
    github: () => { window.open(links.github, '_blank', 'noopener'); return [['opening GitHub ↗', 'ok']]; },
    linkedin: () => { window.open(links.linkedin, '_blank', 'noopener'); return [['opening LinkedIn ↗', 'ok']]; },
    instagram: () => { window.open(links.instagram, '_blank', 'noopener'); return [['opening Instagram ↗', 'ok']]; },
    'swap-links': () => {
      setTimeout(() => {
        document.getElementById('swap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => document.querySelector('#swap input[autocomplete="name"]')?.focus({ preventScroll: true }), 900);
      }, 300);
      return [['taking you to the form …', 'ok']];
    },
    sudo: () => [['Nice try. Swap links first, then we talk about root.', 'warn']],
  };
  cmds.contact = cmds['swap-links'];
  cmds.projects = cmds.ls;
  return cmds;
}, [work, links, repos, navigate]);

export const DevTerminal = ({ work, links, repos, aside }) => {
  const navigate = useNavigate();
  const commands = useCommands({ work, links, repos, navigate });
  const run = (raw) => {
    const [name, ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(' ');
    if (!name) return [];
    const fn = commands[name.toLowerCase()];
    return fn ? fn(arg) : [[`command not found: ${name}. Type "help".`, 'err']];
  };

  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [past, setPast] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const pin = useRef(null);
  const win = useRef(null);
  const body = useRef(null);
  const field = useRef(null);
  const ring = useRef(null);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      // the window opens out of a dot and settles flat
      // a white HEAD dot grows into a ring; the window is cut to the same circle
      const w = win.current;
      const r = ring.current;
      const o = { k: 0 };
      const draw = () => {
        const full = Math.hypot(w.offsetWidth, w.offsetHeight) / 2 + 4;
        const rad = 7 + (full - 7) * o.k;
        w.style.clipPath = o.k >= 1 ? 'none' : `circle(${rad}px at 50% 50%)`;
        r.style.width = `${rad * 2}px`;
        r.style.height = `${rad * 2}px`;
        r.style.opacity = String(o.k >= 1 ? 0 : 1 - Math.max(0, (o.k - 0.75) / 0.25));
        r.style.background = `rgba(255,255,255,${Math.max(0, 1 - o.k * 6)})`;
      };
      draw();
      const tl = gsap.timeline({ scrollTrigger: { trigger: pin.current, start: 'top 80%', end: 'top 15%', scrub: 0.6 } });
      tl.to(o, { k: 1, ease: 'power2.in', duration: 1, onUpdate: draw }, 0)
        .fromTo(w, { rotateX: 18, scale: 0.9 }, { rotateX: 0, scale: 1, ease: 'power2.out', duration: 1 }, 0)
        .fromTo(pin.current.querySelectorAll('.dv-try'), { opacity: 0, x: -24 }, { opacity: 1, x: 0, stagger: 0.08, duration: 0.5, ease: 'power2.out' }, 0.45);
    }, pin);
    return () => ctx.revert();
  }, []);

  // a clicked suggestion types itself into the prompt, then runs
  const typing = useRef(0);
  useEffect(() => () => clearInterval(typing.current), []);
  const runNow = (cmd) => {
    if (cmd === 'clear') { setHistory([]); return; }
    setPast((p) => [cmd, ...p].slice(0, 30));
    setHistory((h) => [...h, { cmd, out: run(cmd) }]);
  };
  const typeOut = (cmd) => {
    clearInterval(typing.current);
    field.current?.focus({ preventScroll: true });
    if (reduced()) { setInput(''); runNow(cmd); return; }
    let n = 0;
    typing.current = setInterval(() => {
      n += 1;
      setInput(cmd.slice(0, n));
      if (n >= cmd.length) {
        clearInterval(typing.current);
        setTimeout(() => { setInput(''); runNow(cmd); }, 220);
      }
    }, 45);
  };
  const head = recentCommits(1)[0];

  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  const submit = (e) => {
    e.preventDefault();
    const cmd = input;
    setInput('');
    setCursor(-1);
    if (!cmd.trim()) return;
    runNow(cmd.trim());
  };

  const onKey = (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(past.length - 1, cursor + 1); if (past[n] !== undefined) { setCursor(n); setInput(past[n]); } }
    if (e.key === 'ArrowDown') { e.preventDefault(); const n = cursor - 1; setCursor(n); setInput(n >= 0 ? past[n] : ''); }
    if (e.key === 'Tab') {
      e.preventDefault();
      const [name, arg = ''] = input.split(/\s+/);
      if (input.includes(' ')) {
        const hit = work.map((w) => w.slug).find((s) => s.startsWith(arg));
        if (hit) setInput(`${name} ${hit}`);
      } else {
        const hit = Object.keys(commands).find((c) => c.startsWith(name));
        if (hit) setInput(hit);
      }
    }
  };

  const lines = history.map((h) => ({ ...h, done: true }));

  return (
    <div ref={pin} className="relative py-12 md:py-16 [perspective:1400px]">
      <div className="w-full max-w-[1320px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-x-10 gap-y-10 items-end">
        <div className="lg:col-span-4 min-w-0">
          {aside}
          <div className="mt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--dv-muted)]">Try</div>
          <ul className="mt-3 flex lg:flex-col gap-2 lg:gap-0 overflow-x-auto lg:overflow-visible -mx-5 px-5 lg:mx-0 lg:px-0 pb-1 lg:border-t border-[var(--dv-line)]">
            {TRY.map(([cmd, what]) => (
              <li key={cmd} className="dv-try shrink-0 lg:border-b border-[var(--dv-line)]">
                <button type="button" onClick={() => typeOut(cmd)}
                  className="group w-full flex items-baseline justify-between gap-4 min-h-11 px-3 lg:px-0 border lg:border-0 border-[var(--dv-line)] font-mono text-[13px] text-left text-[var(--dv-ink)] hover:text-[var(--dv-accent)] transition-colors">
                  <span className="whitespace-nowrap"><span className="text-[var(--dv-muted)] group-hover:text-[var(--dv-accent)] transition-colors">$ </span>{cmd}</span>
                  <span className="hidden lg:inline text-[12px] text-[var(--dv-muted)] transition-transform duration-300 group-hover:-translate-x-1">{what}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-8 min-w-0 relative">
        <span ref={ring} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--dv-accent)] opacity-0 motion-reduce:hidden" />
        <div ref={win} onClick={() => field.current?.focus()} className="[transform-style:preserve-3d] origin-bottom border border-white/12 bg-[#0d0e11] text-white shadow-[0_60px_140px_-50px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-2 px-4 h-10 border-b border-white/10">
            <span className="w-2.5 h-2.5 rounded-full bg-white/20" /><span className="w-2.5 h-2.5 rounded-full bg-white/20" /><span className="w-2.5 h-2.5 rounded-full bg-white/20" />
            <span className="ml-3 font-mono text-[11.5px] text-white/45">ahmed — zsh</span>
            <span className="ml-auto font-mono text-[11px] text-[#7ee2a8]">● live</span>
          </div>
          <div ref={body} className="h-[340px] md:h-[440px] overflow-y-auto px-4 md:px-6 py-4 font-mono text-[12px] md:text-[13.5px] leading-[1.75]" aria-live="polite">
            <div className="mb-3">
              <div className="text-white/85">Hi, I'm Ahmed. This terminal answers from my real projects and commits.</div>
              <div className="text-white/40">Type <span className="text-[#7ee2a8]">help</span> and press Enter to see what it can do. Tab completes, ↑ brings back the last command.</div>
            </div>
            {lines.map((l, i) => (
              <div key={i} className="mb-2">
                <div className="flex gap-2 flex-wrap">
                  <span className="text-[#7ee2a8] shrink-0">{PROMPT}</span>
                  <span className="text-white">{l.cmd}{!l.done && <span className="inline-block w-2 h-4 align-middle bg-white/80 ml-0.5 animate-pulse" />}</span>
                </div>
                {l.out.map(([text, tone], k) => <div key={k} className={`whitespace-pre-wrap break-words ${T[tone]}`}>{text}</div>)}
              </div>
            ))}
            {(
              <form onSubmit={submit} className="flex gap-2 items-center">
                <label htmlFor="dv-term" className="text-[#7ee2a8] shrink-0">{PROMPT}</label>
                <input id="dv-term" ref={field} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
                  autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="go"
                  aria-label="Type a command, for example help"
                  placeholder="help"
                  className="flex-1 min-w-0 bg-transparent text-white caret-[#7ee2a8] placeholder:text-white/25 focus:outline-none" />
              </form>
            )}
          </div>
          <div className="flex items-center gap-4 px-4 h-8 border-t border-white/10 font-mono text-[10.5px] text-white/40 overflow-hidden whitespace-nowrap">
            <span className="px-1.5 bg-[#9fb2ff] text-[#0d0e11]">main</span>
            {head && <span>HEAD <span className="text-[#e8c48a]">{head.hash}</span></span>}
            <span className="hidden sm:inline">{ACTIVITY.total} commits · {ACTIVITY.repos} repos · 12 months</span>
            <span className="ml-auto">{history.length} run</span>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

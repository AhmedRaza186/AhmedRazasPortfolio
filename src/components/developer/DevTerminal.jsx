import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACTIVITY } from '../../data/devActivity';

gsap.registerPlugin(ScrollTrigger);

/*
 * A terminal that types itself as you scroll (a short scripted session),
 * then hands the prompt to the visitor. Every answer comes from real data.
 * props: work [{ slug, title, line, stack, code_url, live }], links { github, linkedin, instagram, email }, repos (count)
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PROMPT = 'ahmed@karachi ~ %';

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
        setTimeout(() => document.querySelector('#swap input')?.focus({ preventScroll: true }), 900);
      }, 300);
      return [['taking you to the form …', 'ok']];
    },
    sudo: () => [['Nice try. Swap links first, then we talk about root.', 'warn']],
  };
  cmds.contact = cmds['swap-links'];
  cmds.projects = cmds.ls;
  return cmds;
}, [work, links, repos, navigate]);

const SCRIPT = (work) => ['whoami', 'ls', `cat ${work.find((w) => w.code)?.slug || work[0].slug}`, 'git log'];

export const DevTerminal = ({ work, links, repos }) => {
  const navigate = useNavigate();
  const commands = useCommands({ work, links, repos, navigate });
  const run = (raw) => {
    const [name, ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(' ');
    if (!name) return [];
    const fn = commands[name.toLowerCase()];
    return fn ? fn(arg) : [[`command not found: ${name}. Type "help".`, 'err']];
  };

  // The scripted session, typed by scroll
  const scripted = useMemo(() => SCRIPT(work).map((cmd) => ({ cmd, out: run(cmd) })), [work]); // eslint-disable-line react-hooks/exhaustive-deps
  const units = useMemo(() => scripted.map((s) => s.cmd.length + s.out.length * 4 + 6), [scripted]);
  const total = units.reduce((a, b) => a + b, 0);

  const [budget, setBudget] = useState(() => (reduced() ? total : 0));
  const [live, setLive] = useState(() => reduced());
  const [history, setHistory] = useState([]);
  const [wiped, setWiped] = useState(false);
  const [input, setInput] = useState('');
  const [past, setPast] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const pin = useRef(null);
  const win = useRef(null);
  const body = useRef(null);
  const field = useRef(null);

  useLayoutEffect(() => {
    if (reduced()) return undefined;
    const ctx = gsap.context(() => {
      // the window tilts up into place as it arrives
      gsap.fromTo(win.current, { rotateX: 24, scale: 0.86, y: 60, opacity: 0.4 }, {
        rotateX: 0, scale: 1, y: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: pin.current, start: 'top bottom', end: 'top top', scrub: true },
      });
      ScrollTrigger.create({
        trigger: pin.current, start: 'top top', end: '+=170%', pin: true, scrub: true,
        onUpdate: (self) => {
          setBudget(Math.min(total, Math.round(self.progress * 1.12 * total)));
          if (self.progress > 0.97) setLive(true);
        },
      });
    }, pin);
    return () => ctx.revert();
  }, [total]);

  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [budget, history]);

  const submit = (e) => {
    e.preventDefault();
    const cmd = input;
    setInput('');
    setCursor(-1);
    if (cmd.trim()) setPast((p) => [cmd, ...p].slice(0, 30));
    if (cmd.trim() === 'clear') { setHistory([]); setWiped(true); return; }
    setHistory((h) => [...h, { cmd, out: run(cmd) }]);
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

  // what the scroll has typed so far
  let left = budget;
  const shown = [];
  for (let i = 0; i < scripted.length && left > 0; i++) {
    const s = scripted[i];
    const typed = s.cmd.slice(0, Math.min(s.cmd.length, left));
    left -= s.cmd.length + 6;
    const outCount = typed.length === s.cmd.length ? Math.max(0, Math.min(s.out.length, Math.floor(left / 4) + 1)) : 0;
    left -= s.out.length * 4;
    shown.push({ cmd: typed, done: typed.length === s.cmd.length, out: s.out.slice(0, outCount) });
  }
  const lines = [...(wiped ? [] : shown), ...history.map((h) => ({ ...h, done: true }))];

  return (
    <div ref={pin} className="relative h-[100svh] flex items-center [perspective:1400px]">
      <div className="w-full max-w-[1320px] mx-auto px-5 md:px-10">
        <div ref={win} onClick={() => live && field.current?.focus()} className="[transform-style:preserve-3d] origin-bottom border border-white/12 bg-[#0d0e11] text-white shadow-[0_60px_140px_-50px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-2 px-4 h-10 border-b border-white/10">
            <span className="w-2.5 h-2.5 rounded-full bg-white/20" /><span className="w-2.5 h-2.5 rounded-full bg-white/20" /><span className="w-2.5 h-2.5 rounded-full bg-white/20" />
            <span className="ml-3 font-mono text-[11.5px] text-white/45">ahmed — zsh</span>
            <span className={`ml-auto font-mono text-[11px] transition-colors ${live ? 'text-[#7ee2a8]' : 'text-white/35'}`}>{live ? '● your turn: type help' : 'scroll to run ↓'}</span>
          </div>
          <div ref={body} className="h-[58svh] md:h-[62svh] overflow-y-auto px-4 md:px-6 py-4 font-mono text-[12px] md:text-[13.5px] leading-[1.75]" aria-live="polite">
            {lines.map((l, i) => (
              <div key={i} className="mb-2">
                <div className="flex gap-2 flex-wrap">
                  <span className="text-[#7ee2a8] shrink-0">{PROMPT}</span>
                  <span className="text-white">{l.cmd}{!l.done && <span className="inline-block w-2 h-4 align-middle bg-white/80 ml-0.5 animate-pulse" />}</span>
                </div>
                {l.out.map(([text, tone], k) => <div key={k} className={`whitespace-pre-wrap break-words ${T[tone]}`}>{text}</div>)}
              </div>
            ))}
            {live && (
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
        </div>
      </div>
    </div>
  );
};

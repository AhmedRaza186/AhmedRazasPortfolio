import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/*
 * How TandemBridge and Auto-QA run, traced on a board. Scrolling moves a packet
 * through each system step by step; every label comes from the repos' own
 * READMEs and source (agent-mcp-bridge/README.md, Auto-QA/sandbox, lib/sandbox.ts).
 * Two layouts: wide (board in full) and tall (phone: the view follows the packet).
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => 1 - (1 - t) ** 3;
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const RED = '#e5484d';
const TALL_VIEW = 520; // phone window height, in board units

const FLOWS = [
  {
    name: 'TandemBridge',
    code: 'https://github.com/AhmedRaza186/TandemBridge',
    blurb: 'One project description in, a working app out, built by AI coding agents you already use.',
    nodes: {
      you: ['You', 'describe the app'],
      mgr: ['Manager agent', 'plans it with you'],
      orch: ['Orchestrator', 'state in SQLite'],
      be: ['Backend agent', 'contract + server'],
      fe: ['Frontend agent', 'from the contract'],
      rv: ['Reviewer', 'checks both sides'],
      chk: ['Checks', 'git diff + verify'],
      br: ['bridge/<id>', 'a commit per step', true],
      alert: ['Alert', 'your phone'],
    },
    wide: {
      w: 1000, h: 580, nw: 150, nh: 62,
      pos: { you: [90, 280], mgr: [270, 280], orch: [460, 280], be: [670, 110], fe: [670, 280], rv: [670, 450], chk: [880, 110], br: [880, 280], alert: [880, 450] },
      edges: {
        'you-mgr': ['r', 'l'], 'mgr-orch': ['r', 'l'],
        'orch-be': ['r', 'l'], 'orch-fe': ['r', 'l'], 'orch-rv': ['r', 'l'],
        'be-chk': ['r', 'l'], 'fe-chk': ['r', 'l'], 'rv-chk': ['r', 'l'],
        'chk-br': ['b', 't'], 'br-alert': ['b', 't'],
        'rv-orch': ['b', 'b', 90],
      },
    },
    tall: {
      w: 400, h: 790, nw: 116, nh: 54,
      pos: { you: [105, 45], mgr: [295, 45], orch: [200, 175], be: [70, 320], fe: [200, 320], rv: [330, 320], chk: [200, 470], br: [200, 605], alert: [200, 735] },
      edges: {
        'you-mgr': ['r', 'l'], 'mgr-orch': ['b', 't'],
        'orch-be': ['b', 't'], 'orch-fe': ['b', 't'], 'orch-rv': ['b', 't'],
        'be-chk': ['b', 't'], 'fe-chk': ['b', 't'], 'rv-chk': ['b', 't'],
        'chk-br': ['b', 't'], 'br-alert': ['b', 't'],
        'rv-orch': ['r', 'r', 16],
      },
    },
    fix: ['rv-orch'],
    trips: [
      { e: 'you-mgr', t: 'Describe the app', d: 'You tell your own agent what to build. It plans the work with you as the manager.' },
      { e: 'mgr-orch', t: 'A spec, not a chat', d: 'Usually 4 to 7 steps, each with an owner, the files it may change, what "done" means and the commands that prove it. You see every command before it runs.', a: 'AGENTS.md · docs/API_CONTRACT.md' },
      { e: 'orch-be', t: 'Backend writes the contract', d: 'The first step writes every endpoint into the contract, then the server. Both sides follow it.', a: 'docs/API_CONTRACT.md' },
      { e: 'be-chk', t: '"Done" is not taken on trust', d: 'The agent ends the step with a result file. The orchestrator checks the changed files with git diff and runs the step\'s verify commands.', a: '.bridge/result-<id>.json' },
      { e: 'chk-br', t: 'One commit per step', d: 'Only a step that passes is committed, on the workflow\'s own branch.', a: 'bridge/<id>' },
      { e: 'orch-fe', t: 'Frontend builds from the contract', d: 'The agents talk through the contract, not through memory. They can ask each other up to 3 questions per workflow.', a: 'docs/design-reference/DESIGN.md' },
      { e: 'fe-chk', t: 'Checked the same way', d: 'git diff, then the verify commands.', rep: true },
      { e: 'chk-br', t: 'Committed', d: 'Another step, another commit on the branch.', rep: true },
      { e: 'orch-rv', t: 'Review', d: 'The reviewer checks both sides against the contract and the project\'s rules.', a: 'docs/BACKEND.md · CRAFT.md' },
      { e: 'rv-orch', t: 'Real defects go back', d: 'They return as fix steps, for up to 2 rounds. After that it asks you.' },
      { e: 'orch-be', t: 'The fix is a new step', d: 'It goes through the same checks as every other step.', rep: true, fix: true },
      { e: 'be-chk', t: 'Checked again', d: 'A failed check is retried twice, with the error as feedback.', rep: true, fix: true },
      { e: 'chk-br', t: 'Committed', d: 'Everything stays on the branch, for you to read and merge yourself.', rep: true },
      { e: 'br-alert', t: 'Done', d: 'An alert reaches your phone with how to run the app. Nothing is pushed or deployed for you.', a: 'ntfy · Telegram · WhatsApp · email' },
    ],
  },
  {
    name: 'Auto-QA',
    code: 'https://github.com/AhmedRaza186/Auto-QA',
    blurb: 'Connect a GitHub repo, get Playwright tests, run them in a sandbox and read a plain report.',
    nodes: {
      repo: ['GitHub repo', 'OAuth'],
      cases: ['Gemini', 'writes test cases'],
      pick: ['You', 'run a case'],
      script: ['Gemini', 'writes the script'],
      runner: ['runner.mjs', 'the AI script', true],
      browser: ['Browser', 'launched by server'],
      blk: ['169.254.169.254', 'cloud metadata', true],
      logs: ['Live logs', 'streamed to the UI'],
      report: ['AI report', 'plain language'],
    },
    wide: {
      w: 1000, h: 560, nw: 150, nh: 62,
      pos: { repo: [100, 100], cases: [330, 100], pick: [560, 100], script: [820, 100], runner: [635, 330], browser: [880, 330], blk: [300, 460], logs: [300, 300], report: [90, 300] },
      box: [510, 230, 250, 290],
      chips: [[522, 410], [642, 410], [522, 450], [642, 450]],
      chipW: 106,
      edges: {
        'repo-cases': ['r', 'l'], 'cases-pick': ['r', 'l'], 'pick-script': ['r', 'l'],
        'script-runner': ['b', 't'], 'runner-browser': ['r', 'l'],
        'runner-blk': ['l', 'r'], 'runner-logs': ['l', 'r'], 'logs-report': ['l', 'r'],
      },
    },
    tall: {
      w: 400, h: 820, nw: 116, nh: 54,
      pos: { repo: [70, 45], cases: [200, 45], pick: [330, 45], script: [330, 150], runner: [200, 300], browser: [330, 560], blk: [70, 560], logs: [200, 665], report: [200, 775] },
      box: [14, 222, 372, 248],
      chips: [[24, 372], [206, 372], [24, 412], [206, 412]],
      chipW: 170,
      edges: {
        'repo-cases': ['r', 'l'], 'cases-pick': ['r', 'l'], 'pick-script': ['b', 't'],
        'script-runner': ['b', 't'], 'runner-browser': ['b', 't'],
        'runner-blk': ['b', 't'], 'runner-logs': ['b', 't'], 'logs-report': ['b', 't'],
      },
    },
    boxLabel: 'sandbox · separate Node process',
    chipText: ['env: {}', '--permission', 'no child processes', '240 s limit'],
    fix: [],
    trips: [
      { e: 'repo-cases', t: 'Connect a repo', d: 'GitHub OAuth. The source is analyzed and Gemini writes test cases for it.', a: 'app/api/generate-test-cases' },
      { e: 'cases-pick', t: 'You pick a case', d: 'Cases are saved per repo, next to your own testing instructions for it.' },
      { e: 'pick-script', t: 'A script on demand', d: 'When you run a case, Gemini writes the Playwright script for it.', a: 'app/api/test-cases/run' },
      { e: 'script-runner', t: 'Untrusted by default', d: 'The script never runs in the server process. A separate Node process runs it with no environment variables, the permission model on and no child processes.', a: 'sandbox/runner.mjs' },
      { e: 'runner-browser', t: 'A browser it can\'t escape', d: 'The server launches the browser. The script only gets wrapped Playwright objects, with route, newContext and CDP taken away.', a: 'sandbox/membrane.mjs' },
      { e: 'runner-blk', t: 'Private addresses are refused', d: 'Loopback, LAN and cloud metadata like 169.254.169.254 are blocked. Navigating to file:// or chrome:// ends the run.', a: 'sandbox/net-guard.mjs', bounce: true },
      { e: 'runner-logs', t: 'Logs stream live', d: 'Each line reaches the UI as it happens. A run that passes 4 minutes is killed.', a: 'SANDBOX_TIMEOUT_MS = 240_000' },
      { e: 'logs-report', t: 'A report people can read', d: 'Gemini turns the run\'s logs into a plain-language report.', a: 'app/api/test-cases/analyze' },
    ],
  },
];

const SIDE = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
const anchor = (L, id, s) => {
  const [x, y] = L.pos[id];
  return [x + SIDE[s][0] * (L.nw / 2), y + SIDE[s][1] * (L.nh / 2)];
};
const edgeD = (L, id) => {
  const [a, b] = id.split('-');
  const [sa, sb, bend] = L.edges[id];
  const p1 = anchor(L, a, sa);
  const p2 = anchor(L, b, sb);
  const k = bend ?? Math.max(24, Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 0.42);
  const c1 = [p1[0] + SIDE[sa][0] * k, p1[1] + SIDE[sa][1] * k];
  const c2 = [p2[0] + SIDE[sb][0] * k, p2[1] + SIDE[sb][1] * k];
  return `M${p1} C${c1} ${c2} ${p2}`;
};

/* ---------------- One board (SVG) ---------------- */
const Board = ({ flow, L, still, wide }) => {
  const fs = wide ? { t: 16, s: 11, m: 13.5, pad: 14 } : { t: 13, s: 9.5, m: 11, pad: 10 };
  const vb = still || wide ? `0 0 ${L.w} ${L.h}` : `0 0 ${L.w} ${TALL_VIEW}`;
  return (
    <svg viewBox={vb} className={`dv-flow w-full h-full ${wide || still ? 'overflow-visible' : 'overflow-hidden'}`} role="img" aria-label={`How ${flow.name} works`}>
      {L.box && (
        <g>
          <rect x={L.box[0]} y={L.box[1]} width={L.box[2]} height={L.box[3]} rx="14" className="fbox" />
          <text x={L.box[0] + 14} y={L.box[1] + 22} className="fs font-mono" fontSize={fs.s}>{flow.boxLabel}</text>
          {L.chips.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect width={L.chipW} height={wide ? 26 : 26} rx="6" className="fchip" />
              <text x="9" y="17" className="fs font-mono" fontSize={fs.s}>{flow.chipText[i]}</text>
            </g>
          ))}
        </g>
      )}
      {Object.keys(L.edges).map((id) => {
        const d = edgeD(L, id);
        const fix = flow.fix.includes(id);
        return (
          <g key={id}>
            <path d={d} className="eg" />
            <path d={d} data-e={id} pathLength="1" strokeDasharray="1 1" strokeDashoffset={still ? 0 : 1} className={`ed${fix ? ' fix' : ''}`} />
          </g>
        );
      })}
      <path className="comet" pathLength="1" strokeDasharray="0.14 2" strokeDashoffset="1" strokeWidth={wide ? 3 : 3.5} d="M0 0" />
      {Object.entries(flow.nodes).map(([id, [title, sub, mono]]) => {
        const [x, y] = L.pos[id];
        return (
          <g key={id} data-n={id} className={`fn${still ? ' on' : ''}`} transform={`translate(${x - L.nw / 2} ${y - L.nh / 2})`}>
            <rect width={L.nw} height={L.nh} rx="10" className="ring" />
            <rect width={L.nw} height={L.nh} rx="10" className="nb" />
            <text x={fs.pad} y={L.nh * 0.45} className={`ft${mono ? ' font-mono' : ''}`} fontSize={mono ? fs.m : fs.t} fontWeight="500">{title}</text>
            <text x={fs.pad} y={L.nh * 0.77} className="fs font-mono" fontSize={fs.s}>{sub}</text>
            {id === 'br' && [0, 1, 2].map((i) => (
              <circle key={i} data-commit={i} cx={L.nw - 14 - i * 11} cy={L.nh * 0.36} r="3.4" className="fc" />
            ))}
          </g>
        );
      })}
      <g data-hit opacity="0">
        <circle r="13" fill={RED} opacity="0.16" />
        <path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
        <text x="-16" y="-10" textAnchor="end" fill={RED} className="font-mono" fontSize={fs.s}>blocked</text>
      </g>
      {!still && (
        <g data-dot className="fdot">
          <circle r={wide ? 15 : 17} opacity="0.18" />
          <circle r={wide ? 6 : 7} />
        </g>
      )}
    </svg>
  );
};

/* ---------------- Still version (reduced motion) ---------------- */
const Still = ({ wide }) => (
  <div className="max-w-[1320px] mx-auto px-5 md:px-10 pt-10 pb-20 space-y-16">
    {FLOWS.map((f) => (
      <div key={f.name}>
        <h3 className="text-[clamp(1.6rem,3vw,2.4rem)] font-medium tracking-[-0.02em]">{f.name}</h3>
        <p className="mt-2 max-w-xl text-[var(--dv-muted)]">{f.blurb}</p>
        <div className="mt-6 rounded-[14px] border border-[var(--dv-line)] bg-[var(--dv-surface)] p-4 md:p-8">
          <Board flow={f} L={wide ? f.wide : f.tall} still wide={wide} />
        </div>
        <ol className="mt-6 grid md:grid-cols-2 gap-x-10 gap-y-4">
          {f.trips.filter((t) => !t.rep).map((t, i) => (
            <li key={t.t} className="flex gap-4">
              <span className="font-mono text-[12px] text-[var(--dv-muted)] pt-1">{String(i + 1).padStart(2, '0')}</span>
              <span><b className="font-medium">{t.t}.</b> <span className="text-[var(--dv-muted)]">{t.d}</span></span>
            </li>
          ))}
        </ol>
      </div>
    ))}
  </div>
);

/* ---------------- The pinned scene ---------------- */
export const DevFlows = () => {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  const [still] = useState(reduced);
  const [step, setStep] = useState({ f: 0, k: 0 });
  const pin = useRef(null);
  const lean = useRef(null);
  const rise = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useLayoutEffect(() => {
    if (still) return undefined;
    const root = pin.current;
    const boards = FLOWS.map((f, i) => {
      const L = wide ? f.wide : f.tall;
      const el = root.querySelector(`[data-board="${i}"]`);
      const B = {
        L, el,
        svg: el.querySelector('svg'),
        edges: {}, nodes: {},
        comet: el.querySelector('.comet'),
        dot: el.querySelector('[data-dot]'),
        hit: el.querySelector('[data-hit]'),
        commits: [...el.querySelectorAll('[data-commit]')],
        len: {},
        b: 1,
      };
      el.querySelectorAll('[data-e]').forEach((p) => { B.edges[p.dataset.e] = p; B.len[p.dataset.e] = p.getTotalLength(); });
      el.querySelectorAll('[data-n]').forEach((g) => { B.nodes[g.dataset.n] = g; });
      // where a blocked request meets the sandbox wall
      const bt = f.trips.find((t) => t.bounce);
      if (bt && L.box) {
        const p = B.edges[bt.e];
        const [bx, by, bw, bh] = L.box;
        let s = 0;
        for (; s <= 1; s += 0.004) {
          const q = p.getPointAtLength(s * B.len[bt.e]);
          if (q.x < bx || q.x > bx + bw || q.y < by || q.y > by + bh) break;
        }
        B.b = Math.min(1, s);
        B.wall = p.getPointAtLength(B.b * B.len[bt.e]);
      }
      return B;
    });

    let last = '';
    const n = FLOWS.length;
    const apply = (p) => {
      boards.forEach((B, i) => {
        const f = FLOWS[i];
        const q = p * n - i;
        const IN = i === 0 ? 0 : 0.1; // the first board rises before the pin (see below)
        const r = IN ? ease(clamp(q / IN)) : 1;
        const fl = i < n - 1 ? ease(clamp((q - 0.92) / 0.08)) : 0;
        B.el.style.transform = `translate3d(0, ${(1 - r) * 24 - fl * 16}%, ${-fl * 320}px) rotateX(${(1 - r) * 58 + fl * 46}deg)`;
        B.el.style.opacity = String(Math.min(r, 1 - fl));
        B.el.style.visibility = r < 0.002 || fl > 0.998 ? 'hidden' : 'visible';

        const T = f.trips;
        const tq = clamp((q - IN) / (i < n - 1 ? 0.92 - IN : 0.96 - IN));
        const x = tq * T.length;
        const k = Math.min(T.length - 1, Math.floor(x));
        const tt = tq >= 1 ? 1 : easeIO(clamp((x - k) / 0.7));

        // edges drawn so far
        const drawn = {};
        T.forEach((t, j) => {
          if (j > k) return;
          const full = t.bounce ? B.b : 1;
          const v = j < k ? full : t.bounce ? Math.min(1, tt * 2) * B.b : tt;
          drawn[t.e] = Math.max(drawn[t.e] || 0, v);
        });
        Object.entries(B.edges).forEach(([id, el]) => { el.style.strokeDashoffset = String(1 - (drawn[id] || 0)); });

        // nodes reached, the current one, the refused one, commits
        const on = new Set([T[0].e.split('-')[0]]);
        let deny = false;
        let commits = 0;
        T.forEach((t, j) => {
          if (j > k) return;
          const arrived = j < k || tt >= 1;
          if (t.bounce) { if (j < k || tt >= 0.5) deny = true; return; }
          if (!arrived) return;
          const to = t.e.split('-')[1];
          on.add(to);
          if (to === 'br') commits += 1;
        });
        const cur = T[k];
        const [from, to] = cur.e.split('-');
        const here = !cur.bounce && tt >= 1 ? to : from;
        Object.entries(B.nodes).forEach(([id, g]) => {
          g.classList.toggle('on', on.has(id));
          g.classList.toggle('cur', id === here && i === Math.min(n - 1, Math.floor(p * n)));
          if (id === 'blk') g.classList.toggle('deny', deny);
        });
        B.commits.forEach((c, j) => c.classList.toggle('on', j < Math.min(3, commits)));

        // the packet
        const path = B.edges[cur.e];
        const pos = cur.bounce ? (tt < 0.5 ? tt / 0.5 : 1 - (tt - 0.5) / 0.5) * B.b : tt;
        const pt = path.getPointAtLength(pos * B.len[cur.e]);
        const red = Boolean(cur.fix || f.fix.includes(cur.e) || (cur.bounce && tt >= 0.5));
        B.dot.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        B.dot.classList.toggle('red', red);
        B.dot.style.opacity = tt > 0.995 && k === T.length - 1 && !cur.bounce ? '0' : '1';
        B.comet.setAttribute('d', path.getAttribute('d'));
        B.comet.style.strokeDashoffset = String(0.14 - pos);
        B.comet.classList.toggle('red', red);
        if (B.wall) {
          B.hit.setAttribute('transform', `translate(${B.wall.x} ${B.wall.y})`);
          B.hit.setAttribute('opacity', deny ? '1' : '0');
        }

        // phone: the view follows the packet
        if (!wide) {
          const y0 = Math.min(Math.max(pt.y - TALL_VIEW * 0.42, 0), B.L.h - TALL_VIEW);
          B.svg.setAttribute('viewBox', `0 ${y0.toFixed(1)} ${B.L.w} ${TALL_VIEW}`);
        }

        if (i === Math.min(n - 1, Math.floor(p * n))) {
          const key = `${i}-${k}`;
          if (key !== last) { last = key; setStep({ f: i, k }); }
        }
      });
    };

    const total = FLOWS.reduce((s, f) => s + f.trips.length, 0);
    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      // the board lifts off the floor while the heading is still on screen
      gsap.fromTo(rise.current, { rotateX: 52, yPercent: 26, opacity: 0 }, {
        rotateX: 0, yPercent: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top 90%', end: 'top top', scrub: 0.6 },
      });
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: () => apply(proxy.p),
        scrollTrigger: { trigger: root, start: 'top top', end: `+=${total * 30 + 60}%`, pin: true, scrub: 0.6, anticipatePin: 1 },
      });
    }, root);
    apply(0);

    // a little lean toward the pointer (mouse only)
    let off = () => {};
    if (window.matchMedia('(pointer: fine)').matches) {
      const ry = gsap.quickTo(lean.current, 'rotationY', { duration: 0.8, ease: 'power3' });
      const rx = gsap.quickTo(lean.current, 'rotationX', { duration: 0.8, ease: 'power3' });
      const move = (e) => { ry((e.clientX / innerWidth - 0.5) * 7); rx(-(e.clientY / innerHeight - 0.5) * 4); };
      root.addEventListener('pointermove', move);
      off = () => root.removeEventListener('pointermove', move);
    }
    return () => { off(); ctx.revert(); };
  }, [wide, still]);

  if (still) return <Still wide={wide} />;

  const f = FLOWS[step.f];
  const t = f.trips[step.k];
  return (
    <div ref={pin} className="relative h-[100svh] overflow-hidden">
      <div className="max-w-[1320px] h-full mx-auto px-5 md:px-10 pt-[84px] md:pt-[96px] pb-5 md:pb-10 flex flex-col md:grid md:grid-cols-12 md:gap-10 md:items-center">
        {/* what is happening */}
        <div className="md:col-span-4 shrink-0 h-[178px] md:h-auto" aria-live="polite">
          <div className="flex items-center gap-3 font-mono text-[11.5px] text-[var(--dv-muted)]">
            <span>{String(step.f + 1).padStart(2, '0')} / {String(FLOWS.length).padStart(2, '0')}</span>
            <span className="text-[var(--dv-ink)]">{f.name}</span>
            <a href={f.code} target="_blank" rel="noreferrer" className="ml-auto md:ml-0 underline underline-offset-4 decoration-[var(--dv-line-strong)] hover:decoration-[var(--dv-accent)] hover:text-[var(--dv-ink)] transition-colors">code ↗</a>
          </div>
          <div className="mt-3 flex gap-[3px]">
            {f.trips.map((_, j) => (
              <span key={j} className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${j <= step.k ? 'bg-[var(--dv-accent)]' : 'bg-[var(--dv-line-strong)]'}`} />
            ))}
          </div>
          <div key={`${step.f}-${step.k}`} className="dv-swap mt-4 md:mt-8">
            <p className="font-mono text-[11.5px] text-[var(--dv-muted)]">step {String(step.k + 1).padStart(2, '0')} / {String(f.trips.length).padStart(2, '0')}</p>
            <h3 className="mt-1.5 text-[1.35rem] md:text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[1.1] font-medium tracking-[-0.02em]">{t.t}</h3>
            <p className="mt-2 md:mt-3 text-[13.5px] md:text-[15px] leading-[1.55] text-[var(--dv-muted)] line-clamp-3 md:line-clamp-none">{t.d}</p>
            {t.a && <p className="hidden md:inline-block mt-4 font-mono text-[12px] px-2.5 py-1 rounded-md border border-[var(--dv-line)] text-[var(--dv-ink)]">{t.a}</p>}
          </div>
        </div>

        {/* the boards */}
        <div className="md:col-span-8 relative flex-1 min-h-0 w-full md:h-[min(68svh,560px)] [perspective:1600px]">
          <div ref={rise} className="absolute inset-0 origin-bottom [transform-style:preserve-3d]">
          <div ref={lean} className="absolute inset-0 [transform-style:preserve-3d]">
            {FLOWS.map((fl, i) => (
              <div
                key={fl.name}
                data-board={i}
                className="absolute inset-0 origin-bottom overflow-hidden rounded-[16px] border border-[var(--dv-line)] bg-[var(--dv-surface)] bg-[radial-gradient(var(--dv-cell)_1px,transparent_1.4px)] [background-size:18px_18px] shadow-[0_50px_90px_-40px_rgba(0,0,0,0.5)] p-3 md:p-6 will-change-transform"
                style={{ visibility: i === 0 ? 'visible' : 'hidden' }}
              >
                <Board flow={fl} L={wide ? fl.wide : fl.tall} wide={wide} />
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

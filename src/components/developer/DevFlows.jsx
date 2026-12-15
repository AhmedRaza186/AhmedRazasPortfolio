import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/*
 * How TandemBridge and Auto-QA run, as a trace. Each actor is a lane; time runs
 * left to right. Scrolling draws the run step by step: the line works along a
 * lane, then drops to the lane it hands the work to. Fix rounds are amber, a
 * refused request bounces off in red. Every label comes from the repos' own
 * READMEs and source (TandemBridge README, Auto-QA sandbox/*, lib/sandbox.ts).
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v) => Math.min(1, Math.max(0, v));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const TONE = { run: 'var(--dv-accent)', fix: '#e8a23a', deny: '#e5484d' };
const pad2 = (n) => String(n).padStart(2, '0');

const FLOWS = [
  {
    name: 'TandemBridge',
    code: 'https://github.com/AhmedRaza186/TandemBridge',
    blurb: 'One project description in, a working app out, built by AI coding agents you already use.',
    lanes: ['you', 'mgr', 'orch', 'be', 'fe', 'rv', 'chk', 'br', 'alert'],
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
    lanes: ['repo', 'cases', 'pick', 'script', 'runner', 'browser', 'blk', 'logs', 'report'],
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
    band: { lanes: ['runner', 'browser'], label: 'sandbox', note: 'separate Node process · env: {} · --permission · no child processes · 240 s limit' },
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


/* ---------- geometry: one path per step ---------- */
const PAD = 36;
const R = 10; // corner radius
const B = 34; // width of a hand-back curve
const geometry = (f, LH, STEP) => {
  const y = (id) => f.lanes.indexOf(id) * LH + LH / 2;
  let px = PAD;
  let py = y(f.trips[0].e.split('-')[0]);
  let prev = null;
  const segs = f.trips.map((t, i) => {
    const [a, b] = t.e.split('-');
    const xi = PAD + (i + 1) * STEP;
    let back = null;
    let sx = px;
    let sy = py;
    // the work comes back to the lane that hands it on next (dashed)
    if (prev && prev !== a) {
      const y1 = y(a);
      back = `M${px} ${py} C${px + B} ${py} ${px} ${y1} ${px + B} ${y1}`;
      sx = px + B;
      sy = y1;
    }
    const yb = y(b);
    const dir = yb > sy ? 1 : -1;
    let d = `M${sx} ${sy} H${xi - R} Q${xi} ${sy} ${xi} ${sy + dir * R} V${yb}`;
    let end = [xi, yb];
    let next = b;
    if (t.bounce) {
      d += ` H${xi + 18} V${sy}`;
      end = [xi + 18, sy];
      next = a;
    }
    const seg = { ...t, i, from: a, to: b, path: d, back, hit: [xi, yb], kind: t.bounce ? 'deny' : t.fix ? 'fix' : 'run' };
    [px, py] = end;
    prev = next;
    return seg;
  });
  return { segs, W: PAD * 2 + (f.trips.length + 0.6) * STEP, H: f.lanes.length * LH, y };
};

const sizes = () => {
  const phone = window.innerWidth < 768;
  const h = window.innerHeight;
  return {
    phone,
    // phones: whatever the header and the step text (about 490px) leave over
    LH: Math.round(phone ? Math.min(38, Math.max(17, (h - 490) / 9)) : Math.min(46, Math.max(26, (h - 530) / 9))),
    STEP: phone ? 150 : 236,
  };
};

/* ---------- one system ---------- */
const Trace = ({ f, index, total, still }) => {
  const [dim, setDim] = useState(sizes);
  const { segs, W, H, y } = useMemo(() => geometry(f, dim.LH, dim.STEP), [f, dim]);
  const n = segs.length;
  const [cur, setCur] = useState(0);
  const root = useRef(null);
  const view = useRef(null);
  const track = useRef(null);
  const head = useRef(null);
  const bar = useRef(null);

  useLayoutEffect(() => {
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return; // ignore the phone toolbar
      w = window.innerWidth;
      setDim(sizes());
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useLayoutEffect(() => {
    if (still) return undefined;
    const q = (s) => [...root.current.querySelectorAll(s)];
    const paths = q('[data-seg]');
    const backs = q('[data-back]');
    const dots = q('[data-st]');
    const lens = paths.map((p) => p.getTotalLength());
    let last = -1;
    const apply = (p) => {
      const t = p * n;
      paths.forEach((el, i) => { el.style.strokeDashoffset = String(1 - easeIO(clamp(t - i))); });
      backs.forEach((el) => { el.style.opacity = t > Number(el.dataset.back) ? '1' : '0'; });
      dots.forEach((el, i) => el.classList.toggle('on', t >= i + 0.97));
      // the step on screen: the one being drawn, or the one just finished
      const i = Math.min(n - 1, Math.max(0, Math.ceil(t) - 1));
      const pt = paths[i].getPointAtLength(lens[i] * easeIO(clamp(t - i)));
      head.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      head.current.style.color = TONE[segs[i].kind];
      const vw = view.current.clientWidth;
      const tx = Math.min(Math.max(0, pt.x - vw * 0.52), Math.max(0, W - vw));
      track.current.style.transform = `translate3d(${-tx}px,0,0)`;
      bar.current.style.transform = `scaleX(${p})`;
      const c = Math.max(0, Math.min(n - 1, Math.ceil(t) - 1));
      if (c !== last) { last = c; setCur(c); }
    };
    const o = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(o, {
        p: 1,
        ease: 'none',
        onUpdate: () => apply(o.p),
        scrollTrigger: {
          trigger: root.current,
          pin: true,
          start: 'top top',
          end: `+=${n * (dim.phone ? 26 : 22)}%`,
          scrub: 0.7,
          snap: { snapTo: 1 / n, inertia: false, duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power1.inOut' },
        },
      });
    }, root);
    apply(0);
    return () => ctx.revert();
  }, [still, segs, n, W, dim.phone]);

  const s = segs[cur];
  const on = still ? null : new Set([s.from, s.to]);
  const tick = (i) => PAD + (i + 1) * dim.STEP;
  const band = f.band && { top: f.lanes.indexOf(f.band.lanes[0]) * dim.LH, h: f.band.lanes.length * dim.LH };

  const lanesCol = (
    <div className="relative shrink-0 w-[96px] md:w-[210px]" style={{ height: H }}>
      {f.lanes.map((id) => {
        const [t, sub, mono] = f.nodes[id];
        const act = !on || on.has(id);
        return (
          <div key={id} className="flex flex-col justify-center pr-3 border-b border-[var(--dv-line)] transition-opacity duration-300" style={{ height: dim.LH, opacity: act ? 1 : 0.42 }}>
            <div className={`truncate text-[11.5px] md:text-[13.5px] leading-tight text-[var(--dv-ink)] ${mono ? 'font-mono' : ''}`}>{t}</div>
            {dim.LH >= 36 && <div className="hidden md:block truncate font-mono text-[10.5px] text-[var(--dv-muted)]">{sub}</div>}
          </div>
        );
      })}
      {band && (
        <div className="absolute -left-3 md:-left-4 w-px bg-[var(--dv-accent)]" style={{ top: band.top + 4, height: band.h - 8 }}>
          <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 -rotate-90 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--dv-accent)] bg-[var(--dv-bg)] px-1">{f.band.label}</span>
        </div>
      )}
    </div>
  );

  const svg = (
    <svg width={W} height={H + 26} viewBox={`0 -26 ${W} ${H + 26}`} className="block overflow-visible" aria-hidden="true">
      {band && (
        <g>
          <rect x="0" y={band.top} width={W} height={band.h} fill="color-mix(in srgb, var(--dv-accent) 7%, transparent)" />
          <line x1="0" x2={W} y1={band.top} y2={band.top} stroke="var(--dv-accent)" strokeOpacity=".5" strokeDasharray="5 5" />
          <line x1="0" x2={W} y1={band.top + band.h} y2={band.top + band.h} stroke="var(--dv-accent)" strokeOpacity=".5" strokeDasharray="5 5" />
          {Array.from({ length: Math.ceil(n / 4) }, (_, k) => (
            <text key={k} x={tick(k * 4) - dim.STEP + 12} y={band.top + band.h - 6} className="font-mono" fontSize="10" fill="var(--dv-accent)" fillOpacity=".8">{f.band.note}</text>
          ))}
        </g>
      )}
      {f.lanes.map((id) => <line key={id} x1="0" x2={W} y1={y(id)} y2={y(id)} stroke="var(--dv-line)" />)}
      {segs.map((sg, i) => (
        <g key={i}>
          <line x1={tick(i)} x2={tick(i)} y1="-8" y2={H} stroke="var(--dv-line)" strokeDasharray="2 6" />
          <text x={tick(i)} y="-12" textAnchor="middle" className="font-mono" fontSize="10.5" fill={i === cur && !still ? 'var(--dv-ink)' : 'var(--dv-muted)'}>{pad2(i + 1)}</text>
        </g>
      ))}
      {segs.map((sg, i) => sg.back && (
        <path key={`b${i}`} data-back={i} d={sg.back} fill="none" stroke="var(--dv-muted)" strokeWidth="1.4" strokeDasharray="3 4" style={{ opacity: still ? 1 : 0, transition: 'opacity .3s' }} />
      ))}
      {segs.map((sg, i) => (
        <path key={`s${i}`} data-seg d={sg.path} pathLength="1" fill="none" stroke={TONE[sg.kind]} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="1 1" style={{ strokeDashoffset: still ? 0 : 1 }} />
      ))}
      {segs.map((sg, i) => (
        <g key={`d${i}`} data-st className={`dv-st ${still ? 'on' : ''}`} transform={`translate(${sg.hit[0] + (sg.kind === 'deny' ? 9 : 0)} ${sg.hit[1]})`} style={{ color: TONE[sg.kind] }}>
          {!dim.phone && (
            <text x={sg.kind === 'deny' ? 10 : 11} y="17" className="font-mono" fontSize="10.5" fill="var(--dv-muted)">{sg.t}</text>
          )}
          {sg.kind === 'deny'
            ? <path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            : <circle r="5" fill="var(--dv-bg)" stroke="currentColor" strokeWidth="2" />}
        </g>
      ))}
      {!still && (
        <g ref={head} style={{ color: TONE.run }}>
          <circle r="16" fill="currentColor" opacity=".16" className="dv-head-pulse" />
          <circle r="6" fill="currentColor" />
          <circle r="2.4" fill="var(--dv-bg)" />
        </g>
      )}
    </svg>
  );

  return (
    <div ref={root} className={`relative ${still ? 'py-14' : 'h-[100svh] pt-[92px] md:pt-28 pb-4 md:pb-6 flex flex-col'}`}>
      <div className="max-w-[1320px] w-full mx-auto px-5 md:px-10 flex flex-col min-h-0 flex-1">
        {/* header */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-0 md:gap-y-3">
          <div>
            <div className="font-mono text-[11.5px] text-[var(--dv-muted)]">{pad2(index + 1)} / {pad2(total)} · system</div>
            <h3 className="mt-1 font-display font-medium text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[0.95] tracking-[-0.045em] text-[var(--dv-ink)]">{f.name}</h3>
            <p className={`mt-2 max-w-lg ${still ? '' : 'max-md:[@media(max-height:780px)]:hidden'} text-[14.5px] md:text-[15.5px] leading-relaxed text-[var(--dv-muted)]`}>{f.blurb}</p>
          </div>
          <div className="flex items-center gap-5 font-mono text-[11px] text-[var(--dv-muted)]">
            <span className="flex items-center gap-1.5"><i className="w-3 h-[2px]" style={{ background: TONE.run }} />run</span>
            {f.trips.some((t) => t.fix) && <span className="flex items-center gap-1.5"><i className="w-3 h-[2px]" style={{ background: TONE.fix }} />fix round</span>}
            {f.trips.some((t) => t.bounce) && <span className="flex items-center gap-1.5"><i className="w-3 h-[2px]" style={{ background: TONE.deny }} />refused</span>}
            <a href={f.code} target="_blank" rel="noopener noreferrer" className="dv-link text-[var(--dv-ink)] min-h-11 inline-flex items-center">code ↗</a>
          </div>
        </div>
        {!still && <div className="mt-1 md:mt-4 h-px bg-[var(--dv-line)]"><div ref={bar} className="h-px origin-left bg-[var(--dv-accent)]" style={{ transform: 'scaleX(0)' }} /></div>}

        {/* the trace */}
        <div className="mt-7 md:mt-9 flex">
          {lanesCol}
          <div ref={view} tabIndex={still ? 0 : undefined} role={still ? 'group' : undefined} aria-label={still ? 'Diagram' : undefined} className={`relative flex-1 min-w-0 -mt-[26px] ${still ? 'overflow-x-auto' : 'overflow-hidden'}`}>
            <div ref={track} className="will-change-transform pt-0">{svg}</div>
            {!still && <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-[linear-gradient(270deg,var(--dv-bg),transparent)]" />}
          </div>
        </div>

        {/* the step */}
        {still ? (
          <ol className="mt-10 grid md:grid-cols-2 gap-x-10 gap-y-6">
            {segs.map((sg) => (
              <li key={sg.i} className="flex gap-4">
                <span className="font-mono text-[12px] pt-1" style={{ color: `color-mix(in srgb, ${TONE[sg.kind]} 50%, var(--dv-ink))` }}>{pad2(sg.i + 1)}</span>
                <div>
                  <div className="text-[16px] text-[var(--dv-ink)]">{sg.t}</div>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-[var(--dv-muted)]">{sg.d}</p>
                  {sg.a && <div className="mt-1 font-mono text-[11.5px] text-[var(--dv-muted)]">{sg.a}</div>}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <div key={cur} className="dv-cap mt-2 md:mt-auto pt-3 md:pt-6 grid grid-cols-[auto_1fr] gap-x-5 md:gap-x-8 items-start" aria-live="polite">
              <div className="font-display font-medium text-[clamp(3.2rem,7vw,6.4rem)] leading-[0.85] tracking-[-0.05em] tabular-nums" style={{ color: TONE[s.kind] }}>{pad2(cur + 1)}</div>
              <div className="min-w-0 max-w-2xl">
                <div className="max-md:[@media(max-height:620px)]:hidden font-mono text-[11px] text-[var(--dv-muted)]">{f.nodes[s.from][0]} → {f.nodes[s.to][0]}{s.kind === 'deny' ? ' · refused' : s.kind === 'fix' ? ' · fix round' : ''}</div>
                <div className="mt-1 font-display font-medium text-[clamp(1.4rem,2.4vw,2.2rem)] max-md:[@media(max-height:620px)]:text-[1.15rem] leading-tight tracking-[-0.03em] text-[var(--dv-ink)]">{s.t}</div>
                <p className="mt-2 text-[14.5px] md:text-[15.5px] leading-relaxed max-md:[@media(max-height:620px)]:mt-1 max-md:[@media(max-height:620px)]:text-[13px] max-md:[@media(max-height:620px)]:leading-snug text-[var(--dv-muted)]">{s.d}</p>
                {s.a && <div className="mt-2 inline-block max-md:[@media(max-height:620px)]:hidden font-mono text-[11.5px] px-2 py-1 border border-[var(--dv-line)] text-[var(--dv-ink)]">{s.a}</div>}
              </div>
            </div>
            <ol className="sr-only">{segs.map((sg) => <li key={sg.i}>{sg.t}. {sg.d}</li>)}</ol>
          </>
        )}
      </div>
    </div>
  );
};

export const DevFlows = () => {
  const [still] = useState(reduced);
  return FLOWS.map((f, i) => <Trace key={f.name} f={f} index={i} total={FLOWS.length} still={still} />);
};

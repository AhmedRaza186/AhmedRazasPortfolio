import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Handwrite } from '../notebook/Notebook';
import { createWriteQueue } from '../notebook/writeQueue';
import { loadFonts } from '../notebook/fonts';
import { splitMarkdown } from './splitMarkdown';
import { writingArticles } from '../../data/writing';
import { useSound } from '../../context/SoundContext';

SyntaxHighlighter.registerLanguage('jsx', jsx);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('js', javascript);
SyntaxHighlighter.registerLanguage('css', css);

const RULE = 32;
const TOP = 32; // paper above the first written line
const BOTTOM = 48; // paper below the last line (page number lives here)

// What a page's content needs to know: measuring or live, and whether it is on show.
const PageCtx = createContext({ mode: 'measure', active: false, queue: null });

const pad = (n) => String(n).padStart(2, '0');
const strip = (p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'node'));
const textOf = (children) =>
  React.Children.toArray(children)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? c : textOf(c?.props?.children)))
    .join('');
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Written content ---------- */

const Pen = ({ as, text, className, underline = null, speed = 0.04 }) => {
  const { mode, active, queue } = useContext(PageCtx);
  return (
    <Handwrite
      as={as}
      text={text}
      trigger={mode === 'measure' ? 'static' : 'manual'}
      active={active}
      queue={queue}
      speed={speed}
      underline={underline}
      className={className}
    />
  );
};

const MdHeading = ({ level, children }) => (
  <Pen
    as={`h${level}`}
    text={textOf(children)}
    underline={level === 2 ? 'single' : null}
    speed={0.035}
    className={`w-fit font-hand font-bold text-[#1d1d1f] ${
      level === 2 ? 'text-[30px] md:text-[33px] leading-[64px]' : 'text-[25px] leading-[32px]'
    }`}
  />
);

const Code = ({ className, children, ...all }) => {
  const match = /language-(\w+)/.exec(className || '');
  if (match) {
    return (
      <div className="pt-2 pb-[32px]">
        <div className="relative mx-0.5 rotate-[-0.4deg] bg-white border border-[#d9dde6] shadow-[0_12px_22px_-14px_rgba(20,20,40,0.45)]">
          <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg] w-20 h-5 bg-[#f4e9b8]/85 shadow-sm" />
          <SyntaxHighlighter
            style={oneLight}
            language={match[1]}
            PreTag="div"
            wrapLongLines
            customStyle={{ margin: 0, padding: '1.1rem 0.9rem 0.8rem', background: 'transparent', fontSize: '11.5px', lineHeight: '1.55' }}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      </div>
    );
  }
  return (
    <code {...strip(all)} className="font-mono text-[0.8em] leading-none text-[#1d1d1f] bg-[#eef1f7] border border-[#d9dde6] px-1 py-0.5 rounded-sm">
      {children}
    </code>
  );
};

const MD = {
  h1: () => null,
  h2: ({ children }) => <MdHeading level={2}>{children}</MdHeading>,
  h3: ({ children }) => <MdHeading level={3}>{children}</MdHeading>,
  p: (props) => <p className="pb-[32px]" {...strip(props)} />,
  ul: (props) => <ul className="pb-[32px] pl-6 list-[circle] marker:text-[#c0343d]" {...strip(props)} />,
  ol: (props) => <ol className="pb-[32px] pl-6 list-decimal marker:text-[#c0343d] marker:font-bold" {...strip(props)} />,
  li: (props) => <li className="pl-1" {...strip(props)} />,
  strong: (props) => (
    <strong
      className="font-bold text-[#1d1d1f] [box-decoration-break:clone] [-webkit-box-decoration-break:clone] bg-[linear-gradient(transparent_52%,#fff07a_52%,#fff07a_88%,transparent_88%)]"
      {...strip(props)}
    />
  ),
  em: (props) => <em className="not-italic text-[#c0343d]" {...strip(props)} />,
  a: (props) => <a className="text-[#2747b8] underline decoration-wavy decoration-1 underline-offset-4" target="_blank" rel="noopener noreferrer" {...strip(props)} />,
  blockquote: (props) => <blockquote className="pb-[32px] pl-4 border-l-[3px] border-[#c0343d]/70 text-[#1d1d1f]" {...strip(props)} />,
  pre: ({ children }) => <>{children}</>,
  code: Code,
};

const ArticleHead = ({ article, no }) => (
  <div>
    <div className="flex justify-between gap-3 font-hand text-[19px] leading-[32px] text-[#c0343d]">
      <span>
        Page No. <span className="text-[#1d1d1f] border-b border-[#c0343d]/60 px-1">{pad(no)}</span>
      </span>
      <span className="text-right">
        Date: <span className="text-[#1d1d1f] border-b border-[#c0343d]/60 px-1">{article.date}</span>
      </span>
    </div>
    <div className="h-[32px]" />
    <Pen as="h1" text={article.title} underline="double" className="block w-fit font-hand font-bold text-[34px] md:text-[40px] leading-[64px] text-[#1d1d1f]" />
    <div className="h-[32px]" />
  </div>
);

const ARTICLES = writingArticles.map((article, i) => ({
  article,
  blocks: [
    { key: `${article.slug}-head`, el: <ArticleHead article={article} no={i + 1} /> },
    ...splitMarkdown(article.content).map((md, j) => ({
      key: `${article.slug}-${j}`,
      heading: /^#{1,6}\s/.test(md),
      el: (
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD}>
          {md}
        </ReactMarkdown>
      ),
    })),
  ],
}));

/* ---------- Pages ---------- */

const Cover = () => (
  <div className="absolute inset-0 rounded-r-[6px] rounded-l-[3px] overflow-hidden bg-[#1b2950] text-[#e3c27a] select-none">
    <div aria-hidden="true" className="absolute inset-0 opacity-60 bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.025)_0_2px,transparent_2px_5px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.08)_0_2px,transparent_2px_5px)]" />
    <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[26px] bg-gradient-to-r from-black/40 via-white/[0.06] to-black/10 border-r border-black/25" />
    <div aria-hidden="true" className="absolute top-[26px] bottom-[26px] left-[46px] right-[26px] border border-[#e3c27a]/35 rounded-[3px]" />
    <div aria-hidden="true" className="absolute top-[32px] bottom-[32px] left-[52px] right-[32px] border border-[#e3c27a]/20 rounded-[2px]" />
    <div className="absolute inset-0 pl-[26px] flex flex-col items-center justify-center text-center">
      <span className="font-meta text-[10px] md:text-[11px] tracking-[0.45em] text-[#e3c27a]/80">AHMED RAZA</span>
      <span className="mt-4 font-hand font-bold text-[78px] md:text-[96px] leading-none bg-[linear-gradient(170deg,#f6dfa0_10%,#c99b45_55%,#f1d48e_80%)] bg-clip-text text-transparent drop-shadow-[0_2px_0_rgba(0,0,0,0.35)]">
        Writing
      </span>
      <svg aria-hidden="true" width="150" height="16" viewBox="0 0 150 16" className="mt-1">
        <path d="M4 8 C 40 2, 60 14, 75 8 S 115 2, 146 8" fill="none" stroke="#e3c27a" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="75" cy="8" r="2.4" fill="#e3c27a" />
      </svg>
      <span className="mt-3 font-hand text-[24px] md:text-[27px] text-[#e3c27a]/85">Thoughts &amp; Learnings</span>
    </div>
    <div className="absolute bottom-[56px] left-1/2 -translate-x-1/2 ml-[13px] rotate-[-2deg] bg-[#fdfcf6] rounded-[3px] px-4 py-2 border-2 border-[#2747b8]/60 shadow-[0_8px_18px_-10px_rgba(0,0,0,0.6)]">
      <div className="font-hand text-[#1d1d1f] text-[18px] leading-[1.2] whitespace-nowrap">
        <div><span className="font-meta text-[10px] tracking-[0.2em] text-[#2747b8] mr-2">NAME</span>Ahmed Raza</div>
        <div><span className="font-meta text-[10px] tracking-[0.2em] text-[#2747b8] mr-2">SUBJECT</span>Writing</div>
      </div>
    </div>
    <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.07)_45%,transparent_60%)]" />
  </div>
);

const Endpaper = () => (
  <div className="absolute inset-0 rounded-l-[6px] overflow-hidden bg-[#1b2950]">
    <div aria-hidden="true" className="absolute inset-[10px] rounded-[2px] bg-[#f3ecdb] bg-[radial-gradient(circle,rgba(27,41,80,0.16)_1.2px,transparent_1.6px)] [background-size:14px_14px]" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="bg-[#fdfcf6] border-[3px] border-double border-[#1b2950]/60 rounded-[4px] px-8 py-6 text-center shadow-sm rotate-[-1deg]">
        <div className="font-meta text-[10px] tracking-[0.4em] text-[#1b2950]/70">EX LIBRIS</div>
        <div className="mt-2 font-hand font-bold text-[34px] leading-none text-[#1d1d1f]">Ahmed Raza</div>
        <div className="mx-auto my-3 w-16 h-px bg-[#c0343d]/60" />
        <div className="font-hand text-[19px] text-[#22409a]">Thoughts &amp; Learnings</div>
      </div>
    </div>
    <div aria-hidden="true" className="absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/25 to-transparent" />
  </div>
);

const Paper = ({ side, number, children, layout, onTurn, canTurn }) => (
  <div
    className={`nb-paper absolute inset-0 overflow-hidden ${side === 'right' ? 'rounded-r-[5px]' : 'rounded-l-[5px]'}`}
    style={{ boxShadow: 'none' }}
  >
    <div aria-hidden="true" className="absolute top-0 bottom-0 w-[3px] border-x border-[#e0525a]/60" style={{ left: layout.PL - 16 }} />
    <div className="absolute" style={{ left: layout.PL, top: TOP, width: layout.contentW, height: layout.CH }}>
      {children}
    </div>
    {number != null && (
      <span
        className={`absolute bottom-3 font-hand text-[18px] text-[#6b7590] ${side === 'right' ? 'right-6' : 'left-6'}`}
        aria-hidden="true"
      >
        {number}
      </span>
    )}
    <div
      aria-hidden="true"
      className={`absolute inset-y-0 w-14 pointer-events-none ${
        side === 'right' ? 'left-0 bg-gradient-to-r from-black/[0.14] to-transparent' : 'right-0 bg-gradient-to-l from-black/[0.14] to-transparent'
      }`}
    />
    {canTurn && (
      <button
        type="button"
        onClick={onTurn}
        aria-label={side === 'right' ? 'Next page' : 'Previous page'}
        className={`group/ear absolute bottom-0 w-14 h-14 ${side === 'right' ? 'right-0' : 'left-0'}`}
      >
        <span
          className={`absolute bottom-0 w-0 h-0 transition-all duration-300 group-hover/ear:w-9 group-hover/ear:h-9 ${
            side === 'right'
              ? 'right-0 bg-[linear-gradient(135deg,#e9e3d2_50%,var(--color-canvas)_50%)] shadow-[-2px_-2px_4px_rgba(0,0,0,0.12)]'
              : 'left-0 bg-[linear-gradient(225deg,#e9e3d2_50%,var(--color-canvas)_50%)] shadow-[2px_-2px_4px_rgba(0,0,0,0.12)]'
          }`}
        />
      </button>
    )}
  </div>
);

const IndexPage = ({ starts, onGo, compact }) => (
  <div>
    <div className="font-meta text-[10px] tracking-[0.3em] leading-[32px] text-[#c0343d]">INDEX</div>
    <Pen as="h1" text="Thoughts & Learnings." underline="double" className="block w-fit font-hand font-bold text-[38px] md:text-[44px] leading-[64px] text-[#1d1d1f]" />
    <div className="h-[32px]" />
    <div className="grid grid-cols-[2.2rem_1fr_2.4rem] font-hand text-[21px] leading-[32px] text-[#c0343d]">
      <span>No.</span>
      <span className="pl-3 border-l border-[#e0525a]/50">Topic</span>
      <span className="pl-2 border-l border-[#e0525a]/50">Pg.</span>
    </div>
    {writingArticles.map((a, i) => (
      <button
        key={a.slug}
        type="button"
        onClick={() => onGo(starts[a.slug])}
        className="group w-full text-left grid grid-cols-[2.2rem_1fr_2.4rem] focus:outline-none"
      >
        <span className="font-hand text-[22px] leading-[32px] text-[#1d1d1f]">{i + 1}.</span>
        <span className="pl-3 pb-[32px] border-l border-[#e0525a]/50 min-w-0">
          <span className="relative block w-fit">
            <Pen as="span" text={a.title} speed={0.03} className="block font-hand font-bold text-[23px] md:text-[25px] leading-[32px] text-[#1d1d1f] group-hover:text-[#2747b8] transition-colors" />
            <svg aria-hidden="true" className="nb-u absolute left-0 -bottom-0.5 w-full h-2.5 overflow-visible" viewBox="0 0 200 10" preserveAspectRatio="none">
              <path pathLength="1" d="M1 6 Q 25 1, 50 6 T 100 6 T 150 6 T 199 6" fill="none" stroke="#2747b8" strokeWidth="1.8" />
            </svg>
          </span>
          {!compact && <span className="block font-script font-light text-[14px] leading-[32px] text-[var(--ink)]/85">{a.description}</span>}
          <span className="block font-script text-[12.5px] leading-[32px] text-[#6b7590]">
            {a.date} · {a.readTime}
          </span>
        </span>
        <span className="pl-2 border-l border-[#e0525a]/50 font-hand text-[22px] leading-[32px] text-[#1d1d1f]">
          {pad(starts[a.slug] + 1)}
          <span className="block text-[#2747b8] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
        </span>
      </button>
    ))}
  </div>
);

const EndPage = ({ onGo }) => (
  <div className="flex flex-col">
    <div className="h-[96px]" />
    <Pen as="h2" text="That's the last page." underline="single" className="block w-fit font-hand font-bold text-[36px] md:text-[40px] leading-[64px] text-[#1d1d1f]" />
    <div className="h-[32px]" />
    <p className="font-script text-[16px] leading-[32px]">Thanks for reading.</p>
    <p className="font-hand text-[32px] leading-[64px] text-[#1d1d1f] -rotate-2 w-fit">— Ahmed</p>
    <div className="h-[32px]" />
    <button type="button" onClick={() => onGo(0)} className="w-fit font-hand text-[22px] leading-[32px] text-[#2747b8] underline decoration-wavy underline-offset-4">
      ↺ Back to the index
    </button>
  </div>
);

const Face = ({ page, side, ci, layout, visible, queue, starts, onGo, onTurn, canTurn }) => {
  if (page.kind === 'cover') return <Cover />;
  if (page.kind === 'endpaper') return <Endpaper />;
  const number = page.kind === 'paperback' ? null : ci + 1;
  let body = null;
  if (page.kind === 'index') body = <IndexPage starts={starts} onGo={onGo} compact={layout.compact} />;
  if (page.kind === 'end') body = <EndPage onGo={onGo} />;
  if (page.kind === 'article') {
    body = (
      <div className="font-script text-[16px] md:text-[17px] leading-[32px]">
        {page.blocks.map((b) => (
          <div key={b.key} className="flow-root overflow-hidden" style={{ height: b.h }}>
            {b.el}
          </div>
        ))}
      </div>
    );
  }
  return (
    <PageCtx.Provider value={{ mode: 'live', active: visible, queue }}>
      <Paper side={side} number={page.kind === 'paperback' ? null : number} layout={layout} onTurn={onTurn} canTurn={canTurn}>
        {body}
      </Paper>
    </PageCtx.Provider>
  );
};

/* ---------- The book ---------- */

const useViewport = () => {
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    let t;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => setVp({ w: window.innerWidth, h: window.innerHeight }), 150);
    };
    window.addEventListener('resize', on);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', on);
    };
  }, []);
  return vp;
};

export const WritingBook = ({ initialSlug = null }) => {
  const vp = useViewport();
  const { soundEnabled, toggleSound, playPageFlip, playBookOpen } = useSound();
  const [queue] = useState(createWriteQueue);

  const mobile = vp.w < 900;
  const pageW = mobile ? Math.min(vp.w - 20, 480) : Math.min(580, Math.floor((Math.min(vp.w, 1400) - 120) / 2));
  const availH = vp.h - (mobile ? 290 : 128 + 112);
  const CH = Math.max(8 * RULE, Math.floor((Math.min(availH, Math.round(pageW * 1.5)) - TOP - BOTTOM) / RULE) * RULE);
  const pageH = CH + TOP + BOTTOM;
  const PL = mobile ? 50 : 74;
  const contentW = pageW - PL - (mobile ? 18 : 34);
  const layout = { PL, contentW, CH, compact: mobile };

  /* Measure every block once fonts are in, then lay the pages out. */
  const measureRef = useRef(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [heights, setHeights] = useState(null);
  useEffect(() => {
    loadFonts().then(() => setFontsReady(true));
  }, []);
  useEffect(() => {
    if (!fontsReady) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const out = {};
        measureRef.current?.querySelectorAll('[data-bk]').forEach((n) => {
          out[n.dataset.bk] = Math.max(RULE, Math.ceil((n.offsetHeight - 1) / RULE) * RULE);
        });
        setHeights({ w: contentW, h: out });
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [fontsReady, contentW]);

  const content = useMemo(() => {
    if (!heights || heights.w !== contentW) return null;
    const C = [{ kind: 'index' }];
    const starts = {};
    ARTICLES.forEach(({ article, blocks }) => {
      starts[article.slug] = C.length;
      let cur = { kind: 'article', article, blocks: [], used: 0 };
      blocks.forEach((b, j) => {
        const h = heights.h[b.key] ?? RULE;
        // A heading never sits alone at the foot of a page: it moves over with its text.
        const next = b.heading && blocks[j + 1] ? Math.min(heights.h[blocks[j + 1].key] ?? RULE, RULE * 3) : 0;
        if (cur.used + h + next > CH && cur.blocks.length) {
          C.push(cur);
          cur = { kind: 'article', article, blocks: [], used: 0 };
        }
        cur.blocks.push({ ...b, h: Math.min(h, CH) });
        cur.used += h;
      });
      C.push(cur);
    });
    C.push({ kind: 'end' });
    return { C, starts };
  }, [heights, contentW, CH]);

  const book = useMemo(() => {
    const leaves = [{ front: { kind: 'cover' }, back: mobile ? { kind: 'paperback' } : { kind: 'endpaper' } }];
    if (!content) return { leaves, C: [] };
    const C = content.C.slice();
    if (mobile) {
      C.forEach((c) => leaves.push({ front: c, back: { kind: 'paperback' } }));
    } else {
      if (C.length % 2 === 0) C.splice(C.length - 1, 0, { kind: 'blank' });
      for (let i = 0; i < C.length; i += 2) leaves.push({ front: C[i], back: C[i + 1] || { kind: 'blank' } });
    }
    return { leaves, C };
  }, [content, mobile]);

  const { leaves, C } = book;
  const maxF = leaves.length - 1;
  const fFor = (ci) => (mobile ? ci + 1 : ci % 2 === 0 ? ci / 2 + 1 : (ci + 1) / 2 + 1);
  const cisAt = (f) => (f <= 0 ? [] : mobile ? [f - 1] : [2 * f - 3, 2 * f - 2].filter((x) => x >= 0));

  const [flipped, setFlipped] = useState(0);
  const [anchor, setAnchor] = useState(0); // first content page on show; survives re-layout
  // Only the leaves around the open spread are drawn; the rest sit in the stack, hidden.
  const [win, setWin] = useState([0, 1]);
  const turnTo = (f) => {
    // Widen the window only as far as the turn needs, so nothing new has to be drawn mid-turn.
    setWin(([lo, hi]) => [Math.min(lo, Math.min(flipped, f) - 1), Math.max(hi, Math.max(flipped, f))]);
    setFlipped(f);
  };

  // When the layout changes (resize, phone <-> desktop), stay on the same page.
  const [seen, setSeen] = useState(book);
  if (seen !== book) {
    setSeen(book);
    if (flipped > 0 && C.length) {
      const f = Math.min(fFor(anchor), maxF);
      setFlipped(f);
      setWin([f - 1, f + 1]);
    }
  }

  const goToCi = (ci) => {
    if (!C.length) return;
    const f = Math.max(1, Math.min(fFor(ci), maxF));
    turnTo(f);
    setAnchor(cisAt(f)[0] ?? 0);
  };
  const step = (dir) => {
    const f = Math.max(1, Math.min(flipped + dir, maxF));
    if (f === flipped) return;
    turnTo(f);
    setAnchor(cisAt(f)[0] ?? 0);
  };

  /* Open the cover once the pages are ready. */
  const opened = useRef(false);
  useEffect(() => {
    if (!content || opened.current) return;
    opened.current = true;
    const target = initialSlug && content.starts[initialSlug] != null ? content.starts[initialSlug] : 0;
    const t = setTimeout(() => {
      const f = Math.max(1, Math.min(mobile ? target + 1 : target % 2 === 0 ? target / 2 + 1 : (target + 1) / 2 + 1, maxF));
      setWin([-1, f + 1]);
      setFlipped(f);
      setAnchor(target);
    }, 700);
    return () => clearTimeout(t);
  }, [content, initialSlug, mobile, maxF]);

  /* Pages are "settled" once the turn has landed; then the pen may write. */
  const [settled, setSettled] = useState(-1);
  const lastF = useRef(0);
  useEffect(() => {
    const jump = Math.abs(flipped - lastF.current);
    lastF.current = flipped;
    const t = setTimeout(() => {
      setSettled(flipped);
      setWin([flipped - 2, flipped + 1]); // ready for a turn either way
    }, jump ? 950 + 110 * Math.max(0, jump - 1) : 0);
    return () => clearTimeout(t);
  }, [flipped]);
  const onShow = settled === flipped ? cisAt(flipped) : [];

  /* Keep the address bar on the article being read. */
  useEffect(() => {
    if (settled !== flipped || flipped === 0) return;
    const shown = cisAt(flipped).filter((ci) => C[ci]?.kind === 'article');
    // Prefer an article that starts on this spread over the tail of the previous one.
    const ci = shown.find((c) => content?.starts[C[c].article.slug] === c) ?? shown[0];
    const page = C[ci ?? -1];
    const path = page ? `/writing/${page.article.slug}` : '/writing';
    if (window.location.pathname !== path) window.history.replaceState(window.history.state, '', path + window.location.search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);

  /* Turn the leaves. */
  const stageRef = useRef(null);
  const innerRef = useRef(null);
  const prev = useRef({ f: null, leaves: null });
  const sounds = useRef({ playPageFlip, playBookOpen });
  useEffect(() => {
    sounds.current = { playPageFlip, playBookOpen };
  }, [playPageFlip, playBookOpen]);

  useLayoutEffect(() => {
    const els = innerRef.current ? [...innerRef.current.querySelectorAll(':scope > .lf')] : [];
    const L = els.length;
    const instant = prev.current.leaves !== leaves || reducedMotion();
    const from = prev.current.f ?? 0;
    if (!instant && from === flipped) return;
    prev.current = { f: flipped, leaves };
    const z = (i) => (i < flipped ? i + 1 : L - i);
    const fwd = flipped > from;
    const moving = instant ? [] : fwd ? els.map((_, i) => i).filter((i) => i >= from && i < flipped) : els.map((_, i) => i).filter((i) => i >= flipped && i < from).reverse();

    els.forEach((el, i) => {
      if (moving.includes(i)) return;
      gsap.killTweensOf(el);
      gsap.set(el, { rotationY: i < flipped ? -180 : 0, scaleY: 1, zIndex: z(i) });
    });
    moving.forEach((i, n) => {
      const el = els[i];
      const shades = el.querySelectorAll('.lf-shade');
      gsap.killTweensOf(el);
      gsap.to(el, {
        rotationY: fwd ? -180 : 0,
        duration: n ? 0.75 : 0.95,
        ease: 'power2.inOut',
        delay: n * 0.11,
        onStart: () => {
          el.style.zIndex = String(500 + n);
          if (i === 0) sounds.current.playBookOpen();
          else if (n < 6) sounds.current.playPageFlip(n ? 0.6 : 1);
        },
        onComplete: () => {
          el.style.zIndex = String(z(i));
        },
      });
      // The free edge swings toward you mid-turn; shrink it a touch so it doesn't burst out of the book.
      const half = (n ? 0.75 : 0.95) / 2;
      gsap.to(el, {
        keyframes: [
          { scaleY: 0.93, duration: half, ease: 'sine.inOut' },
          { scaleY: 1, duration: half, ease: 'sine.inOut' },
        ],
        delay: n * 0.11,
      });
      if (shades.length) gsap.fromTo(shades, { opacity: 0 }, { opacity: 0.5, duration: 0.45, delay: n * 0.11, yoyo: true, repeat: 1, ease: 'sine.inOut' });
    });

    const x = mobile || flipped === 0 ? -pageW / 2 : 0;
    const d = instant ? 0 : 0.95;
    // Only move the book when it has somewhere to go: re-setting a transform every frame
    // makes the browser restyle every page inside it.
    if (gsap.getProperty(innerRef.current, 'x') !== x) gsap.to(innerRef.current, { x, duration: d, ease: 'power2.inOut' });
    const scale = flipped === 0 ? 0.84 : 1;
    if (gsap.getProperty(stageRef.current, 'scaleX') !== scale) {
      gsap.to(stageRef.current, { scale, y: flipped === 0 ? 10 : 0, duration: instant ? 0 : 1.1, ease: 'power3.inOut' });
    }
  }, [flipped, leaves, mobile, pageW]);

  // Entrance: the closed book arrives.
  useEffect(() => {
    if (reducedMotion()) return;
    // fromTo with an explicit end: a plain .from re-run by StrictMode reads the
    // half-faded state as its target and leaves the book dim
    const tw = gsap.fromTo(stageRef.current, { opacity: 0, yPercent: 8, rotationX: 12 }, { opacity: 1, yPercent: 0, rotationX: 0, duration: 0.9, ease: 'power3.out', delay: 0.15 });
    return () => tw.kill();
  }, []);

  /* Keys and swipes. */
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowRight') stepRef.current(1);
      if (e.key === 'ArrowLeft') stepRef.current(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const swipe = useRef(null);
  const onPointerDown = (e) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  };

  const total = C.length;
  const showing = cisAt(flipped).filter((ci) => ci < total);
  const label =
    flipped === 0 || !total
      ? 'Opening…'
      : `Page ${showing.map((ci) => ci + 1).join('–')} of ${total}`;
  const remainingRight = Math.max(0, maxF - flipped);
  const turnedLeft = Math.max(0, flipped - 1);

  return (
    <div className="flex flex-col items-center">
      <div
        ref={stageRef}
        className="relative touch-pan-y"
        style={{ width: pageW * 2, height: pageH, perspective: pageW * 8, clipPath: mobile ? 'inset(-60px calc(25% - 14px) -80px 25%)' : undefined }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <div ref={innerRef} className="absolute inset-0 [transform-style:preserve-3d]">
          {/* Shadow under the book */}
          <div
            aria-hidden="true"
            className="absolute -bottom-7 h-12 bg-[radial-gradient(closest-side,rgba(0,0,0,0.28),transparent)] transition-[left] duration-700"
            style={{ left: flipped === 0 || mobile ? '52%' : '4%', right: '4%' }}
          />
          {/* Page edges: the thickness still to read, and already read */}
          {remainingRight > 0 && (
            <div
              aria-hidden="true"
              className="absolute top-[3px] bottom-[3px] rounded-r-[4px] bg-[repeating-linear-gradient(to_right,#e7e1cf_0_1px,#fbf9f1_1px_2px)]"
              style={{ left: '100%', width: Math.min(8, remainingRight * 1.5) }}
            />
          )}
          {!mobile && turnedLeft > 0 && (
            <div
              aria-hidden="true"
              className="absolute top-[3px] bottom-[3px] rounded-l-[4px] bg-[repeating-linear-gradient(to_left,#e7e1cf_0_1px,#fbf9f1_1px_2px)]"
              style={{ right: '100%', width: Math.min(8, turnedLeft * 1.5) }}
            />
          )}
          {leaves.map((leaf, i) => {
            const ciFront = i === 0 ? -1 : mobile ? i - 1 : 2 * i - 2;
            const ciBack = i === 0 || mobile ? -1 : 2 * i - 1;
            return (
              <div
                key={`${mobile ? 'm' : 'd'}-${i}`}
                className="lf absolute top-0 left-1/2 w-1/2 h-full origin-left [transform-style:preserve-3d] will-change-transform"
                style={{ display: i >= win[0] && i <= win[1] ? undefined : 'none' }}
              >
                <div className="absolute inset-0 [backface-visibility:hidden] shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
                  <Face
                    page={leaf.front}
                    side="right"
                    ci={ciFront}
                    layout={layout}
                    visible={onShow.includes(ciFront)}
                    queue={queue}
                    starts={content?.starts ?? {}}
                    onGo={goToCi}
                    onTurn={() => step(1)}
                    canTurn={i === flipped && flipped < maxF}
                  />
                  <div aria-hidden="true" className="lf-shade absolute inset-0 opacity-0 will-change-[opacity] pointer-events-none bg-gradient-to-l from-black/30 via-black/5 to-transparent" />
                </div>
                <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <Face
                    page={leaf.back}
                    side="left"
                    ci={ciBack}
                    layout={layout}
                    visible={onShow.includes(ciBack)}
                    queue={queue}
                    starts={content?.starts ?? {}}
                    onGo={goToCi}
                    onTurn={() => step(-1)}
                    canTurn={i === flipped - 1 && flipped > 1}
                  />
                  <div aria-hidden="true" className="lf-shade absolute inset-0 opacity-0 will-change-[opacity] pointer-events-none bg-gradient-to-r from-black/30 via-black/5 to-transparent" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 font-meta text-[11px] tracking-[0.2em] uppercase text-[var(--color-text-secondary)]">
        <button type="button" onClick={() => step(-1)} disabled={flipped <= 1} className="hover:text-[var(--color-text-primary)] disabled:opacity-30 transition-colors">
          ← Prev
        </button>
        <span className="tabular-nums text-[var(--color-text-primary)]">{label}</span>
        <button type="button" onClick={() => step(1)} disabled={flipped >= maxF} className="hover:text-[var(--color-text-primary)] disabled:opacity-30 transition-colors">
          Next →
        </button>
        <span aria-hidden="true" className="w-px h-4 bg-[var(--color-border-subtle)]" />
        <button type="button" onClick={() => goToCi(0)} className="hover:text-[var(--color-text-primary)] transition-colors">
          Index
        </button>
        <button type="button" onClick={toggleSound} aria-pressed={soundEnabled} className="flex items-center gap-2 hover:text-[var(--color-text-primary)] transition-colors">
          <span className={`w-1.5 h-1.5 rounded-full ${soundEnabled ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border-strong)]'}`} />
          Page sounds {soundEnabled ? 'on' : 'off'}
        </button>
      </div>
      <p className="mt-3 font-meta text-[10px] tracking-[0.2em] uppercase text-[var(--color-text-secondary)]">
        {mobile ? 'Swipe to turn the page' : 'Use ← → keys, or click a page corner'}
      </p>

      {/* Hidden copy used only to measure how tall each block is */}
      <div ref={measureRef} aria-hidden="true" className="fixed -left-[9999px] top-0 invisible pointer-events-none" style={{ width: contentW }}>
        <PageCtx.Provider value={{ mode: 'measure', active: false, queue: null }}>
          <div className="font-script text-[16px] md:text-[17px] leading-[32px]">
            {ARTICLES.flatMap(({ blocks }) =>
              blocks.map((b) => (
                <div key={b.key} data-bk={b.key} className="flow-root">
                  {b.el}
                </div>
              )),
            )}
          </div>
        </PageCtx.Provider>
      </div>
    </div>
  );
};

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { useLenis } from 'lenis/react';
import { TransitionLink } from '../ui/TransitionLink';
import { Footer } from '../layout/Footer';
import { useSound } from '../../context/SoundContext';
import { NUMBER, EMAIL } from '../client/ClientContact';
import { ARTICLES, CLIMB, FRAMES, JOBS, LEFT_AT, MARKS, PROJECT_COUNT, STOPS, TOTAL, UP_AT, WORK, placeAt } from './stops';
import { GAMES, H, W, paint } from './games';
import { IntroStage } from './IntroStage';

gsap.registerPlugin(ScrollTrigger);

/*
 * "Just exploring": a walk around Ahmed's room. Every object is a page of the site.
 * roomScene.js is the room; this file is the words, the scroll and the game's buttons.
 * Without WebGL, or with reduced motion, the same words are a plain page and the games still work.
 */

const room3d = () => import('./roomScene');
const UNIT_VH = 62; // scroll height for walking from one object to the next
const HELLO = encodeURIComponent('Hi Ahmed, I had a look around your room.');
const LINKS = [
  { label: 'WhatsApp', href: `https://wa.me/${NUMBER}?text=${HELLO}` },
  { label: 'Email', href: `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}` },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ahmed-raza-mun/' },
  { label: 'GitHub', href: 'https://github.com/AhmedRaza186' },
];
const canShow3d = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]';
const main = `inline-flex items-center justify-center min-h-11 px-5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-[15px] font-medium hover:bg-[var(--color-accent)] hover:text-white active:scale-[0.97] transition ${FOCUS}`;
const quiet = `inline-flex items-center min-h-11 text-[15px] underline underline-offset-4 decoration-[var(--color-border-strong)] hover:decoration-current ${FOCUS}`;
const soft = 'text-[var(--color-text-secondary)]';
// phones: one row you can swipe
const row = 'flex gap-2 max-[899px]:overflow-x-auto max-[899px]:-mx-5 max-[899px]:px-5 no-scrollbar min-[900px]:flex-wrap';
const chip = (on) => `shrink-0 whitespace-nowrap min-h-10 px-3.5 rounded-full border text-[14px] transition-colors ${FOCUS} ${on ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white' : 'border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)]'}`;

const Title = ({ children }) => <h2 className="font-display font-medium text-[clamp(1.5rem,3.1vw,2.9rem)] leading-[1.04] tracking-[-0.035em] text-balance">{children}</h2>;
const Actions = ({ children }) => <div className="mt-4 md:mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">{children}</div>;

/** Real buttons laid over the painted game screen. `box` is where that screen is. */
const Pads = ({ game, state, onPress, style }) => (
  <div className="absolute" style={style} role="group" aria-label={game.title}>
    {game.pads(state).map((p) => (
      <button
        key={p.id}
        type="button"
        onClick={() => onPress(p.id)}
        aria-label={p.label}
        className="absolute rounded-lg cursor-pointer hover:bg-white/10 active:bg-white/20 focus-visible:outline-3 focus-visible:outline-[#ffc53d] touch-manipulation"
        style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, width: `${(p.w / W) * 100}%`, height: `${(p.h / H) * 100}%` }}
      />
    ))}
  </div>
);

/** The machine without the room: the same painted screen on a plain canvas. */
const FlatScreen = ({ game, state, onPress }) => {
  const ref = useRef(null);
  useEffect(() => { paint(ref.current.getContext('2d'), game, state); }, [game, state]);
  return (
    <div className="relative mt-6 w-full max-w-[560px]">
      <canvas ref={ref} width={W} height={H} aria-hidden="true" className="block w-full rounded-xl" />
      <Pads game={game} state={state} onPress={onPress} style={{ inset: 0 }} />
    </div>
  );
};

export const ExplorerHome = () => {
  const [flat, setFlat] = useState(() => !canShow3d());
  const sec = useRef(null);
  const stick = useRef(null);
  const rail = useRef(null);
  const pads = useRef(null);
  const room = useRef(null);
  const lenis = useLenis();
  const { playTap, playSuccess, playTick } = useSound();

  const [project, setProject] = useState(0);
  const [camp, setCamp] = useState(0);
  const [g, setG] = useState(0);
  const [state, setState] = useState(() => GAMES[0].start());
  const [playing, setPlaying] = useState(false); // the machine is in front of the visitor
  const game = GAMES[g];
  const [away, setAway] = useState(false); // he has walked out of the first view
  const [intro, setIntro] = useState('off'); // 'room': next door, 'play': into the green screen
  const [green, setGreen] = useState(false); // nothing but green in view
  useEffect(() => { room.current?.setIntro(intro); }, [intro]);
  const door = away && intro === 'off';

  useEffect(() => { room.current?.showWork(project); }, [project]);
  useEffect(() => { room.current?.showGame(game, state); }, [game, state]);
  // the computer's turn
  useEffect(() => {
    if (!state.wait || !game.tick) return undefined;
    const t = setTimeout(() => setState((s) => (s === state ? game.tick(s) : s)), state.wait);
    return () => clearTimeout(t);
  }, [state, game]);
  const press = (id) => {
    const next = game.press(state, id);
    if (next.over && !state.over) playSuccess(); else playTap();
    setState(next);
  };
  const choose = (i) => {
    playTick();
    setG(i);
    setState(GAMES[i].start());
  };

  const glide = useCallback((mark, duration = 1.6) => {
    const el = sec.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + (el.offsetHeight - window.innerHeight) * mark;
    if (lenis) lenis.scrollTo(y, { duration });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }, [lenis]);
  const jump = (i) => glide(MARKS[i]);
  const glideRef = useRef(glide);
  useEffect(() => { glideRef.current = glide; }, [glide]);

  useLayoutEffect(() => {
    if (flat) return undefined;
    let gone = false;
    let r = null;
    let progress = 0;
    let unwatch = () => {};
    const host = stick.current;
    const words = [...host.querySelectorAll('[data-stop]')];
    const tags = [...host.querySelectorAll('[data-tag]')];
    const dots = [...rail.current.querySelectorAll('button')];
    const shown = [];
    let active = -1;
    let near = false;
    let hid = false;
    let st = null;
    // fade each stop's words with how close the camera is to it
    const show = (s) => {
      words.forEach((el, i) => {
        const p = Math.min(1, Math.max(0, 1 - Math.abs(s - i) * (i ? 3.2 : 4)));
        if (shown[i] === p) return;
        shown[i] = p;
        el.style.opacity = p;
        el.style.transform = `translate3d(0, ${(1 - p) * 24}px, 0)`;
        el.style.visibility = p < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = p > 0.6 ? 'auto' : 'none';
      });
      const best = Math.round(s);
      if (best !== active) {
        active = best;
        dots.forEach((b, i) => (i === best ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      }
      // on phones the dock and the floating buttons make way for the words
      const inside = s > 0.45 && st?.isActive;
      if (inside !== hid) { hid = inside; if (inside) document.documentElement.dataset.room = 'in'; else delete document.documentElement.dataset.room; }
      const at = Math.abs(s - 5) < 0.12;
      if (at !== near) { near = at; setPlaying(at); }
      if (r && s < 0.3) r.tags().forEach(([i, x, y]) => { const t = tags[i - 1]; t.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`; });
    };
    show(0);

    const wake = () => { host.dataset.awake = 'true'; r?.wake(); };
    room3d().then(({ createRoom }) => {
      if (gone) return;
      r = createRoom({
        host,
        cardOf: (i) => words[i]?.offsetHeight || 190,
        onAway: setAway,
        onGreen: setGreen,
        onPick: (i) => glideRef.current(MARKS[i]),
        onClimb: setCamp,
        onScreen: (b) => { if (pads.current && b) Object.assign(pads.current.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` }); },
      });
      if (!r) { setFlat(true); return; }
      room.current = r;
      r.onPlace(show);
      r.setPlace(placeAt(progress));
      r.setOut(progress > UP_AT);
      const ro = new ResizeObserver(r.refit);
      words.slice(1).forEach((w) => ro.observe(w));
      unwatch = () => ro.disconnect();
      if (window.__appReady) wake();
    }, () => { if (!gone) setFlat(true); });
    if (!window.__appReady) window.addEventListener('app-ready', wake, { once: true });
    const late = setTimeout(wake, 6000);

    const fine = window.matchMedia('(pointer: fine)').matches;
    // When scrolling stops between two objects, carry on to the next one. ScrollTrigger's own snap
    // pulls a single turn of the mouse wheel back to where it started.
    let quietly = 0;
    const rests = [0, LEFT_AT, ...MARKS.slice(1)];
    const settle = () => {
      const px = st.end - st.start;
      if (!st.isActive || rests.some((m) => Math.abs(m - progress) * px < 6)) return;
      // with him gone there is nothing left to see at LEFT_AT
      const open = r?.isGone() ? rests.filter((m) => m !== LEFT_AT) : rests;
      const to = st.direction > 0 ? open.find((m) => m > progress) : open.findLast((m) => m < progress);
      if (to !== undefined) glideRef.current(to, 0.9);
    };
    st = ScrollTrigger.create({
      onToggle: () => show(placeAt(progress)),
      trigger: sec.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress = self.progress;
        r?.setOut(progress > UP_AT);
        if (r) r.setPlace(placeAt(progress)); else show(placeAt(progress));
        if (fine) { clearTimeout(quietly); quietly = setTimeout(settle, 160); }
      },
    });
    const move = (e) => { if (e.pointerType !== 'touch') r?.setPointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * -2); };
    window.addEventListener('pointermove', move);
    return () => {
      gone = true;
      clearTimeout(late);
      clearTimeout(quietly);
      st.kill();
      window.removeEventListener('app-ready', wake);
      window.removeEventListener('pointermove', move);
      unwatch();
      delete document.documentElement.dataset.room;
      r?.dispose();
      room.current = null;
    };
  }, [flat]);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const p = WORK[project];
  const texts = [
    <>
      <Title>The laptop has my work on it.</Title>
      <div className={`mt-4 ${row}`}>
        {WORK.map((w, i) => <button key={w.slug} type="button" aria-pressed={i === project} onClick={() => { playTick(); setProject(i); }} className={chip(i === project)}>{w.title}</button>)}
      </div>
      <p className={`mt-4 text-[15px] md:text-[17px] leading-relaxed min-h-[3.3em] ${soft}`}>{p.line}</p>
      <Actions>
        <TransitionLink to={`/work/${p.slug}`} className={main}>Open {p.title}</TransitionLink>
        <TransitionLink to="/work" className={quiet}>All {PROJECT_COUNT} projects</TransitionLink>
      </Actions>
    </>,
    <>
      <Title>That building is where I work now.</Title>
      <ul className="mt-4 md:mt-5 divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
        {JOBS.map((j) => (
          <li key={j.name} className="py-2.5 md:py-3 flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="text-[17px] font-medium">{j.name}</span>
            <span className={`text-[14px] ${soft}`}>{j.when}</span>
            <span className={`w-full text-[15px] ${soft}`}>{j.role}</span>
          </li>
        ))}
      </ul>
      <Actions><TransitionLink to="/experience" className={main}>Go inside</TransitionLink></Actions>
    </>,
    <>
      <Title>The mountain is how I got here.</Title>
      <ol className={`mt-4 ${row}`}>
        {CLIMB.map((c, i) => <li key={c.title}><button type="button" aria-pressed={i === camp} onClick={() => { playTick(); setCamp(i); room.current?.goClimb(i); }} className={chip(i === camp)}>{c.title}</button></li>)}
      </ol>
      <p className={`mt-4 text-[15px] md:text-[17px] leading-relaxed min-h-[3.3em] ${soft}`}>{CLIMB[camp].line}</p>
      <Actions><TransitionLink to="/journey" className={main}>Climb it yourself</TransitionLink></Actions>
    </>,
    <>
      <Title>The wall has my certificates.</Title>
      <p className={`mt-4 text-[15px] md:text-[17px] leading-relaxed ${soft}`}>Three from Cisco, a 14-month course and an internship at Saylani, and two nights of coding against the clock.</p>
      <Actions><TransitionLink to="/achievements" className={main}>See all {FRAMES.length} up close</TransitionLink></Actions>
    </>,
    <>
      <Title>The machine works. Play something.</Title>
      <div className={`mt-4 ${row}`}>
        {GAMES.map((x, i) => <button key={x.id} type="button" aria-pressed={i === g} onClick={() => choose(i)} className={chip(i === g)}>{x.title}</button>)}
      </div>
      <p className={`mt-4 text-[15px] md:text-[17px] leading-relaxed ${soft}`}>{game.how}</p>
      <p className="sr-only" aria-live="polite">{state.over || state.say || ''}</p>
      {flat && <FlatScreen game={game} state={state} onPress={press} />}
      {game.slug && <Actions><TransitionLink to={`/work/${game.slug}`} className={quiet}>See my original {game.title}</TransitionLink></Actions>}
    </>,
    <>
      <Title>The notebook is for what I learn.</Title>
      <ul className="mt-4 md:mt-5 divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
        {ARTICLES.slice(0, 3).map((a) => (
          <li key={a.slug}>
            <TransitionLink to={`/writing/${a.slug}`} className={`block py-3 hover:text-[var(--color-accent-text)] transition-colors ${FOCUS}`}>
              <span className="block text-[17px] font-medium leading-snug">{a.title}</span>
              <span className={`block mt-0.5 text-[14px] ${soft}`}>{a.date} · {a.readTime}</span>
            </TransitionLink>
          </li>
        ))}
      </ul>
      <Actions><TransitionLink to="/writing" className={main}>Open the notebook</TransitionLink></Actions>
    </>,
    <>
      <Title>The phone is for you.</Title>
      <p className={`mt-4 text-[15px] md:text-[17px] leading-relaxed ${soft}`}>An idea, a job, or just hello. I read every message myself.</p>
      <div className="mt-4 md:mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
        {LINKS.map((l, i) => <a key={l.label} href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={i ? quiet : main}>{l.label}</a>)}
      </div>
    </>,
  ];

  const hello = (
    <>
      <h1 className="font-display font-medium text-[clamp(2.6rem,5.6vw,5.4rem)] leading-[0.96] tracking-[-0.045em]">
        <span className="block">Ahmed Raza’s room.</span>
        <span className="block text-[var(--color-accent-text)] dark:text-[#93a7ff]">Have a look around.</span>
      </h1>
      <p className={`mt-4 max-w-xl text-[16px] md:text-lg leading-relaxed text-[var(--color-text-primary)]/80`}>I’m a full stack developer in Karachi. Everything I’ve made is somewhere in here.</p>
    </>
  );

  if (flat) {
    return (
      <div data-home="explorer">
        <div className="max-w-[1100px] mx-auto px-5 md:px-10">
          <div className="pt-6 pb-14 md:pb-20">{hello}</div>
          {texts.map((t, i) => <section key={STOPS[i + 1]} id={STOPS[i + 1].toLowerCase()} className="border-t border-[var(--color-border-subtle)] py-12 md:py-16"><div className="max-w-2xl">{t}</div></section>)}
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div data-home="explorer">
      <section
        ref={sec}
        id="room"
        className="jarvis-section relative -mt-24 md:-mt-32"
        data-jarvis-explain="This is Ahmed's room. Scroll to walk around it: the laptop has his projects, the building outside is where he works, the mountain is his journey, his certificates hang on the wall, and the arcade machine in the corner really plays."
        style={{ height: `${Math.round(TOTAL * UNIT_VH + 100)}vh` }}
      >
        <div ref={stick} data-intro={intro === 'off' ? undefined : intro} className="xr-stage sticky top-0 h-[100svh] overflow-hidden">
          <div data-stop={0} className="absolute inset-x-0 top-0 pt-24 md:pt-28 px-5 md:px-10 pointer-events-none">
            <div className="max-w-[1320px] mx-auto [&>*]:max-w-fit">{hello}</div>
            {STOPS.slice(1).map((s, i) => (
              <button key={s} type="button" data-tag onClick={() => jump(i + 1)} style={{ '--d': `${1.1 + i * 0.09}s` }}
                className={`xr-tag hidden md:block absolute left-0 top-0 min-h-9 px-3.5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-[13px] font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors ${FOCUS}`}>{s}</button>
            ))}
          </div>

          <button type="button" onClick={() => { playTap(); setIntro('room'); }} tabIndex={door ? 0 : -1} aria-hidden={!door} data-on={door ? '' : undefined}
            className={`xr-door absolute z-20 left-0 top-[58%] md:top-1/2 inline-flex items-center gap-2.5 min-h-14 pl-4 pr-6 rounded-r-full bg-[var(--color-accent)] text-white text-[16px] font-medium shadow-[0_18px_40px_-16px_rgba(20,20,60,.6)] hover:pl-6 ${FOCUS}`}>
            <span aria-hidden="true">←</span> Introduction
          </button>
          {intro !== 'off' && <IntroStage mode={intro} green={green} setMode={setIntro} />}

          <div ref={pads} className="absolute" style={{ visibility: playing ? 'visible' : 'hidden' }}>
            <Pads game={game} state={state} onPress={press} style={{ inset: 0 }} />
          </div>

          {texts.map((t, i) => (
            <div key={STOPS[i + 1]} data-stop={i + 1} style={{ opacity: 0, visibility: 'hidden' }}
              className="absolute z-10 inset-x-3 bottom-3 min-[900px]:inset-x-auto min-[900px]:bottom-auto min-[900px]:top-1/2 min-[900px]:left-[max(2.5rem,calc((100vw-1320px)/2))] min-[900px]:w-[min(410px,36vw)]">
              <div data-card className="min-[900px]:-translate-y-1/2 max-h-[52svh] min-[900px]:max-h-[74svh] overflow-y-auto overscroll-contain rounded-3xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] shadow-[0_30px_70px_-30px_rgba(20,20,40,.45)] p-5 md:p-7">
                {t}
              </div>
            </div>
          ))}

          <nav ref={rail} aria-label="Around the room" className="hidden min-[900px]:flex absolute right-6 top-1/2 -translate-y-1/2 flex-col z-10">
            {STOPS.map((s, i) => (
              <button key={s} type="button" onClick={() => jump(i)} className={`xr-dot group relative flex items-center justify-end h-8 w-10 ${FOCUS}`} aria-label={s}>
                <span className="absolute right-9 px-2.5 py-1 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-[12px] whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 transition pointer-events-none">{s}</span>
                <span className="xr-pip block h-[3px] w-4 rounded-full bg-[var(--color-text-primary)] opacity-35 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </nav>
        </div>
      </section>
      <Footer />
    </div>
  );
};

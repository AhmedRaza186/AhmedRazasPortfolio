import { useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACTIVITY } from '../../data/devActivity';
import { routeOf } from './cityRoute';

// three.js arrives in its own file, so the text never waits for it
const flight = () => import('./cityFlight');

gsap.registerPlugin(ScrollTrigger);

/*
 * Desktop developer home, hero + work in one scene: scroll flies through the
 * commit city to a tower per project. The 3D lives in cityFlight.js; this file
 * is the scroll wiring and the HTML that fades in at each stop.
 * If WebGL fails, onFail() lets the page fall back to the plain hero and work stack.
 */

const MONO = 'font-mono';
const UNIT_VH = 42; // scroll height per unit of the camera route

export const CityJourney = ({ items, links, TextLink, onFail }) => {
  const sec = useRef(null);
  const stick = useRef(null);
  const labels = useRef(null);
  const rail = useRef(null);
  const route = useMemo(() => routeOf(items.length), [items]);
  const stops = route.marks;
  const height = Math.round(route.total * UNIT_VH + 100); // total scroll = route length

  useLayoutEffect(() => {
    let j = null;
    let gone = false;
    let progress = 0;
    // fade each stop's HTML with how present the camera is there
    let active = -1;
    const overlays = [...stick.current.querySelectorAll('[data-k]')].sort((a, b) => a.dataset.k - b.dataset.k);
    const shown = [];
    const show = (pr) => {
      overlays.forEach((el, i) => {
        const p = pr[i] ?? 0;
        if (shown[i] === p) return;
        shown[i] = p;
        el.style.opacity = String(p);
        el.style.transform = `translate3d(0, ${(1 - p) * 26}px, 0)`;
        el.style.filter = p < 0.98 ? `blur(${(1 - p) * 6}px)` : 'none';
        el.style.visibility = p < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = p > 0.6 ? 'auto' : 'none';
      });
      let best = 0;
      pr.forEach((p, i) => { if (p > pr[best]) best = i; });
      if (best !== active && rail.current) {
        active = best;
        rail.current.querySelectorAll('[data-stop]').forEach((b, i) => b.toggleAttribute('data-on', i === best));
      }
    };
    show([1]);

    flight().then(({ createCityJourney }) => {
      if (gone) return;
      j = createCityJourney({ host: stick.current, labels: labels.current, items });
      if (!j) { onFail?.(); return; }
      j.onStops(show);
      j.setProgress(progress);
    }, () => { if (!gone) onFail?.(); });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sec.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => { progress = self.progress; j?.setProgress(progress); },
        snap: { snapTo: stops.map((s) => s.at), duration: { min: 0.3, max: 0.9 }, delay: 0.12, ease: 'power2.inOut' },
      });
      // hero copy rises in once the curtain opens
      const rise = stick.current.querySelectorAll('.dv-rise');
      gsap.set(rise, { yPercent: 110 });
      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        ctx.add(() => gsap.to(rise, { yPercent: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' }));
      };
      if (window.__appReady) requestAnimationFrame(play);
      window.addEventListener('app-ready', play, { once: true });
      setTimeout(play, 1600);
    }, sec);

    const move = (e) => j?.setPointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * -2);
    window.addEventListener('pointermove', move);
    return () => { gone = true; window.removeEventListener('pointermove', move); ctx.revert(); j?.dispose(); };
  }, [items, stops, onFail]);

  const jump = (at) => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger === sec.current);
    if (st) window.scrollTo({ top: st.start + (st.end - st.start) * at, behavior: 'smooth' });
  };
  const names = ['Start', 'History', ...items.map((w) => w.title), 'HEAD'];

  return (
    <section
      id="work"
      ref={sec}
      data-jarvis-explain={`A flight through Ahmed's commit history: ${ACTIVITY.total} real commits across ${ACTIVITY.repos} public repos, then a tower for each project with its real screen or code.`}
      className="jarvis-section relative -mt-24 md:-mt-32"
      style={{ height: `${height}vh` }}
    >
      <div ref={stick} className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={labels} className="absolute inset-0 pointer-events-none overflow-hidden" />

        {/* 0. start */}
        <div data-k={0} className="absolute inset-0 pointer-events-none">
          <div className="max-w-[1320px] mx-auto px-10 pt-40">
            <div className="flex flex-wrap items-baseline justify-between gap-4 overflow-hidden">
              <div className={`dv-rise ${MONO} text-[12px] text-[var(--dv-muted)]`}>Ahmed Raza · @AhmedRaza186 · Full Stack Engineer at Graymat · Karachi</div>
              <div className="dv-rise flex flex-wrap gap-x-5 text-[15px] pointer-events-auto">
                <TextLink href={links.github}>GitHub ↗</TextLink>
                <TextLink href={links.linkedin}>LinkedIn ↗</TextLink>
                <TextLink href={links.instagram}>Instagram ↗</TextLink>
                <TextLink href="#swap">Swap links ↓</TextLink>
              </div>
            </div>
            <h1 className="mt-10 font-display font-medium text-[clamp(3rem,6.4vw,6.2rem)] leading-[0.96] tracking-[-0.05em]">
              <span className="block overflow-hidden pb-[0.06em]"><span className="dv-rise block text-[var(--dv-ink)]">I build software</span></span>
              <span className="block overflow-hidden pb-[0.08em]"><span className="dv-rise block text-[var(--dv-accent)]">that holds up in production.</span></span>
            </h1>
            <div className="overflow-hidden mt-7"><p className="dv-rise text-lg leading-relaxed text-[var(--dv-muted)] max-w-lg">Job pipelines, AI dev tools and the tests that keep them honest. Below is a year of my real commits. Scroll to fly through it.</p></div>
          </div>
          <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 ${MONO} text-[12px] text-[var(--dv-muted)] flex items-center gap-3`}>
            <span className="dv-scrollcue inline-block w-px h-8 bg-[var(--dv-line-strong)]" /> scroll
          </div>
        </div>

        {/* 1. history */}
        <div data-k={1} className="absolute inset-0 pointer-events-none flex items-end">
          <div className="absolute inset-x-0 bottom-0 h-[62%] bg-[linear-gradient(0deg,var(--dv-bg)_25%,transparent)] opacity-85" />
          <div className="relative max-w-[1320px] w-full mx-auto px-10 pb-16">
            <div className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>git log --all --since=&quot;12 months&quot;</div>
            <div className="mt-3 font-display font-medium text-[clamp(3rem,7vw,7rem)] leading-[0.92] tracking-[-0.05em] text-[var(--dv-ink)]">
              {ACTIVITY.total} commits.<br /><span className="text-[var(--dv-accent)]">{ACTIVITY.repos} repos. One year.</span>
            </div>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[var(--dv-muted)]">Every bar is one day of my public commits, oldest on the left. The towers ahead are the work.</p>
          </div>
        </div>

        {/* 2.. one per project */}
        {items.map((w, i) => (
          <div key={w.slug} data-k={2 + i} className="absolute inset-0 pointer-events-none flex items-center">
            <div className="absolute inset-y-0 left-0 w-[46%] bg-[linear-gradient(90deg,var(--dv-bg)_30%,transparent)] opacity-90" />
            <div className="relative max-w-[1320px] w-full mx-auto px-10">
              <div className="max-w-[27rem]">
                <div className={`flex items-center gap-4 ${MONO} text-[12px] text-[var(--dv-muted)]`}>
                  <span className="tabular-nums">{String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
                  <span className="h-px w-16 bg-[var(--dv-line-strong)]" />
                  <span>{w.role}</span>
                </div>
                <h2 className="mt-4 font-display font-medium text-[clamp(3rem,5.2vw,5.2rem)] leading-[0.92] tracking-[-0.05em] text-[var(--dv-ink)]">{w.title}</h2>
                <p className="mt-5 text-[16px] leading-relaxed text-[var(--dv-muted)]">{w.line}</p>
                <div className={`mt-4 ${MONO} text-[12px] text-[var(--dv-muted)]`}>{w.stack.join(' / ')}</div>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                  <TextLink to={`/work/${w.slug}`}>Case study →</TextLink>
                  {w.code_url && <TextLink href={w.code_url}>Code ↗</TextLink>}
                  {w.live && <TextLink href={w.live}>Live ↗</TextLink>}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* last. HEAD */}
        <div data-k={2 + items.length} className="absolute inset-0 pointer-events-none flex items-end">
          <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(0deg,var(--dv-bg)_30%,transparent)] opacity-85" />
          <div className="relative max-w-[1320px] w-full mx-auto px-10 pb-16">
            <div className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>git rev-parse HEAD</div>
            <div className="mt-4 font-display font-medium text-[clamp(2.8rem,6vw,6rem)] leading-[0.94] tracking-[-0.05em] text-[var(--dv-ink)]">That&apos;s the history<br />so far.</div>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[var(--dv-muted)]">Below: a terminal that answers from these repos, how two of them work inside, and every public repo.</p>
          </div>
        </div>

        {/* chapter rail */}
        <nav ref={rail} aria-label="Chapters" className="absolute right-7 top-1/2 -translate-y-1/2 flex flex-col gap-2.5">
          {stops.map((s, i) => (
            <button
              key={s.id}
              type="button"
              data-stop
              data-at={s.at.toFixed(4)}
              onClick={() => jump(s.at)}
              className={`group flex items-center justify-end gap-3 ${MONO} text-[11px] text-[var(--dv-muted)] hover:text-[var(--dv-ink)] data-[on]:text-[var(--dv-ink)] transition-colors`}
            >
              <span className="px-1.5 py-0.5 bg-[var(--dv-bg)] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-data-[on]:opacity-100 group-data-[on]:translate-x-0 transition-all duration-300">{names[i]}</span>
              <span className="h-px w-4 bg-[var(--dv-line-strong)] group-data-[on]:w-8 group-data-[on]:bg-[var(--dv-accent)] transition-all duration-300" />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

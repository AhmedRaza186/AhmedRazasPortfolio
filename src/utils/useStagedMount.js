import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// The page below the fold is built one section at a time once the opening has played,
// or all at once on the first touch, scroll or key. Building it up front froze phones
// for over a second, right when the headline should appear.
const WAKE = ['pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'];
export const useStagedMount = (total) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    let id = 0;
    let n = 0;
    const idle = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 30);
    const off = () => WAKE.forEach((e) => window.removeEventListener(e, all, true));
    const next = () => {
      if (n >= total) { off(); return; }
      n += 1;
      setStep(n);
      idle(next);
    };
    const all = () => { off(); clearTimeout(id); n = total; setStep(total); };
    const begin = () => { clearTimeout(id); id = setTimeout(next, 1300); }; // after the headline has risen
    id = setTimeout(next, 4000);
    if (window.__appReady) begin();
    else window.addEventListener('app-ready', begin, { once: true });
    const arm = setTimeout(() => WAKE.forEach((e) => window.addEventListener(e, all, { capture: true, passive: true })), 0);
    return () => { clearTimeout(id); clearTimeout(arm); n = total; off(); window.removeEventListener('app-ready', begin); };
  }, [total]);
  // the page has its full height now: let every scroll position settle on it
  useEffect(() => { if (step >= total) ScrollTrigger.refresh(); }, [step, total]);
  return step;
};

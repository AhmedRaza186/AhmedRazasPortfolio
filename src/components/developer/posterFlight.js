import gsap from 'gsap';

/*
 * A removed poster tears off its pin and the wind carries it away. The paper is
 * copied to a fixed layer so it can leave the wall; its slot on the wall stays
 * empty until the returned promise resolves, then the caller drops the card.
 */
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Bring the poster on screen first, so the visitor sees it go
const reveal = async (el) => {
  const seen = () => {
    const b = el.getBoundingClientRect();
    return b.top > 80 && b.bottom < window.innerHeight + 40;
  };
  if (seen()) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  for (let i = 0, y = NaN; i < 24; i++) {
    await wait(80);
    if (window.scrollY === y) break;
    y = window.scrollY;
  }
};

export const flyAway = async (id) => {
  const li = document.querySelector(`[data-card="${CSS.escape(String(id))}"]`);
  const paper = li?.querySelector('[data-paper]');
  if (!paper || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await reveal(li);

  const box = li.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.style.cssText = `position:fixed;inset:0;z-index:70;overflow:hidden;pointer-events:none;perspective:1100px`;
  const sheet = paper.cloneNode(true);
  Object.assign(sheet.style, { position: 'absolute', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${paper.offsetHeight}px`, margin: 0, boxShadow: '0 18px 40px rgba(0,0,0,.35)' });
  sheet.querySelector('[data-pin]')?.remove();
  layer.append(sheet);
  document.body.append(layer);

  const pin = li.querySelector('[data-pin]');
  const shadow = li.querySelector('[data-shadow]');
  const loosePin = pin.cloneNode(true);
  Object.assign(loosePin.style, { position: 'absolute', margin: 0, left: `${box.left + box.width / 2 - 8}px`, top: `${box.top + 3}px` });
  layer.append(loosePin);
  paper.style.visibility = 'hidden';
  shadow.style.visibility = 'hidden';
  // the same gust hits every other poster
  li.closest('[data-wall]')?.dispatchEvent(new CustomEvent('gust', { detail: { x: box.left + box.width / 2 } }));

  const out = window.innerWidth - box.left + 240;
  const up = Math.min(box.top + 120, window.innerHeight * 0.55);
  try {
    await gsap.timeline()
      .set(sheet, { transformOrigin: '50% 10px' })
      // the wind gets under it and pulls on the pin
      .to(sheet, { rotation: -15, rotationX: 34, skewX: 5, duration: 0.34, ease: 'power2.in' }, 0)
      .to(sheet, { rotation: -8, rotationX: 22, duration: 0.14, ease: 'sine.inOut' }, 0.34)
      .to(sheet, { rotation: -24, rotationX: 46, duration: 0.2, ease: 'power2.in' }, 0.48)
      // the pin pops and drops
      .to(loosePin, { y: -26, x: -10, duration: 0.2, ease: 'power2.out' }, 0.66)
      .to(loosePin, { y: window.innerHeight - box.top + 40, x: -34, rotation: 300, duration: 0.8, ease: 'power2.in' }, 0.86)
      // then it is gone: across and up, tumbling, with a dip on the way
      .to(sheet, { x: out, duration: 2, ease: 'power1.in' }, 0.68)
      .to(sheet, { y: 46, duration: 0.4, ease: 'sine.inOut' }, 0.68)
      .to(sheet, { y: -up * 0.55, duration: 0.75, ease: 'sine.inOut' }, 1.08)
      .to(sheet, { y: -up * 0.4, duration: 0.3, ease: 'sine.inOut' }, 1.83)
      .to(sheet, { y: -up, duration: 0.55, ease: 'sine.in' }, 2.13)
      .to(sheet, { rotation: 38, rotationY: 400, rotationX: -30, skewX: -6, duration: 2, ease: 'sine.in' }, 0.68)
      .to(sheet, { scale: 0.72, duration: 1.2, ease: 'sine.in' }, 1.48);
  } finally {
    layer.remove();
  }
};

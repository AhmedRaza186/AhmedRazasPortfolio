import { useEffect, useRef } from 'react';

/*
  Full-body 2D Aru (ported from AhmedsNew-Portfolio/src/components/aru/Aru2D.tsx).
  Renders as a <g> inside a parent <svg>; (x, y) is the point between his feet.
  Limbs and blinking run on one rAF loop that writes transforms directly, so
  changing `action` never re-renders the tree mid-step.

  action: idle | walk | run | knock | hang | wave
  face:   idle | happy | surprised | love | thinking | speaking
  `still` freezes the body (reduced motion); eyes still blink.
  `ids` = { shade, glow } from Aru2DDefs so two copies on a page don't clash.
*/

const SHELL = [233, 220, 195];
const NIGHT = [11, 12, 16];
const mix = (k) => {
  const c = SHELL.map((v, i) => Math.round(NIGHT[i] + (v - NIGHT[i]) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
const EYE = '#4d8dff';

export function Aru2D({ x = 0, y = 0, scale = 1, facing = 'front', action = 'idle', face = 'idle', lit = 1, sprout = 2, still = false, ids }) {
  const body = useRef(null);
  const armL = useRef(null);
  const armR = useRef(null);
  const legL = useRef(null);
  const legR = useRef(null);
  const eyes = useRef(null);
  const mouth = useRef(null);
  const state = useRef({ action, face, still });

  useEffect(() => {
    state.current = { action, face, still };
  }, [action, face, still]);

  useEffect(() => {
    let raf = 0;
    let blinkAt = performance.now() + 1800;
    const loop = (now) => {
      const t = now / 1000;
      const { action: a, face: f, still: s } = state.current;
      let bob = s ? 0 : Math.sin(t * 3) * 1.5;
      let lean = 0;
      let aL = 8;
      let aR = -8;
      let lL = 0;
      let lR = 0;
      if (s) {
        // keep the resting pose
      } else if (a === 'walk') {
        const k = Math.sin(t * 10);
        lL = k * 22;
        lR = -k * 22;
        aL = 8 - k * 25;
        aR = -8 - k * 25;
        bob = -Math.abs(Math.cos(t * 10)) * 4;
      } else if (a === 'run') {
        const k = Math.sin(t * 19);
        lL = k * 40;
        lR = -k * 40;
        aL = 30 - k * 55;
        aR = -30 - k * 55;
        bob = -Math.abs(Math.cos(t * 19)) * 7;
        lean = 10;
      } else if (a === 'knock') {
        aR = -150 + Math.max(0, Math.sin(t * 16)) * 26;
        aL = 10;
      } else if (a === 'hang') {
        aL = 172;
        aR = -172;
        lL = Math.sin(t * 2.2) * 10 + 6;
        lR = Math.sin(t * 2.2 + 0.6) * 10 - 6;
        bob = 0;
      } else if (a === 'wave') {
        aR = -140 + Math.sin(t * 10) * 22;
      }
      body.current?.setAttribute('transform', `translate(0 ${bob.toFixed(2)}) rotate(${lean})`);
      armL.current?.setAttribute('transform', `rotate(${aL.toFixed(1)} -24 -54)`);
      armR.current?.setAttribute('transform', `rotate(${aR.toFixed(1)} 24 -54)`);
      legL.current?.setAttribute('transform', `rotate(${lL.toFixed(1)} -11 -30)`);
      legR.current?.setAttribute('transform', `rotate(${lR.toFixed(1)} 11 -30)`);
      if (eyes.current) {
        const blink = now > blinkAt && now < blinkAt + 120;
        eyes.current.setAttribute('transform', blink ? 'translate(0 -104) scale(1 0.12) translate(0 104)' : '');
        if (now > blinkAt + 120) blinkAt = now + 2400 + Math.random() * 2400;
      }
      if (mouth.current) {
        const open = f === 'speaking' ? 0.35 + Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3)) * 0.9 : 0;
        mouth.current.setAttribute('transform', `translate(0 -84) scale(1 ${open.toFixed(2)}) translate(0 84)`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const shell = mix(Math.max(0.04, lit));
  const shellDark = mix(Math.max(0.03, lit * 0.72));
  const side = facing === 'right' || facing === 'left';
  const flip = facing === 'left' ? -1 : 1;
  const eyeDx = side ? 14 : 0;
  const shade = ids?.shade ?? 'aruShade';
  const glow = ids?.glow ?? 'aruGlow';

  const limb = (len, w) => (
    <>
      <rect x={-w / 2} y={0} width={w} height={len} rx={w / 2} fill={shellDark} />
      <circle cx={0} cy={len} r={w * 0.72} fill={shell} />
    </>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * flip} ${scale})`}>
      <ellipse cx={0} cy={2} rx={34} ry={6} fill="#000" opacity={0.18 + lit * 0.12} />
      <g ref={body}>
        <g ref={legL}>
          <g transform="translate(-11 -30)">{limb(26, 13)}</g>
        </g>
        <g ref={legR}>
          <g transform="translate(11 -30)">{limb(26, 13)}</g>
        </g>
        <ellipse cx={0} cy={-48} rx={27} ry={21} fill={shell} />
        <g ref={armL}>
          <g transform="translate(-24 -54)">{limb(24, 10)}</g>
        </g>
        <g ref={armR}>
          <g transform="translate(24 -54)">{limb(24, 10)}</g>
        </g>
        <rect x={-54} y={-148} width={108} height={86} rx={40} fill={shell} />
        <rect x={-54} y={-148} width={108} height={86} rx={40} fill={`url(#${shade})`} opacity={lit} />
        {facing === 'back' ? (
          <g fill={shellDark}>
            {[-12, 0, 12].map((d) => (
              <rect key={d} x={d - 2} y={-116} width={4} height={22} rx={2} />
            ))}
          </g>
        ) : (
          <>
            <rect x={-40 + eyeDx * 0.6} y={-136} width={side ? 66 : 80} height={62} rx={27} fill="#0b0e15" />
            <g ref={eyes} filter={`url(#${glow})`}>
              {face === 'happy' || face === 'love' ? (
                <g stroke={face === 'love' ? '#ff6b8a' : EYE} strokeWidth={7} strokeLinecap="round" fill="none">
                  <path d={`M${-26 + eyeDx} -100 q8 -12 16 0`} />
                  <path d={`M${10 + eyeDx} -100 q8 -12 16 0`} />
                </g>
              ) : face === 'surprised' ? (
                <g fill={EYE}>
                  <circle cx={-17 + eyeDx} cy={-105} r={9} />
                  <circle cx={17 + eyeDx} cy={-105} r={9} />
                </g>
              ) : face === 'thinking' ? (
                <g fill={EYE}>
                  <rect x={-19 + eyeDx} y={-122} width={12} height={18} rx={6} />
                  <rect x={13 + eyeDx} y={-122} width={12} height={18} rx={6} />
                </g>
              ) : (
                <g fill={EYE}>
                  <rect x={-25 + eyeDx} y={-118} width={14} height={26} rx={7} />
                  <rect x={11 + eyeDx} y={-118} width={14} height={26} rx={7} />
                </g>
              )}
            </g>
            <rect ref={mouth} x={-8 + eyeDx} y={-88} width={16} height={8} rx={4} fill={EYE} opacity={0.9} transform="scale(1 0)" />
          </>
        )}
        <path d="M0 -148 C0 -156 0 -160 1 -166" stroke={lit > 0.2 ? '#4f8a2b' : '#1c2a14'} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {sprout >= 1 && <path d="M1 -162 C-9 -172 -19 -169 -21 -164 C-11 -159 -4 -159 1 -162Z" fill={lit > 0.2 ? '#6cbf3a' : '#22331a'} />}
        {sprout >= 2 && <path d="M1 -165 C10 -176 21 -173 23 -168 C13 -162 6 -162 1 -165Z" fill={lit > 0.2 ? '#8be04e' : '#26381d'} />}
      </g>
    </g>
  );
}

/* Shared defs: render once inside the parent <svg><defs>. */
export function Aru2DDefs({ ids }) {
  return (
    <>
      <linearGradient id={ids?.shade ?? 'aruShade'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".5" />
        <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#6b4f22" stopOpacity=".25" />
      </linearGradient>
      <filter id={ids?.glow ?? 'aruGlow'} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3.5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </>
  );
}

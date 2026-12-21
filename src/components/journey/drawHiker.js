import { clamp, ground as mountain, lerp, smooth } from './terrain';

/* Ahmed in side view. Feet and poles stay planted on the ground while the body moves over them.
   Everything is worked out facing right; dir -1 mirrors the ground, so he can walk back down. */
const STEP = 44; // world units between footfalls
const THIGH = 37;
const SHIN = 37;
const UPPER = 25;
const FORE = 24;
export const SIZE = 340; // offscreen box, with his ground point at (SIZE / 2, SIZE * 0.72)

const SKIN = '#e6b08c';
const HAIR = '#1f1918';
// dressed as in his profile photo: charcoal suit, black shirt, black shoes
const SUIT = '#2f3742';
const SUIT_D = '#222830';
const SHIRT = '#121316';

// The nearest x where both feet are down, so he never stops with a leg in the air
export const restX = (x, dir) => dir * (Math.round((dir * x) / STEP + 0.45) - 0.45) * STEP;

// Foot or pole tip: planted for part of the cycle, then swung forward to the next spot
const contact = (G, x, offset, lift) => {
  const u = x / STEP;
  const n = 2 * Math.floor((u - offset + 0.55) / 2) + offset;
  const r = u - n;
  const from = n * STEP;
  if (r <= 0.65) return { x: from, y: G(from), s: 0, late: clamp((r - 0.2) / 0.45) };
  const s = (r - 0.65) / 0.8;
  const e = s * s * (3 - 2 * s);
  const to = from + 2 * STEP;
  const fx = lerp(from, to, e);
  return { x: fx, y: Math.max(G(fx), lerp(G(from), G(to), e)) + Math.sin(Math.PI * s) * lift, s, late: 0 };
};

// Two-bone IK with y down. bend +1 puts the joint on the right of a hanging limb, -1 on the left.
const joint = (ax, ay, bx, by, l1, l2, bend) => {
  const dx = bx - ax;
  const dy = by - ay;
  const d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.1);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const t = Math.atan2(dy, dx) - bend * a;
  return [ax + Math.cos(t) * l1, ay + Math.sin(t) * l1];
};

let shapes = null;
const getShapes = () => {
  shapes ??= {
    neck: new Path2D('M-4 -120 H9 V-104 Q2 -100 -6 -104 Z'),
    face: new Path2D('M-13 -142 Q-13 -156 4 -156 Q22 -156 22 -142 L23 -138 L27 -131 Q27 -129 23 -129 V-122 Q20 -113 8 -113 Q-9 -114 -13 -130 Z'),
    beard: new Path2D('M-9 -136 Q-4 -136 -3 -129 Q0 -121 9 -122 Q18 -126 24 -124 Q25 -112 19 -106 Q9 -102 0 -109 Q-10 -117 -9 -136 Z M14 -127 Q19 -130 25 -126 L24 -123 Q19 -126 14 -124 Z'),
    fade: new Path2D('M-14 -150 L3 -152 Q1 -143 -1 -136 L-6 -128 L-11 -122 Q-16 -134 -14 -150 Z'),
    // a quiff: lifted at the front, swept back over the crown, short at the sides
    hair: new Path2D('M-13 -147 Q-17 -158 -9 -165 Q0 -172 11 -173 Q22 -177 27 -169 Q30 -161 24 -156 Q20 -159 14 -158 Q6 -157 2 -152 Q-2 -148 -4 -143 Q-8 -147 -13 -147 Z'),
    shirt: new Path2D('M-2 -55 Q9 -54 12 -46 L7 -33 Q3 -44 -2 -55 Z'),
    boot: new Path2D('M-7 -12 H6 V-6 Q16 -5 18 2 V4 H-8 Z'),
    sole: new Path2D('M-8 2 H18 V5 H-8 Z'),
    torso: new Path2D('M-11 2 Q-14 -26 -10 -46 Q-6 -55 3 -54 Q12 -51 13 -38 Q14 -18 10 2 Z'),
    pack: new Path2D('M-10 -54 Q-32 -60 -36 -44 L-38 -10 Q-36 0 -26 0 L-10 -2 Z'),
  };
  return shapes;
};

/* g: 2d context with its origin at his ground point, y down, 1 unit = 1 world unit.
   indoors: no poles or bedroll, and a laptop bag. stand: 0 walking, 1 standing still. */
export const drawHiker = (g, worldX, dir, time, lookUp, { ground = mountain, indoors = false, stand = 0 } = {}) => {
  const S = getShapes();
  const G = (u) => ground(dir * u);
  const x = dir * worldX;
  const gy = G(x);
  const slope = Math.atan2(G(x + 60) - G(x - 60), 120);
  const breath = Math.sin(time * 2.2) * 0.6;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const feet = [contact(G, x, 0, 15), contact(G, x, 1, 15)];
  const ankles = feet.map((f, i) => [
    lerp(f.x - x - 2 + f.late * 5, i ? 5 : -5, stand),
    lerp(gy - f.y - 9 - f.late * 7, -9, stand),
  ]);

  // Hip: as high as both legs allow
  const hx = 3;
  let hy = lerp(-78, -81.5, stand);
  ankles.forEach(([ax, ay]) => {
    const dx = Math.min(70, Math.abs(ax - hx));
    hy = Math.max(hy, ay - Math.sqrt(73 * 73 - dx * dx));
  });
  hy = Math.min(hy, -50);

  const lean = clamp((indoors ? 0.05 * (1 - stand) : 0.1) + slope * 0.5, -0.02, 0.42) * (1 - 0.6 * lookUp);
  const along = (n, side) => [hx + Math.sin(lean) * n + Math.cos(lean) * side, hy - Math.cos(lean) * n + Math.sin(lean) * side + breath];
  const shoulder = along(46, 1);
  const at = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  const limb = (a, b, w1, w2, color) => {
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(a[0] + c * w1, a[1] + s * w1);
    g.lineTo(b[0] + c * w2, b[1] + s * w2);
    g.lineTo(b[0] - c * w2, b[1] - s * w2);
    g.lineTo(a[0] - c * w1, a[1] - s * w1);
    g.fill();
    g.beginPath();
    g.arc(a[0], a[1], w1, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(b[0], b[1], w2, 0, 7);
    g.fill();
  };

  const leg = (i, cloth, boot) => {
    const f = feet[i];
    const a = ankles[i];
    const k = joint(hx, hy, a[0], a[1], THIGH, SHIN, 1);
    limb([hx, hy], k, 10, 7.6, cloth);
    limb(k, a, 7.6, 5.8, cloth);
    g.save();
    g.translate(a[0], a[1] + 5);
    const flat = -Math.atan2(G(f.x + 14) - G(f.x - 8), 22);
    g.rotate((1 - stand) * (f.s > 0 ? lerp(0.55, flat - 0.15, smooth(0, 0.75, f.s)) : flat + f.late * 0.55));
    g.fillStyle = boot;
    g.fill(S.boot);
    g.fillStyle = '#070708';
    g.fill(S.sole);
    g.restore();
  };

  const arm = (offset, sleeve, watch) => {
    const c = contact(G, x - 26, offset, 0);
    const tx = c.x + 34 - x;
    const ty = gy - G(c.x + 34) - (c.s > 0 ? Math.sin(Math.PI * c.s) * 14 : 0);
    const swing = Math.sin((x / STEP + offset) * Math.PI) * (1 - stand);
    const hand = indoors ? [shoulder[0] + 4 + swing * 20, shoulder[1] + 45 - Math.abs(swing) * 5] : [shoulder[0] + 22 + (tx - 20) * 0.22, shoulder[1] + 25 - (tx - 20) * 0.1];
    const elbow = joint(shoulder[0], shoulder[1], hand[0], hand[1], UPPER, FORE, -1);
    const d = Math.hypot(hand[0] - tx, hand[1] - ty) || 1;
    if (!indoors) {
      g.strokeStyle = '#c6ccd6';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(hand[0] + ((hand[0] - tx) / d) * 8, hand[1] + ((hand[1] - ty) / d) * 8);
      g.stroke();
    }
    const cuff = at(elbow, hand, 0.45);
    limb(cuff, hand, 4.4, 3.6, SKIN);
    limb(at(elbow, hand, 0.4), at(elbow, hand, 0.48), 5, 5, SHIRT); // shirt cuff
    limb(shoulder, elbow, 7.4, 6, sleeve);
    limb(elbow, cuff, 6, 5.2, sleeve);
    if (watch) limb(at(elbow, hand, 0.74), at(elbow, hand, 0.8), 4.4, 4.4, '#c3c8cf');
    g.fillStyle = SKIN;
    g.beginPath();
    g.arc(hand[0], hand[1], 4.8, 0, 7);
    g.fill();
  };

  arm(1, SUIT_D, false);
  leg(1, '#232930', '#101114');

  // backpack and jacket
  g.save();
  g.translate(hx, hy + breath * 0.4);
  g.rotate(lean);
  if (indoors) {
    g.fillStyle = '#3a3f4d';
    g.beginPath();
    g.roundRect(-27, -50, 20, 42, 8);
    g.fill();
    g.fillStyle = '#2b2f3a';
    g.beginPath();
    g.roundRect(-30, -32, 10, 20, 4);
    g.fill();
  } else {
    g.fillStyle = '#a84a2a';
    g.fill(S.pack);
    g.fillStyle = '#843718';
    g.beginPath();
    g.roundRect(-41, -32, 14, 24, 5);
    g.fill();
    g.fillStyle = '#5f7a55';
    g.beginPath();
    g.roundRect(-38, -68, 30, 13, 6.5);
    g.fill();
    g.strokeStyle = '#dcd2bd';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-30, -68);
    g.lineTo(-30, -40);
    g.moveTo(-17, -68);
    g.lineTo(-17, -40);
    g.stroke();
  }
  g.fillStyle = SUIT;
  g.fill(S.torso);
  // black shirt in the open front, a lapel edge, two buttons
  g.fillStyle = SHIRT;
  g.fill(S.shirt);
  g.strokeStyle = SUIT_D;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(1, -53);
  g.quadraticCurveTo(4, -42, 7.5, -33);
  g.stroke();
  g.fillStyle = '#0c0d0f';
  [-27, -18].forEach((y) => { g.beginPath(); g.arc(10.6, y, 1.1, 0, 7); g.fill(); });
  g.strokeStyle = indoors ? '#2b2f3a' : '#6d2c14';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-4, -53);
  g.quadraticCurveTo(10, -40, -4, -14);
  g.stroke();
  g.restore();

  // head: stays up, looking where he's going
  const nk = along(51, 2);
  g.save();
  g.translate(nk[0], nk[1]);
  g.rotate(lean * 0.35 - 0.12 - lookUp * 0.3);
  g.scale(0.47, 0.47);
  g.translate(-2, 108);
  g.fillStyle = '#c48a66';
  g.fill(S.neck);
  g.fillStyle = SKIN;
  g.fill(S.face);
  g.fillStyle = HAIR;
  g.fill(S.beard);
  g.beginPath();
  g.ellipse(17, -138, 2.2, 2.8, 0, 0, 7);
  g.fill();
  g.strokeStyle = HAIR;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(11, -145);
  g.quadraticCurveTo(16, -148, 22, -146);
  g.stroke();
  g.fillStyle = '#3d322e';
  g.fill(S.fade);
  g.fillStyle = HAIR;
  g.fill(S.hair);
  g.fillStyle = '#d0966f';
  g.beginPath();
  g.ellipse(-4, -134, 4, 6, 0, 0, 7);
  g.fill();
  g.restore();

  leg(0, SUIT, '#17181b');
  arm(0, SUIT, true);
};

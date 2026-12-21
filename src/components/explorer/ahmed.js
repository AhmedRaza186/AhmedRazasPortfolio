import * as THREE from 'three';

/* Ahmed on his gaming chair, dressed as in his profile photo: charcoal suit, black shirt, quiff. Each function fills one kit, so the parts that move are separate meshes.
   Units are decimetres and he faces +z, with the chair's post at the origin. */

const SKIN = '#dfa680';
const SKIN_D = '#cc9069';
const HAIR = '#231b19';
const FADE = '#3d322e';
const SUIT = '#2c333d';
const SUIT_D = '#20262e';
const SHIRT = '#131417';
const CLOTH = SUIT;
const SHOE = '#121315';
const SEAT = '#1c1f29';
const SEAT_L = '#2a2e3b';
const TRIM = '#3157ff';

const UP = new THREE.Vector3(0, 1, 0);
// a tapered limb with round ends, from point a to point b
const limb = (k, a, b, r1, r2, color, ends = true) => {
  const A = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(A);
  const g = new THREE.CylinderGeometry(r2, r1, d.length(), 20, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()));
  k.add(g, color, ...A.clone().addScaledVector(d, 0.5).toArray());
  if (!ends) return;
  k.ball(r1, color, ...a);
  k.ball(r2, color, ...b);
};
const egg = (k, w, h, d, color, x, y, z, ...rot) => k.add(new THREE.SphereGeometry(1, 24, 16).scale(w, h, d), color, x, y, z, ...rot);
// a band of cloth around the body: [height, radius] pairs, flattened front to back
const wrap = (k, pts, color, x, y, z, flat) => k.add(new THREE.LatheGeometry(pts.map(([h, r]) => new THREE.Vector2(r, h)), 36).scale(1, 1, flat), color, x, y, z);

export const chairFoot = (k) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const x = Math.cos(a) * 2.5;
    const z = Math.sin(a) * 2.5;
    limb(k, [0, 1, 0], [x, 0.72, z], 0.3, 0.19, SEAT_L);
    k.tube(0.36, 0.36, 0.34, '#0f1117', x, 0.36, z, Math.PI / 2, 0, a);
  }
  k.tube(0.24, 0.24, 2.2, '#8d93a1', 0, 2.1, 0);
  k.tube(0.42, 0.46, 1.1, SEAT, 0, 1.6, 0);
};

export const chairSeat = (k) => {
  k.box(2, 0.4, 2, '#0f1117', 0, 3.45, 0);
  k.box(4.1, 0.95, 4.3, SEAT, 0, 4.1, 0.35, 0.4);
  k.box(2.5, 0.3, 4.1, SEAT_L, 0, 4.53, 0.42, 0.14);
  [-1, 1].forEach((d) => {
    k.box(0.75, 0.75, 4.1, TRIM, d * 1.85, 4.5, 0.3, 0.32);
    // arm rest
    k.box(0.3, 2.3, 0.6, '#0f1117', d * 2.55, 5.1, -0.2, 0.1);
    k.box(0.75, 0.3, 2.5, SEAT_L, d * 2.55, 6.35, 0.3, 0.14);
  });
  // back: a tall shell, wings at the shoulders, a pillow for the head
  const lean = -0.13;
  const up = (y) => -1.75 + (y - 4.4) * lean;
  const s = new THREE.Shape();
  [[-1.75, 0], [-2, 1.4], [-1.65, 3.1], [-2.15, 5], [-1.9, 6.3], [-1.35, 7.1], [-1.2, 8.7], [-0.8, 9.2]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  [[0.8, 9.2], [1.2, 8.7], [1.35, 7.1], [1.9, 6.3], [2.15, 5], [1.65, 3.1], [2, 1.4], [1.75, 0]].forEach(([x, y]) => s.lineTo(x, y));
  k.add(new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelThickness: 0.2, bevelSize: 0.16, bevelSegments: 3 }).translate(0, 0, -0.35), SEAT, 0, 4.4, -1.75, lean);
  [-1, 1].forEach((d) => {
    limb(k, [d * 1.75, 5.9, up(5.9) + 0.3], [d * 1.5, 7.5, up(7.5) + 0.3], 0.33, 0.3, TRIM);
    limb(k, [d * 1.5, 7.5, up(7.5) + 0.3], [d * 1.9, 9.4, up(9.4) + 0.35], 0.3, 0.36, TRIM);
    k.box(0.16, 6, 0.06, TRIM, d * 0.75, 7.7, up(7.7) - 0.6, 0.03, lean); // stripes down the back
    k.box(0.75, 0.5, 0.08, TRIM, d * 0.68, 11.5, up(11.5) - 0.58, 0.04, lean, 0, d * -0.2);
  });
  k.box(1.9, 0.95, 0.5, TRIM, 0, 12.35, up(12.35) + 0.3, 0.22, lean);
};

/* Trunk: hips, polo, neck. Drawn as if seated, with the hip joint at HIP. */
export const HIP = [0, 5.35, -0.3];
export const body = (k) => {
  egg(k, 1.5, 0.85, 1.05, CLOTH, 0, 5.2, -0.4);
  // jacket, in bands, open at the front over a black shirt
  const R = [[0, 1.42], [1, 1.4], [2, 1.5], [3, 1.66], [3.75, 1.66], [4.3, 1.42], [4.65, 1], [4.85, 0.5]];
  const at = (h) => { const i = Math.max(1, R.findIndex(([y]) => y >= h)); const [a, b] = [R[i - 1], R[i]]; return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0]); };
  const band = (from, to, color, out = 0) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const h = from + ((to - from) * i) / 10; pts.push([h, at(h) + out]); }
    wrap(k, pts, color, 0, 5.1, -0.45, 0.7);
  };
  // a strip down the front whose half-width (radians round the body) changes with height
  const front = (from, to, half, color, out) => {
    for (let i = 0; i < 40; i++) {
      const h0 = from + ((to - from) * i) / 40;
      const h1 = from + ((to - from) * (i + 1)) / 40;
      const p = half((h0 + h1) / 2);
      const g = new THREE.LatheGeometry([h0, (h0 + h1) / 2, h1].map((h) => new THREE.Vector2(at(h) + out, h)), 10, -p, p * 2).scale(1, 1, 0.7);
      k.add(g, color, 0, 5.1, -0.45);
    }
  };
  const V = (h) => 0.04 + Math.max(0, h - 2.3) * 0.2;
  band(0, 4.85, SUIT);
  front(1.7, 4.7, (h) => V(h) + 0.3, SUIT_D, 0.03); // lapels
  front(2.25, 4.85, V, SHIRT, 0.055); // shirt
  front(0, 1.75, () => 0.025, SUIT_D, 0.03); // where the jacket closes
  [1.55, 0.75].forEach((h) => k.ball(0.09, '#121316', 0.12, 5.1 + h, -0.45 + at(h) * 0.7 + 0.05));
  // shirt collar
  [-1, 1].forEach((d) => k.box(0.6, 0.14, 0.55, SHIRT, d * 0.4, 9.82, 0.18, 0.06, 0.85, d * 0.5, d * -0.35));
  k.tube(0.62, 0.72, 0.42, SHIRT, 0, 9.82, -0.42);
  k.tube(0.52, 0.56, 0.9, SKIN_D, 0, 10.1, -0.4);
};
/* Legs hang from the hip and from the knee */
export const THIGH = 3.5;
export const SHIN = 4.25;
export const SOLE = 1.1; // ankle above the floor
export const thigh = (k) => limb(k, [0, 0, 0], [0, -THIGH, 0], 0.82, 0.62, CLOTH);
export const shin = (k) => {
  limb(k, [0, 0, 0], [0, -SHIN, 0], 0.62, 0.42, CLOTH);
  k.box(0.8, 0.55, 1.9, SHOE, 0, -SHIN - 0.62, 0.45, 0.3);
  k.box(0.84, 0.14, 1.98, '#060607', 0, -SHIN - 0.93, 0.45, 0.06);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sleeve = (k, s, e) => {
  limb(k, s, mix(s, e, 0.82), 0.62, 0.52, SUIT);
  limb(k, mix(s, e, 0.74), mix(s, e, 0.8), 0.48, 0.47, SHIRT, false); // shirt cuff
  limb(k, mix(s, e, 0.75), e, 0.4, 0.4, SKIN);
};
const palm = (k, h, d) => {
  const p = (n, x = 0, y = 0) => [h[0] + d[0] * n + x, h[1] + d[1] * n + y, h[2] + d[2] * n];
  egg(k, 0.36, d[1] > 0.5 ? 0.42 : 0.2, d[1] > 0.5 ? 0.18 : 0.42, SKIN, ...p(0.35));
  [-0.24, -0.08, 0.08, 0.24].forEach((x, i) => limb(k, p(0.55, x), p(0.95 + (i % 3 ? 0.12 : 0), x * 1.35), 0.095, 0.085, SKIN));
  limb(k, p(0.2, -0.26), p(0.58, -0.5), 0.11, 0.095, SKIN);
};

/* An arm hangs from the shoulder, its lower half from the elbow. Drawn for his right side. */
export const SHOULDER = [-1.62, 9.1, -0.45];
export const UPPER = 2.2;
export const upperArm = (k) => sleeve(k, [0, 0, 0], [0, -UPPER, 0]);
export const foreArm = (watch) => (k) => {
  if (watch) k.tube(0.37, 0.37, 0.3, '#c3c8cf', 0, 1.45, 0);
  limb(k, [0, 0, 0], [0, 1.85, 0], 0.4, 0.28, SKIN);
  palm(k, [0, 1.85, 0], [0, 1, 0]);
};

/* Head, from the top of the neck */
export const NECK = [0, 10.4, -0.35];
export const head = (k) => {
  egg(k, 1.02, 1.22, 1.06, SKIN, 0, 1.25, 0.1);
  egg(k, 0.82, 0.62, 0.8, SKIN, 0, 0.55, 0.24);
  [-1, 1].forEach((d) => {
    egg(k, 0.14, 0.27, 0.2, SKIN_D, d * 1.03, 1.15, 0.02);
    egg(k, 0.28, 0.07, 0.08, HAIR, d * 0.4, 1.66, 1.03, 0, d * 0.32, d * -0.1);
    egg(k, 0.2, 0.135, 0.07, '#fbf6ee', d * 0.39, 1.34, 1.045, 0, d * 0.34);
  });
  egg(k, 0.15, 0.3, 0.2, SKIN_D, 0, 1.1, 1.14, -0.2);
  egg(k, 0.2, 0.13, 0.16, SKIN, 0, 0.94, 1.19);
  // beard: one trimmed shell from ear to ear, its cheek line sloping down to the mouth, over a full chin
  k.add(new THREE.SphereGeometry(1, 40, 20, -0.2, Math.PI + 0.4, Math.PI * 0.5, Math.PI * 0.5).scale(1.07, 1.02, 1.12), HAIR, 0, 1.08, 0.1, 0.34);
  egg(k, 0.92, 0.6, 0.9, HAIR, 0, 0.36, 0.3);
  // moustache and lip, sitting just proud of the beard
  [-1, 1].forEach((d) => egg(k, 0.3, 0.08, 0.1, HAIR, d * 0.22, 0.76, 1.15, 0, d * 0.3, d * -0.2));
  egg(k, 0.24, 0.075, 0.08, '#b9685a', 0, 0.6, 1.17);
  // hair: sides faded short, a smooth quiff on top lifted at the front and swept back
  k.add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(1.06, 1.2, 1.09), FADE, 0, 1.38, -0.12, -0.42);
  egg(k, 0.94, 0.42, 1.06, HAIR, 0, 2.3, -0.08, -0.15);
  egg(k, 0.86, 0.46, 0.66, HAIR, 0, 2.48, 0.5, -0.55);
  egg(k, 0.6, 0.24, 0.6, '#302624', 0.04, 2.72, 0.3, -0.4);
};
export const pupils = (k) => [-1, 1].forEach((d) => {
  egg(k, 0.11, 0.125, 0.05, '#2a1b14', d * 0.385, 0, 0, 0, d * 0.3);
  egg(k, 0.032, 0.036, 0.02, '#ffffff', d * 0.385 + 0.04, 0.045, 0.05);
});
export const EYES = [0, 1.34, 1.095];

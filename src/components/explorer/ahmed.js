import * as THREE from 'three';

/* Ahmed on his gaming chair: the same navy polo with mustard stripes he wears on the Journey and
   Experience pages. Each function fills one kit, so the parts that move are separate meshes.
   Units are decimetres and he faces +z, with the chair's post at the origin. */

const SKIN = '#dfa680';
const SKIN_D = '#cc9069';
const HAIR = '#231b19';
const NAVY = '#263b78';
const NAVY_D = '#1b2a58';
const MUSTARD = '#d9a040';
const CLOTH = '#34373f';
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

/* Seated body: everything but the head and the arm he waves with */
export const body = (k) => {
  // jeans and shoes
  egg(k, 1.5, 0.85, 1.2, CLOTH, 0, 5.2, -0.4);
  [-1, 1].forEach((d) => {
    const knee = [d * 1.05, 5.35, 3.2];
    const ankle = [d * 1.1, 1.1, 3.5 + (d > 0 ? 0.5 : 0)];
    limb(k, [d * 0.75, 5.4, -0.3], knee, 0.82, 0.62, CLOTH);
    limb(k, knee, ankle, 0.62, 0.42, CLOTH);
    k.box(0.85, 0.62, 1.95, '#f4efe3', ankle[0], 0.5, ankle[2] + 0.45, 0.28);
    k.box(0.92, 0.2, 2.05, '#e8603c', ankle[0], 0.15, ankle[2] + 0.45, 0.09);
  });
  // polo, in bands: navy, with mustard and two thin navy lines across the chest
  const R = [[0, 1.42], [1, 1.4], [2, 1.5], [3, 1.66], [3.75, 1.66], [4.3, 1.42], [4.65, 1], [4.85, 0.5]];
  const at = (h) => { const i = Math.max(1, R.findIndex(([y]) => y >= h)); const [a, b] = [R[i - 1], R[i]]; return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0]); };
  const band = (from, to, color, out = 0) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const h = from + ((to - from) * i) / 10; pts.push([h, at(h) + out]); }
    wrap(k, pts, color, 0, 5.1, -0.45, 0.7);
  };
  band(0, 4.85, NAVY);
  band(2, 3.1, MUSTARD, 0.02);
  band(2.28, 2.4, NAVY, 0.035);
  band(2.68, 2.8, NAVY, 0.035);
  // collar and buttons
  [-1, 1].forEach((d) => k.box(0.72, 0.14, 0.6, NAVY_D, d * 0.42, 9.82, 0.2, 0.06, 0.85, d * 0.5, d * -0.35));
  k.tube(0.66, 0.78, 0.42, NAVY_D, 0, 9.82, -0.42);
  k.box(0.24, 0.95, 0.06, NAVY_D, 0, 9.1, 0.66, 0.03, -0.2);
  [8.9, 9.25].forEach((y) => k.ball(0.05, '#e8e2d2', 0, y, 0.82 - (y - 8.9) * 0.3));
  k.tube(0.52, 0.56, 0.9, SKIN_D, 0, 10.1, -0.4);
  // the resting arm, hand on the arm rest, watch on
  const s = [1.62, 9.1, -0.45];
  const e = [2.4, 7.05, -0.35];
  const h = [2.35, 6.85, 1.45];
  sleeve(k, s, e);
  limb(k, e, h, 0.4, 0.28, SKIN);
  k.tube(0.36, 0.36, 0.28, '#e3e7ec', 2.36, 6.9, 1.05, Math.PI / 2);
  palm(k, h, [0, -0.05, 1]);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sleeve = (k, s, e) => {
  limb(k, s, mix(s, e, 0.82), 0.62, 0.52, NAVY);
  limb(k, mix(s, e, 0.45), mix(s, e, 0.68), 0.64, 0.62, MUSTARD, false);
  limb(k, mix(s, e, 0.75), e, 0.4, 0.4, SKIN);
};
const palm = (k, h, d) => {
  const p = (n, x = 0, y = 0) => [h[0] + d[0] * n + x, h[1] + d[1] * n + y, h[2] + d[2] * n];
  egg(k, 0.36, d[1] > 0.5 ? 0.42 : 0.2, d[1] > 0.5 ? 0.18 : 0.42, SKIN, ...p(0.35));
  [-0.24, -0.08, 0.08, 0.24].forEach((x, i) => limb(k, p(0.55, x), p(0.95 + (i % 3 ? 0.12 : 0), x * 1.35), 0.095, 0.085, SKIN));
  limb(k, p(0.2, -0.26), p(0.58, -0.5), 0.11, 0.095, SKIN);
};

/* The waving arm hangs from the shoulder; its lower half hangs from the elbow */
export const SHOULDER = [-1.62, 9.1, -0.45];
export const UPPER = 2.2;
export const upperArm = (k) => sleeve(k, [0, 0, 0], [0, -UPPER, 0]);
export const foreArm = (k) => {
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
    // beard up to the ears
    egg(k, 0.16, 0.66, 0.42, HAIR, d * 0.82, 0.82, 0.3, 0.12, 0, d * 0.2);
  });
  egg(k, 0.15, 0.3, 0.2, SKIN_D, 0, 1.1, 1.14, -0.2);
  egg(k, 0.2, 0.13, 0.16, SKIN, 0, 0.94, 1.19);
  // beard, moustache, mouth
  egg(k, 0.88, 0.6, 0.84, HAIR, 0, 0.28, 0.28);
  [-1, 1].forEach((d) => {
    egg(k, 0.3, 0.085, 0.12, HAIR, d * 0.24, 0.75, 1.08, 0, d * 0.35, d * -0.22);
    egg(k, 0.16, 0.3, 0.3, HAIR, d * 0.56, 0.55, 0.82, 0, d * 0.3);
  });
  egg(k, 0.27, 0.085, 0.1, '#b9685a', 0, 0.59, 1.07);
  // hair: short at the sides, full on top, brushed across
  k.add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.66).scale(1.09, 1.24, 1.12), HAIR, 0, 1.36, -0.12, -0.42);
  [[-0.55, 2.28, 0.62, 0.55, 0.32, 0.55, 0.3], [-0.05, 2.4, 0.72, 0.62, 0.34, 0.52, 0.1], [0.45, 2.3, 0.66, 0.6, 0.32, 0.5, -0.25], [0.82, 1.98, 0.42, 0.3, 0.42, 0.5, -0.35], [-0.86, 1.98, 0.35, 0.26, 0.4, 0.52, 0.3], [0, 2.45, 0.1, 0.95, 0.35, 0.85, 0]]
    .forEach(([x, y, z, w, h, d, r]) => egg(k, w, h, d, HAIR, x, y, z, 0.25, 0, r));
  [-0.5, -0.1, 0.3].forEach((x, i) => egg(k, 0.34, 0.12, 0.42, '#35292a', x, 2.62 - Math.abs(i - 1) * 0.07, 0.6, 0.3, 0.5, 0.12 - i * 0.12));
};
export const pupils = (k) => [-1, 1].forEach((d) => {
  egg(k, 0.11, 0.125, 0.05, '#2a1b14', d * 0.385, 0, 0, 0, d * 0.3);
  egg(k, 0.032, 0.036, 0.02, '#ffffff', d * 0.385 + 0.04, 0.045, 0.05);
});
export const EYES = [0, 1.34, 1.095];

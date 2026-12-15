import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { garden, villa } from '../experience/rooms';
import { ARTICLES, CLIMB, SPINES } from './stops';

/* Shapes and painted surfaces for the room. roomScene.js puts them in place and moves them. */

export const DISPLAY = '"Inter Tight", Inter, sans-serif';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const overshoot = (t) => { const u = t - 1; return 1 + 2.5 * u * u * u + 1.5 * u * u; };

export const WALL = -4.2; // z of the back wall
export const DESK = 7.4; // height of the desk top
export const WIN = { x: -8.6, y: 16.6, w: 10.4, h: 9.2 };
export const HILL = { x: -20.4, y: 10.35, z: -2.2 };
export const ARC = { x: 16.2, z: -1.6, tilt: 0.185 };
export const OAK = '#c98f58';
export const OAK_D = '#a8713f';

// Collects coloured shapes and welds them into one mesh
export const kit = () => {
  const parts = [];
  const add = (geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), turn, new THREE.Vector3(1, 1, 1)));
    if (color) {
      const c = new THREE.Color(color);
      const a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    geo.dispose();
    parts.push(g);
  };
  return {
    add,
    box: (w, h, d, color, x, y, z, r = 0.08, ...rot) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), color, x, y, z, ...rot),
    tube: (r1, r2, h, color, x, y, z, ...rot) => add(new THREE.CylinderGeometry(r1, r2, h, 28), color, x, y, z, ...rot),
    ball: (r, color, x, y, z) => add(new THREE.SphereGeometry(r, 18, 12), color, x, y, z),
    leaf: (size, w, h, d, color, x, y, z, a, spread) => add(new THREE.SphereGeometry(size, 10, 8).scale(w, h, d), color, x, y, z, Math.sin(a) * spread, a, -Math.cos(a) * spread),
    weld: (mat) => {
      const m = new THREE.Mesh(mergeGeometries(parts), mat);
      parts.forEach((p) => p.dispose());
      m.castShadow = m.receiveShadow = true;
      return m;
    },
  };
};

/** A canvas you can paint again whenever it changes. */
export const art = (w, h, paint) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, redraw: (...a) => { paint(g, w, h, ...a); tex.needsUpdate = true; } };
};

const centred = (g, s, x, y, font, color, max) => {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(s, x, y, max);
};
const sky = (stops) => (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([at, c]) => s.addColorStop(at, c));
  g.fillStyle = s;
  g.fillRect(0, 0, w, h);
};
export const daySky = sky([[0, '#8fbdf5'], [0.75, '#dcebf7'], [1, '#f7ead2']]);
export const nightSky = sky([[0, '#0a1030'], [0.7, '#2a2f66'], [1, '#6b4a73']]);

export const paintMarquee = (g, w, h) => {
  g.fillStyle = '#f0b323';
  g.fillRect(0, 0, w, h);
  g.letterSpacing = '-8px';
  centred(g, 'Your turn', w / 2, h / 2 + 10, `800 210px ${DISPLAY}`, '#1b2cae', w - 80);
};
export const paintBoot = (g, w, h) => {
  const s = g.createLinearGradient(0, 0, w, h);
  s.addColorStop(0, '#3157ff');
  s.addColorStop(1, '#1b2cae');
  g.fillStyle = s;
  g.fillRect(0, 0, w, h);
  g.letterSpacing = '-6px';
  centred(g, 'Ahmed Raza', w / 2, h / 2, `700 150px ${DISPLAY}`, '#fff');
};
/* The front of IDM Pakistan, as drawn for the Experience page: 1 drawn unit is IDM_S decimetres. */
export const IDM_S = 0.0107;
export const IDM_BOX = { x: -400, y: -885, w: 1340, h: 890 };
export const paintIdm = (g, w, h) => {
  g.setTransform(w / IDM_BOX.w, 0, 0, h / IDM_BOX.h, (-IDM_BOX.x * w) / IDM_BOX.w, (-IDM_BOX.y * h) / IDM_BOX.h);
  g.clearRect(IDM_BOX.x, IDM_BOX.y, IDM_BOX.w, IDM_BOX.h);
  garden(g, 0);
  villa(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
};

/** The incoming call. t moves the rings and the green button; face is his photo once it has loaded. */
export const paintCall = (face) => (g, w, h, t = 0) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#2c46b8');
  s.addColorStop(1, '#101532');
  g.fillStyle = s;
  g.fillRect(0, 0, w, h);
  g.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.6 + i / 3) % 1;
    g.strokeStyle = `rgba(255,255,255,${(1 - p) * 0.35})`;
    g.beginPath();
    g.arc(w / 2, 450, 112 + p * 110, 0, 7);
    g.stroke();
  }
  g.save();
  g.beginPath();
  g.arc(w / 2, 450, 112, 0, 7);
  g.clip();
  g.fillStyle = '#f0b323';
  g.fillRect(w / 2 - 112, 338, 224, 224);
  if (face.complete && face.naturalWidth) g.drawImage(face, w / 2 - 112, 338, 224, 224);
  g.restore();
  centred(g, 'Ahmed Raza', w / 2, 150, `600 64px ${DISPLAY}`, '#fff');
  centred(g, 'Karachi, Pakistan', w / 2, 212, `400 33px ${DISPLAY}`, 'rgba(255,255,255,.75)');
  [['#e8403c', 150, 2.36], ['#34c759', w - 150, 0]].forEach(([c, x, r], i) => {
    const y = 930 - (i ? Math.abs(Math.sin(t * 5)) * 16 : 0);
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, 62, 0, 7);
    g.fill();
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.strokeStyle = '#fff';
    g.lineWidth = 15;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(16, -16, 34, 1.75, 2.95);
    g.stroke();
    g.restore();
  });
};

/** A ruled page with one article's title on it. */
export const paintLeaf = (n) => (g, w, h) => {
  g.fillStyle = '#fdf9ee';
  g.fillRect(0, 0, w, h);
  const rule = (color, width, pts) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    pts.forEach(([x, y]) => g.lineTo(x, y));
    g.stroke();
  };
  for (let y = 150; y < h - 30; y += 48) rule('rgba(49,87,255,.16)', 2, [[0, y], [w, y]]);
  rule('rgba(232,64,60,.4)', 2, [[84, 0], [84, h]]);
  const a = ARTICLES[n % ARTICLES.length];
  g.fillStyle = '#1d2233';
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.font = `700 62px ${DISPLAY}`;
  let line = '';
  let y = 236;
  a.title.split(' ').forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > w - 150) {
      g.fillText(line, 112, y);
      y += 72;
      line = word;
    } else line = next;
  });
  g.fillText(line, 112, y);
  g.font = `500 30px ${DISPLAY}`;
  g.fillStyle = '#3157ff';
  g.fillText(`${a.date} · ${a.readTime}`, 112, y + 62);
  // handwriting, where the text would be
  for (let r = 0; r < 7; r++) {
    const ly = y + 136 + r * 48;
    if (ly > h - 40) break;
    const pts = [];
    for (let x = 112; x < w - 60 - ((r * 83 + n * 40) % 170); x += 7) pts.push([x, ly - 8 + (Math.sin(x * 0.043 + r) > -0.75 ? Math.sin(x * 0.19 + r * 2 + n) * 5 : 0)]);
    rule('rgba(29,34,51,.5)', 4, pts);
  }
};

/* Everything that never moves, into one kit */
export const furnish = (k) => {
  k.box(148, 1.1, 0.3, '#f8f4ea', 16, 0.55, WALL + 0.15, 0.05); // skirting
  [[11.5, '#3d5bd9'], [10.4, '#f1e9d8'], [9.9, '#3d5bd9']].forEach(([r, c], i) => k.add(new THREE.CylinderGeometry(r, r, 0.12 + i * 0.03, 64), c, 0.5, 0.06, 6));
  // desk, with drawers on the right
  k.box(21, 0.5, 7.4, OAK, 0, DESK - 0.25, -0.2, 0.14);
  k.box(5.2, 5.6, 6.2, '#f4eee1', 7.4, 4.1, -0.3, 0.12);
  [5.9, 4.1, 2.3].forEach((y) => {
    k.box(4.8, 1.6, 0.16, '#fffaf0', 7.4, y, 2.86, 0.06);
    k.box(1.3, 0.16, 0.2, OAK_D, 7.4, y + 0.1, 3.02, 0.05);
  });
  k.box(5.2, 1.3, 6.2, OAK_D, 7.4, 0.65, -0.3, 0.05);
  [2.6, -3].forEach((z) => k.box(0.6, DESK - 0.5, 0.6, OAK_D, -9.6, (DESK - 0.5) / 2, z, 0.1));
  // desk lamp: base, post, arm, shade
  k.tube(1, 1.15, 0.3, '#f0b323', 9.1, DESK + 0.15, -2);
  k.tube(0.11, 0.11, 4.9, '#3a3630', 9.1, DESK + 2.6, -2);
  k.tube(0.11, 0.11, 2.3, '#3a3630', 8.25, DESK + 5.35, -1.75, 0.2, 0, 1.25);
  k.ball(0.2, '#3a3630', 9.1, DESK + 5.05, -2);
  // mug and pencils
  k.tube(0.5, 0.45, 1, '#e8603c', 3, DESK + 0.5, 1.5);
  k.tube(0.42, 0.42, 0.04, '#4a2c1a', 3, DESK + 1, 1.5);
  k.add(new THREE.TorusGeometry(0.3, 0.09, 10, 20), '#e8603c', 3.52, DESK + 0.52, 1.5);
  k.tube(0.6, 0.6, 1.3, '#2f3340', -9.2, DESK + 0.65, -2.4);
  [['#f0b323', -0.2, 0.1], ['#3157ff', 0.2, -0.12], ['#e8603c', 0, 0.2]].forEach(([c, dx, r], i) => k.tube(0.09, 0.09, 1.9, c, -9.2 + dx, DESK + 1.5, -2.54 + i * 0.14, 0.05, 0, r));
  // window frame, sill, and a plant on it
  const { x, y, w, h } = WIN;
  k.box(w + 1, 0.5, 0.9, '#fffaf0', x, y + h / 2 + 0.25, WALL, 0.06);
  k.box(w + 2, 0.4, 1.9, '#fffaf0', x, y - h / 2 - 0.2, WALL + 0.5, 0.08);
  [-1, 1].forEach((d) => k.box(0.5, h + 0.2, 0.9, '#fffaf0', x + d * (w / 2 + 0.25), y, WALL, 0.06));
  k.tube(0.75, 0.55, 1.1, '#d0703f', x + 4.2, y - h / 2 + 0.55, WALL + 0.8);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    k.leaf(0.62, 0.42, 1.5, 0.16, i % 2 ? '#3f7d55' : '#569a6a', x + 4.2 + Math.cos(a) * 0.5, y - h / 2 + 1.75 + (i % 3) * 0.2, WALL + 0.8 + Math.sin(a) * 0.4, a, 0.55);
  }
  // bookcase
  const bx = HILL.x;
  const top = 17.6;
  [-1, 1].forEach((d) => k.box(0.45, top, 3.6, OAK, bx + d * 4.3, top / 2, WALL + 1.85, 0.06));
  [0.6, 5.2, 10.1, top - 0.2].forEach((sy) => k.box(8.6, 0.45, 3.6, OAK, bx, sy, WALL + 1.85, 0.06));
  k.box(8.6, top, 0.15, OAK_D, bx, top / 2, WALL + 0.1, 0.02);
  [['#3157ff', -2], ['#f0b323', 2]].forEach(([c, d]) => {
    k.box(3.4, 2.8, 2.8, c, bx + d, 2.25, WALL + 2, 0.2);
    k.box(1.1, 0.3, 0.1, '#fffaf0', bx + d, 2.7, WALL + 3.42, 0.04);
  });
  k.tube(0.9, 0.7, 1.5, '#e8603c', bx - 2.6, top + 0.8, WALL + 1.9);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    k.leaf(0.8, 0.34, 1.9, 0.14, i % 2 ? '#3f7d55' : '#569a6a', bx - 2.6 + Math.cos(a) * 0.9, top + 2.6 + (i % 4) * 0.25, WALL + 2 + Math.sin(a) * 0.7, a, 0.75);
  }
  // floor plant, right of the arcade machine
  k.tube(1.5, 1.1, 2.6, '#f4eee1', 23.4, 1.3, -1.4);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    k.leaf(1.3, 0.36, 2.3, 0.12, i % 2 ? '#2f6b49' : '#4c8f63', 23.4 + Math.cos(a) * 1.5, 5 + (i % 4) * 1.1, -1.4 + Math.sin(a) * 1.2, a, 0.65);
  }
};

/* Books with tool names on the spines. Returns the lettering, a see-through sheet in front of them. */
export const shelveBooks = (k) => {
  const COL = ['#3157ff', '#1f2430', '#2f6b9f', '#3f7d55', '#5a5f6b', '#33628f', '#2f7a4d', '#2b3350', '#4c8f3f', '#e8603c', '#2c8ea0', '#b3452e'];
  const total = 7.7;
  const PX = 110;
  const raw = SPINES.map((_, i) => 0.52 + ((i * 7) % 5) * 0.05);
  const fit = total / raw.reduce((a, b) => a + b, 0);
  const books = SPINES.map((s, i) => ({ s, w: raw[i] * fit, h: 3.3 + ((i * 5) % 4) * 0.2 }));
  let x = HILL.x - total / 2;
  books.forEach((b, i) => {
    k.box(b.w - 0.04, b.h, 2.4, COL[i], x + b.w / 2, 5.43 + b.h / 2, WALL + 1.9, 0.06);
    x += b.w;
  });
  const a = art(Math.round(total * PX), Math.round(4.2 * PX), (g, w, h) => {
    g.clearRect(0, 0, w, h);
    let px = 0;
    books.forEach((b) => {
      g.save();
      g.translate(px + (b.w * PX) / 2, h - (b.h * PX) / 2);
      g.rotate(-Math.PI / 2);
      centred(g, b.s, 0, 2, `700 42px ${DISPLAY}`, '#fffaf0', b.h * PX - 40);
      g.restore();
      px += b.w * PX;
    });
  });
  return { ...a, w: total, h: 4.2, x: HILL.x, y: 5.43 + 2.1, z: WALL + 3.12 };
};

/* Arcade cabinet: the same side outline twice, with a slightly smaller body between */
export const cabinet = (k) => {
  const slab = (i, depth, color, x) => {
    const s = new THREE.Shape();
    [[-2.4, 0], [2.2 - i, 0], [2.2 - i, 6.3], [3.2 - i, 7.1 - i * 0.2], [3.1 - i, 7.6 - i], [1.6 - i, 8.35 - i * 0.2], [0.7 - i, 13.2], [2 - i, 14.1], [2 - i, 16.9 - i], [-2.4, 16.9 - i]].forEach(([z, y], n) => (n ? s.lineTo(z, y) : s.moveTo(z, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
    g.rotateY(-Math.PI / 2);
    k.add(g, color, x + depth / 2, 0, 0);
  };
  slab(0, 0.4, '#f0b323', -3.2);
  slab(0, 0.4, '#f0b323', 3.2);
  slab(0.35, 6, '#2444d6', 0);
  k.tube(0.12, 0.12, 1, '#d9d4c8', -1.5, 8.1, 1.95, 0.3);
  k.ball(0.36, '#e8403c', -1.5, 8.65, 2.1);
  [['#f0b323', 0.6], ['#e8403c', 1.4], ['#f4efe3', 2.2]].forEach(([c, x], i) => k.tube(0.3, 0.3, 0.3, c, x, 7.68 + (i % 2) * 0.12, 2.05 - (i % 2) * 0.24, 0.46));
  k.box(1.5, 2, 0.1, '#14151d', 0, 3.4, 1.9, 0.04);
  k.box(0.9, 0.14, 0.12, '#f0b323', 0, 3.9, 1.95, 0.04);
};

/* The mountain */
export const PEAK = 3.5;
const FOOT = 2.5;
const PATH_STEPS = CLIMB.length + 0.6;
export const campAt = (i) => (i + 0.75) / PATH_STEPS;
export const campNear = (t) => Math.round(t * PATH_STEPS - 0.75);
// Along the path, 0 at the foot and 1 at the summit. It zigzags up the side you can see.
export const pathAt = (t, v = new THREE.Vector3()) => {
  const y = t * PEAK * 0.97;
  const a = Math.PI / 2 + Math.cos(t * Math.PI * 3) * 0.95 * (1 - t * 0.35);
  const r = (1 - y / PEAK) ** 0.82 * FOOT + 0.1;
  return v.set(Math.cos(a) * r, y, Math.sin(a) * r * 0.62);
};
export const mountain = (c) => {
  c.add(new THREE.CylinderGeometry(3.3, 3.5, 0.3, 48), '#8a5a33', 0, 0.12, 0.1);
  const g = new THREE.ConeGeometry(1, PEAK, 44, 18, true).toNonIndexed();
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const cc = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const y = v.y + PEAK / 2;
    const a = Math.atan2(v.z, v.x);
    const bump = 1 + Math.sin(a * 5 + y * 1.3) * 0.05 + Math.sin(a * 11 - y * 3) * 0.03;
    const r = Math.max(0, 1 - y / PEAK) ** 0.82 * FOOT * bump;
    pos.setXYZ(i, Math.cos(a) * r, y + 0.25, Math.sin(a) * r * 0.62);
  }
  for (let i = 0; i < pos.count; i += 3) {
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    cc.set(y > PEAK * 0.8 ? '#ffffff' : y > PEAK * 0.48 ? '#8e97ab' : y > PEAK * 0.24 ? '#6f9a73' : '#4c8f63').offsetHSL(0, 0, (((i / 3) * 13) % 7) * 0.008 - 0.024);
    for (let j = 0; j < 3; j++) col.set([cc.r, cc.g, cc.b], (i + j) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  c.add(g, null);
  for (let i = 0; i <= 110; i++) { const q = pathAt(i / 110); c.add(new THREE.SphereGeometry(0.06, 6, 5), '#f7ecd2', q.x * 1.04, q.y + 0.27, q.z * 1.06 + 0.04); }
  [[-2.5, 0.9], [2.4, 1.1], [-1.9, 1.5], [2.75, 0.4], [1.7, 1.7]].forEach(([x, z], i) => {
    c.tube(0.06, 0.06, 0.3, '#6d472b', x, 0.4, z);
    c.add(new THREE.ConeGeometry(0.26, 0.8 + (i % 2) * 0.25, 10), '#2f6b49', x, 0.9, z);
  });
};
export const hikerBody = (h) => {
  h.box(0.2, 0.28, 0.15, '#e8403c', 0, 0.3, 0, 0.06);
  h.box(0.17, 0.22, 0.12, '#f0b323', 0, 0.32, -0.12, 0.04);
  h.ball(0.1, '#d9a077', 0, 0.54, 0);
  h.tube(0.1, 0.105, 0.06, '#2b2e37', 0, 0.61, 0);
  [-0.055, 0.055].forEach((x) => h.box(0.075, 0.2, 0.085, '#2b3350', x, 0.1, 0, 0.03));
};

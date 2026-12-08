/* The buildings on the street, in cross-section. Units: x = 0 at the stairs, floor at y = 0, y down. */
import { clamp, hash } from '../journey/terrain';

export const ROOM = { left: 85, right: 880, height: 380 };

export const rect = (g, x, y, w, h, color, r = 0) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
export const circle = (g, x, y, r, color) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
export const stroke = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};
export const text = (g, str, x, y, size, color, { weight = 700, spacing = 0, align = 'left' } = {}) => {
  g.font = `${weight} ${size}px Inter, sans-serif`;
  g.letterSpacing = `${spacing}px`;
  g.textAlign = align;
  g.fillStyle = color;
  g.fillText(str, x, y);
  g.letterSpacing = '0px';
};
export const pool = (g, x, y, r, color, a) => {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, `rgba(${color},${a})`);
  l.addColorStop(1, `rgba(${color},0)`);
  g.globalCompositeOperation = 'screen';
  g.fillStyle = l;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = 'source-over';
};
const wall = (g, top, bottom, floor) => {
  const w = g.createLinearGradient(0, -ROOM.height, 0, 0);
  w.addColorStop(0, top);
  w.addColorStop(1, bottom);
  g.fillStyle = w;
  g.fillRect(ROOM.left, -ROOM.height, ROOM.right - ROOM.left, ROOM.height);
  rect(g, ROOM.left, -8, ROOM.right - ROOM.left, 8, floor);
};
// A student at a desk, from the side, facing right
const student = (g, x, shirt, hair, t) => {
  const nod = Math.sin(t * 1.3 + x) * 1.2;
  rect(g, x - 34, -44, 30, 5, '#39424f', 2);
  stroke(g, '#39424f', 4, [x - 19, -42], [x - 19, 0]);
  stroke(g, '#2a3040', 13, [x - 18, -52], [x + 10, -50], [x + 12, -6]);
  rect(g, x - 30, -102, 25, 54, shirt, 10);
  stroke(g, shirt, 9, [x - 18, -92], [x - 6, -72], [x + 18, -66]);
  circle(g, x - 14, -118 + nod, 14, '#d9a27c');
  g.fillStyle = hair;
  g.beginPath();
  g.arc(x - 16, -121 + nod, 14.5, Math.PI * 0.85, Math.PI * 1.95);
  g.fill();
  rect(g, x - 2, -62, 78, 6, '#b98a5a', 2);
  stroke(g, '#7d5a38', 4, [x + 70, -58], [x + 70, 0]);
  stroke(g, '#c8d0dc', 3, [x + 18, -64], [x + 44, -64], [x + 56, -94]);
  pool(g, x + 34, -86, 46, '120,180,255', 0.35);
};
const focus = (g, x, y, w, h, on) => {
  if (on < 0.02) return;
  g.globalAlpha = on;
  g.strokeStyle = '#ffd08c';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(x, y, w, h, 8);
  g.stroke();
  g.globalAlpha = 1;
};

export const poly = (g, color, pts) => {
  g.fillStyle = color;
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fill();
};

// The Zaitoon Ashraf IT Park sign. x, y: top left; s: height of the mark.
const parkSign = (g, x, y, s, ink = '#fff') => {
  const k = s / 98;
  const at = (pts) => pts.map(([a, b]) => [x + (a - 115) * k, y + (b - 224) * k]);
  poly(g, '#ee5340', at([[160, 252], [192, 224], [299, 224], [283, 288], [310, 288], [270, 322], [216, 322], [240, 256]]));
  poly(g, '#ee5340', at([[142, 258], [192, 258], [182, 288], [222, 288], [213, 322], [115, 322]]));
  const tx = x + 222 * k;
  ['ZAITOON', 'ASHRAF', 'IT PARK'].forEach((w, i) => text(g, w, tx, y + (27 + i * 34) * k, 34 * k, ink, { weight: 800, spacing: 2 * k }));
  text(g, 'by Saylani', tx + 168 * k, y + 95 * k, 24 * k, ink, { weight: 700 });
};
const palm = (g, x, y, s) => {
  for (let i = -4; i <= 4; i++) {
    g.strokeStyle = i % 2 ? '#3d7a4d' : '#2f6340';
    g.lineWidth = 4 * s;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + i * 5 * s, y - 60 * s, x + i * 14 * s, y - (62 - Math.abs(i) * 8) * s);
    g.stroke();
  }
};
const sofa = (g, x, dir) => {
  rect(g, dir > 0 ? x : x - 66, -46, 66, 38, '#ddd6ca', 5);
  rect(g, dir > 0 ? x : x - 18, -96, 18, 60, '#efe9de', 6);
  rect(g, dir > 0 ? x : x - 66, -50, 66, 14, '#f4efe6', 6);
};
const hexLight = (g, x, y, w, lit) => {
  const pts = [[x - w / 2, y], [x - w / 3.2, y - 9], [x + w / 3.2, y - 9], [x + w / 2, y], [x + w / 3.2, y + 9], [x - w / 3.2, y + 9]];
  stroke(g, '#55524e', 1.5, [x - w / 4, y - 9], [x - w / 4, -ROOM.height]);
  stroke(g, '#55524e', 1.5, [x + w / 4, y - 9], [x + w / 4, -ROOM.height]);
  if (!lit) {
    poly(g, '#b27a48', pts);
    poly(g, '#8e5c32', [pts[0], pts[3], pts[4], pts[5]]);
    return;
  }
  pool(g, x, y, w * 1.1, '255,244,215', 0.45);
  stroke(g, '#fff8e6', 5, ...pts, pts[0]);
};

// Someone on their feet. dir: which way they face
export const person = (g, x, shirt, t, { dir = 1, hair = '#1e1715', legs = '#2a3040', bag, kurta, lanyard, laptop } = {}) => {
  const b = Math.sin(t * 1.6 + x) * 1.2;
  g.save();
  g.translate(x, 0);
  g.scale(dir, 1);
  stroke(g, legs, 13, [-5, -74], [-7, -8]);
  stroke(g, legs, 13, [5, -74], [7, -8]);
  rect(g, -14, -9, 20, 8, '#14161c', 4);
  rect(g, 2, -9, 20, 8, '#14161c', 4);
  if (bag) rect(g, -28, -130 + b, 18, 46, bag, 8);
  rect(g, -16, -138 + b, 32, kurta ? 98 : 70, shirt, 12);
  if (lanyard) {
    stroke(g, '#2f55ff', 2, [4, -136 + b], [9, -104 + b]);
    rect(g, 4, -104 + b, 10, 13, '#fff', 2);
  }
  stroke(g, '#c98f6a', 8, [2, -98 + b], [26, -100 + b + Math.sin(t * 1.2 + x) * 3]);
  stroke(g, shirt, 10, [-4, -126 + b], [0, -100 + b], [14, -99 + b]);
  if (laptop) {
    stroke(g, '#c8d0dc', 3, [18, -105 + b], [38, -105 + b], [48, -126 + b]);
    pool(g, 30, -120, 36, '120,180,255', 0.35);
  }
  circle(g, 2, -154 + b, 14.5, '#d9a27c');
  g.fillStyle = hair;
  g.beginPath();
  g.arc(0, -157 + b, 15, Math.PI * 0.8, Math.PI * 1.95);
  g.fill();
  g.restore();
};
// A theatre seat from the side, with a student in it if there's a shirt
const seat = (g, x, t, shirt, olive) => {
  rect(g, x - 18, -8, 30, 8, '#17181b', 2);
  rect(g, x - 8, -40, 9, 34, '#17181b');
  poly(g, '#2c2d30', [[x - 34, -112], [x - 22, -114], [x - 10, -40], [x - 22, -40]]);
  poly(g, olive ? '#7c7d35' : '#d8ccb4', [[x - 27, -116], [x - 17, -112], [x - 5, -44], [x - 13, -42]]);
  rect(g, x - 14, -50, 38, 13, olive ? '#6f7030' : '#c9bda5', 5);
  if (shirt) {
    const b = Math.sin(t * 1.2 + x) * 1.2;
    stroke(g, '#2a3040', 12, [x - 4, -56], [x + 22, -54], [x + 24, -8]);
    rect(g, x - 18, -108, 26, 54, shirt, 10);
    stroke(g, shirt, 9, [x - 6, -96], [x + 2, -76], [x + 18, -70]);
    circle(g, x - 2, -124 + b, 14, '#d9a27c');
    g.fillStyle = x % 3 ? '#1e1715' : '#35231a';
    g.beginPath();
    g.arc(x - 4, -127 + b, 14.5, Math.PI * 0.8, Math.PI * 1.95);
    g.fill();
  }
  rect(g, x - 10, -72, 34, 6, '#4a1d18', 3);
  poly(g, olive ? '#6f7030' : '#c9bda5', [[x - 6, -66], [x + 20, -66], [x + 14, -40], [x - 4, -40]]);
};
const framedColumn = (g, x) => {
  rect(g, x, -ROOM.height, 38, ROOM.height - 8, '#f2efe9');
  [x - 4, x + 8, x + 38].forEach((c) => rect(g, c, -330, 4, 322, '#17181b'));
  [-330, -30].forEach((y) => rect(g, x - 4, y, 46, 4, '#17181b'));
};

// Zaitoon Ashraf, floor 2: co-working
const cowork = (g, t) => {
  wall(g, '#8d8a86', '#d6d0c5', '#5d5b5c');
  rect(g, ROOM.left, -ROOM.height, ROOM.right - ROOM.left, 34, '#4b4a4c');
  [-372, -358].forEach((y) => stroke(g, '#77757a', 4, [ROOM.left, y], [ROOM.right, y]));

  parkSign(g, 122, -298, 44, '#23262e');

  // window booth under the timber slats
  const dusk = g.createLinearGradient(0, -226, 0, 0);
  dusk.addColorStop(0, '#27406e');
  dusk.addColorStop(0.6, '#7d7fa8');
  dusk.addColorStop(1, '#f0b183');
  g.fillStyle = dusk;
  g.fillRect(112, -222, 250, 214);
  for (let i = 0; i < 11; i++) rect(g, 112 + i * 23, -70 - 60 * hash(i + 3), 22, 62 + 60 * hash(i + 3), '#3a3f63');
  for (let i = 0; i < 16; i++) rect(g, 118 + hash(i) * 236, -20 - hash(i + 40) * 70, 3, 4, '#ffd79a');
  [112, 195, 279, 360].forEach((x) => rect(g, x - 2, -222, 5, 214, '#23242a'));
  rect(g, 104, -238, 266, 12, '#8a5a30', 2);
  for (let i = 0; i < 17; i++) rect(g, 106 + i * 16, -230, 7, 18, i % 2 ? '#a9713e' : '#c08a54');
  [104, 362].forEach((x) => rect(g, x, -238, 9, 230, '#a9713e'));
  palm(g, 140, -92, 1);
  palm(g, 336, -92, 1);
  rect(g, 116, -96, 46, 88, '#a9713e', 2);
  rect(g, 312, -96, 46, 88, '#a9713e', 2);
  sofa(g, 130, 1);
  sofa(g, 346, -1);
  // someone working in the booth
  stroke(g, '#2a3040', 13, [160, -56], [192, -54], [194, -10]);
  rect(g, 148, -108, 26, 56, '#c8553d', 10);
  stroke(g, '#c8553d', 9, [164, -96], [180, -78], [206, -78]);
  circle(g, 164, -124 + Math.sin(t * 1.3), 14, '#d9a27c');
  g.fillStyle = '#1e1715';
  g.beginPath();
  g.arc(162, -127 + Math.sin(t * 1.3), 14.5, Math.PI * 0.85, Math.PI * 1.95);
  g.fill();
  rect(g, 198, -74, 82, 6, '#e8d6b8', 2);
  rect(g, 236, -70, 6, 66, '#222');
  rect(g, 218, -8, 42, 5, '#222', 2);
  stroke(g, '#c8d0dc', 3, [206, -76], [232, -76], [243, -104]);
  pool(g, 220, -96, 50, '120,180,255', 0.4);
  stroke(g, '#222', 2, [238, -226], [238, -190]);
  poly(g, '#2b2420', [[232, -190], [244, -190], [252, -168], [224, -168]]);
  pool(g, 238, -172, 60, '255,205,120', 0.6);

  // white column
  rect(g, 374, -ROOM.height + 34, 34, ROOM.height - 34, '#e9e5dd');
  rect(g, 399, -ROOM.height + 34, 9, ROOM.height - 34, '#c9c4ba');

  // glass project room: a team, and what they're building on the wall
  rect(g, 418, -250, 206, 242, '#35322f');
  rect(g, 440, -232, 162, 96, '#0c1426', 5);
  rect(g, 450, -222, 62, 46, '#f2f5fa', 3);
  rect(g, 450, -222, 62, 9, '#2f55ff', 3);
  [0, 1, 2].forEach((r) => rect(g, 456, -207 + r * 9, 20 + 24 * hash(r + Math.floor(t * 0.8)), 4, '#b9c4dc', 2));
  rect(g, 522, -222, 26, 48, '#f2f5fa', 5);
  rect(g, 526, -214, 18, 32, '#5db947', 2);
  const nodes = [[562, -218], [562, -198], [562, -178], [590, -208], [590, -188]];
  nodes.slice(0, 3).forEach((a) => nodes.slice(3).forEach((b) => stroke(g, '#5a6ea8', 1.2, a, b)));
  nodes.forEach(([x, y], n) => circle(g, x, y, 4.5, Math.sin(t * 3 + n * 1.4) > 0 ? '#b79bff' : '#5a4a90'));
  ['WEB', 'MOBILE', 'AI / ML'].forEach((w, n) => text(g, w, [481, 535, 577][n], -152, 8.5, '#ffd79a', { spacing: 0.4, align: 'center' }));
  pool(g, 520, -180, 110, '120,150,255', 0.25);
  student(g, 462, '#1f6fb5', '#2b1d14', t + 2);
  student(g, 546, '#4f9a45', '#1e1715', t + 4);
  g.fillStyle = 'rgba(190,215,235,0.1)';
  g.fillRect(418, -250, 206, 242);
  [418, 486, 555, 621].forEach((x) => rect(g, x - 2, -250, 4, 242, '#15161a'));
  [-250, -90, -12].forEach((y) => rect(g, 416, y, 208, 4, '#15161a'));

  rect(g, 634, -ROOM.height + 34, 34, ROOM.height - 34, '#e9e5dd');
  rect(g, 659, -ROOM.height + 34, 9, ROOM.height - 34, '#c9c4ba');

  // yellow and navy wall, hex seating below
  rect(g, 684, -270, 76, 262, '#e0a21e');
  rect(g, 760, -270, 110, 262, '#18234f');
  text(g, 'WORK', 862, -226, 34, 'rgba(255,255,255,0.5)', { weight: 800, align: 'right' });
  text(g, 'COLLABORATION', 862, -210, 11, 'rgba(255,255,255,0.6)', { spacing: 1, align: 'right' });
  poly(g, '#efe9de', [[690, -8], [690, -46], [704, -56], [766, -56], [780, -46], [780, -8]]);
  poly(g, '#d2cabb', [[716, -8], [716, -42], [754, -42], [754, -8]]);
  rect(g, 792, -36, 34, 28, '#5d6b3a', 8);
  rect(g, 834, -36, 34, 28, '#2f6d7a', 8);

  person(g, 396, '#e9ecf2', t, { lanyard: true, dir: -1 });
  person(g, 650, '#2d4f8f', t + 2, { lanyard: true, laptop: true });
  person(g, 716, '#f1ede4', t + 3, { kurta: true, dir: -1, legs: '#f1ede4' });

  [[180, -340, 90, 1], [440, -330, 110, 0], [530, -318, 100, 1], [300, -336, 80, 0], [720, -326, 100, 0], [810, -316, 96, 1]].forEach(([x, y, w, l]) => hexLight(g, x, y, w, l));
};

// The front of the building, seen before he goes in: cream wall, blue glass, the sign. Origin at street level.
export const facade = (g) => {
  const L = -110;
  const R = ROOM.right + 24;
  const glass = g.createLinearGradient(L, -1300, R, -430);
  glass.addColorStop(0, '#16345a');
  glass.addColorStop(0.5, '#3f73a3');
  glass.addColorStop(1, '#1d4168');
  g.fillStyle = glass;
  g.fillRect(L, -1300, R - L, 880);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = `rgba(190,220,250,${0.03 + 0.09 * hash(i + 60)})`;
    g.fillRect(L + (i % 8) * 127, -1300 + Math.floor(i / 8) * 293, 127, 293);
  }
  for (let x = L; x <= R; x += 63.5) rect(g, x, -1300, 2, 880, 'rgba(10,20,35,0.5)');
  for (let x = L; x <= R; x += 127) rect(g, x - 5, -1340, 10, 920, '#12161f');
  [-1300, -1007, -714].forEach((y) => rect(g, L, y, R - L, 4, 'rgba(10,20,35,0.6)'));

  const plaster = g.createLinearGradient(0, -420, 0, 0);
  plaster.addColorStop(0, '#8d867d');
  plaster.addColorStop(1, '#c4bcb0');
  g.fillStyle = plaster;
  g.fillRect(L, -420, R - L, 420);
  rect(g, L - 14, -432, R - L + 28, 48, '#d6cfc4', 2);
  rect(g, L - 14, -388, R - L + 28, 5, 'rgba(0,0,0,0.3)');
  rect(g, 300, -384, 34, 384, '#cfc7bb');
  // spotlights on the wall
  [-60, 110, 230, 440, 600, 760].forEach((x) => {
    rect(g, x - 5, -384, 10, 16, '#16181d', 2);
    const c = g.createLinearGradient(0, -368, 0, -60);
    c.addColorStop(0, 'rgba(255,225,165,0.5)');
    c.addColorStop(1, 'rgba(255,225,165,0)');
    g.globalCompositeOperation = 'screen';
    poly(g, c, [[x - 6, -368], [x + 6, -368], [x + 72, -60], [x - 72, -60]]);
    g.globalCompositeOperation = 'source-over';
  });
  // the door, windows and planting
  rect(g, -62, -236, 124, 236, '#3a1c14');
  rect(g, -54, -228, 108, 228, '#5c2d1f');
  for (let i = 0; i < 13; i++) rect(g, -52 + i * 8.2, -226, 3, 226, '#472016');
  rect(g, -66, -284, 132, 34, '#2b2e36', 2);
  text(g, 'IT PARK', 0, -261, 18, '#f0ece4', { spacing: 3, align: 'center' });
  [[390, 170], [600, 100], [740, 120]].forEach(([x, w]) => {
    rect(g, x - 6, -206, w + 12, 150, '#1b1d23');
    rect(g, x, -200, w, 138, '#e7b878');
    rect(g, x + w / 2 - 2, -200, 4, 138, '#1b1d23');
  });
  [150, 235, 350].forEach((x) => {
    [[-18, -22, 22], [16, -24, 22], [0, -44, 24]].forEach(([dx, dy, r]) => circle(g, x + dx, dy, r, '#2f5a38'));
    rect(g, x - 16, -12, 32, 12, '#7a7168');
  });
  palm(g, 566, 0, 1.5);

  g.save();
  g.shadowColor = 'rgba(0,0,0,0.55)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 6;
  parkSign(g, -70, -640, 76);
  g.restore();
};

// Zaitoon Ashraf, floor 1: the classes. focus: 0 the hall, 1 the lounge, 2 the certificate
const classes = (g, t, on) => {
  wall(g, '#d8cbb8', '#f1e8da', '#b9b2a8');
  rect(g, ROOM.left, -ROOM.height, ROOM.right - ROOM.left, 30, '#efe6d8');
  // the hall: plaster band, line-drawn skyline, strip lights
  for (let i = 0; i < 9; i++) {
    const x = 92 + i * 49;
    g.strokeStyle = '#bfae96';
    g.lineWidth = 2;
    g.strokeRect(x, -346, 45, 22);
    stroke(g, '#bfae96', 1.5, [x, -346], [x + 45, -324]);
    stroke(g, '#bfae96', 1.5, [x + 45, -346], [x, -324]);
  }
  [[110, -180], [160, -220], [214, -190], [266, -240], [316, -200]].forEach(([x, y], i) => {
    stroke(g, '#b5a58e', 2, [x, -100], [x, y], [x + 18, y - (i % 2 ? 46 : 18)], [x + 36, y], [x + 36, -100]);
    g.beginPath();
    g.arc(x + 18, y + 40, 11, Math.PI, 0);
    g.stroke();
  });
  [[110, 90], [240, 90], [370, 90]].forEach(([x, w]) => {
    rect(g, x, -366, w, 6, '#fffdf2', 3);
    pool(g, x + w / 2, -356, 130, '255,236,190', 0.3);
  });
  // projector and what's on it
  rect(g, 366, -306, 148, 106, '#4f5a48', 2);
  rect(g, 374, -298, 132, 90, '#fbfcff', 2);
  rect(g, 374, -298, 132, 15, '#0a56a4');
  rect(g, 374, -283, 132, 3, '#5db947');
  text(g, 'const course = "Web & App";', 382, -262, 8.5, '#1c2340', { weight: 600 });
  [0, 1, 2, 3].forEach((r) => rect(g, 382 + (r % 2) * 10, -250 + r * 10, 30 + 60 * hash(r + Math.floor(t * 0.5)), 4, r % 2 ? '#9fb4d8' : '#6f8fd0', 2));
  pool(g, 440, -250, 130, '220,232,255', 0.35);
  // rows behind, then the front row
  g.save();
  g.translate(24, -20);
  g.globalAlpha = 0.85;
  [112, 166, 220, 274, 328].forEach((x, i) => seat(g, x, t, i % 2 ? '#7a8699' : ['#86475c', '#436b7d', '#57714c'][i / 2], i % 2 === 0));
  g.restore();
  [116, 172, 228, 284, 340].forEach((x, i) => seat(g, x, t + 1, ['#38608f', '#a8483b', null, '#3f7a55', '#4b4a67'][i], i % 2));
  person(g, 478, '#27406e', t, { dir: -1, lanyard: true });
  focus(g, 92, -316, 430, 310, on[0]);
  framedColumn(g, 530);

  // the lounge: turf, tree, neon, the team's table
  g.save();
  g.shadowColor = '#2fc4ee';
  g.shadowBlur = 16;
  text(g, 'GAME OVER', 600, -286, 27, '#58d5f7', { weight: 800, spacing: 2 });
  g.restore();
  ['..####..', '.######.', '##o##o##', '##o##o##', '########', '########', '#.##.##.'].forEach((row, r) => [...row].forEach((c, k) => {
    if (c !== '.') rect(g, 650 + k * 9, -262 + r * 9, 9.5, 9.5, c === 'o' ? '#23262e' : '#f2b22c');
  }));
  rect(g, 576, -16, 164, 10, '#3f8f35', 5);
  rect(g, 600, -150, 9, 136, '#6b4a30');
  for (let i = 0; i < 16; i++) circle(g, 604 + (hash(i) - 0.5) * 70, -182 + (hash(i + 20) - 0.5) * 70, 19, ['#2c5f35', '#366f3e', '#244f2c'][i % 3]);
  rect(g, 580, -50, 54, 38, '#f2b22c', 6);
  student(g, 650, '#c8553d', '#1e1715', t + 2);
  person(g, 716, '#1f2228', t + 4, { dir: -1, laptop: true });
  rect(g, 588, -24, 34, 18, '#e08a3c', 9);
  focus(g, 572, -318, 170, 312, on[1]);

  // the yellow arch, with the certificate
  g.strokeStyle = '#f2b22c';
  g.lineWidth = 20;
  g.beginPath();
  g.arc(812, -150, 62, Math.PI * 0.9, Math.PI * 2.1);
  g.stroke();
  [770, 800, 826, 852].forEach((x, i) => {
    stroke(g, '#4b463f', 1.5, [x, -340], [x, -270 + (i % 2) * 16]);
    g.beginPath();
    g.arc(x, -260 + (i % 2) * 16, 9, 0, 7);
    g.stroke();
  });
  rect(g, 758, -50, 112, 8, '#f2b22c', 3);
  rect(g, 768, -44, 8, 38, '#d8951c');
  rect(g, 852, -44, 8, 38, '#d8951c');
  g.save();
  g.translate(44, 0);
  rect(g, 712, -190, 112, 80, '#3a2a1c', 3);
  rect(g, 717, -185, 102, 70, '#f8f8f6');
  poly(g, '#0a56a4', [[717, -185], [741, -185], [717, -152]]);
  poly(g, '#5db947', [[746, -185], [755, -185], [729, -150], [722, -150]]);
  poly(g, '#0a56a4', [[819, -115], [795, -115], [819, -148]]);
  poly(g, '#5db947', [[790, -115], [781, -115], [807, -150], [814, -150]]);
  text(g, 'CERTIFICATE', 769, -158, 10, '#111', { weight: 800, align: 'center' });
  rect(g, 742, -153, 54, 8, '#0a56a4');
  [0, 1, 2].forEach((r) => rect(g, 745 + r * 4, -138 + r * 6, 48 - r * 8, 2, '#9aa'));
  pool(g, 768, -150, 110, '255,225,160', 0.3);
  g.restore();
  focus(g, 748, -198, 128, 96, on[2]);
};

// Zaitoon Ashraf, ground: the way in
const entrance = (g, t) => {
  wall(g, '#b9ad9c', '#e6dccd', '#8d857b');
  [170, 350, 530, 710].forEach((x) => {
    rect(g, x, -370, 70, 6, '#fffdf2', 3);
    pool(g, x + 35, -350, 150, '255,232,185', 0.35);
  });
  // reception, under the sign
  rect(g, 250, -316, 290, 250, '#8a5a30', 4);
  for (let i = 0; i < 24; i++) rect(g, 254 + i * 12, -312, 5, 242, '#a9713e');
  parkSign(g, 286, -282, 60);
  person(g, 350, '#e9ecf2', t, { lanyard: true });
  person(g, 440, '#2d4f8f', t + 2, { dir: -1, lanyard: true });
  rect(g, 280, -78, 230, 70, '#f1ece3', 6);
  rect(g, 272, -86, 246, 10, '#5c3a22', 4);
  text(g, 'RECEPTION', 395, -36, 17, '#5c3a22', { spacing: 4, align: 'center' });
  // waiting
  palm(g, 600, -50, 1.3);
  rect(g, 582, -52, 36, 44, '#efe9de', 6);
  rect(g, 646, -44, 120, 36, '#27406e', 5);
  rect(g, 640, -96, 130, 58, '#38548a', 8);
  rect(g, 640, -52, 130, 14, '#4a69a4', 6);
  stroke(g, '#2a3040', 13, [700, -56], [728, -54], [730, -10]);
  rect(g, 688, -108, 26, 56, '#3f7a55', 10);
  stroke(g, '#3f7a55', 9, [702, -96], [712, -78], [730, -74]);
  circle(g, 704, -124 + Math.sin(t * 1.3), 14, '#d9a27c');
  g.fillStyle = '#1e1715';
  g.beginPath();
  g.arc(702, -127 + Math.sin(t * 1.3), 14.5, Math.PI * 0.85, Math.PI * 1.95);
  g.fill();
  person(g, 140, '#a8483b', t + 1, { bag: '#23262e' });
  person(g, 186, '#f1ede4', t + 3, { kurta: true, dir: -1, legs: '#f1ede4' });
  person(g, 830, '#38608f', t + 5, { bag: '#5c2d1f' });
};

// One storey of stairs, in the well at x = 0
export const stairs = (g, storey, { wall: back, riser, tread, rail }) => {
  rect(g, -ROOM.left, -storey, ROOM.left * 2, storey, back);
  [1, -1].forEach((dir, k) => {
    const y0 = (-k * storey) / 2;
    const step = storey / 2 / 8;
    for (let i = 0; i < 8; i++) {
      const x = dir * (-68 + i * 17);
      const y = y0 - i * step;
      poly(g, riser, [[x, y], [x, y - step], [x + dir * 17, y - step], [x + dir * 17, y]]);
      rect(g, Math.min(x, x + dir * 17), y - step, 17, 5, tread);
      stroke(g, rail, 2.5, [x + dir * 8, y - step], [x + dir * 8, y - step - 58]);
    }
    stroke(g, rail, 5, [dir * -62, y0 - step - 54], [dir * 62, y0 - step * 8 - 58]);
  });
};

// The IDM Pakistan logo: two blue bars and a green dot. x, y: top left; s: height.
const idmMark = (g, x, y, s) => {
  const k = s / 100;
  const at = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
  poly(g, '#2f6fe0', at([[28, 0], [62, 0], [32, 100], [0, 100]]));
  poly(g, '#4a8cf5', at([[68, 0], [104, 0], [104, 40], [70, 100], [38, 100]]));
  circle(g, x + 76 * k, y + 74 * k, 26 * k, '#6cc425');
};
const bush = (g, x, y, s) => [[-18, -14, 20], [16, -16, 20], [0, -34, 22]].forEach(([dx, dy, r], i) => circle(g, x + dx * s, y + dy * s, r * s, ['#2f6a38', '#3a7a42', '#458a49'][i]));
const pebbles = (g, x, y, w, h) => {
  rect(g, x, y, w, h, '#8a7f6c');
  for (let i = 0; i < (w * h) / 260; i++) rect(g, x + hash(i + x) * (w - 6), y + hash(i + 70) * (h - 10), 4, 11, ['#b5aa94', '#6f6556', '#d0c6b0'][i % 3], 2);
};

// The garden at the side of IDM Pakistan
export const garden = (g, t) => {
  pebbles(g, -390, -150, 290, 150);
  rect(g, -396, -162, 296, 14, '#c9cdd2');
  // frangipani
  stroke(g, '#6e5a41', 9, [-300, 0], [-306, -90], [-340, -150]);
  stroke(g, '#6e5a41', 7, [-306, -90], [-262, -160]);
  [[-340, -156], [-306, -186], [-262, -166]].forEach(([x, y], k) => {
    const sway = Math.sin(t * 0.9 + k) * 3;
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 6.28;
      stroke(g, i % 2 ? '#3f8f3f' : '#5cad4d', 11, [x, y], [x + Math.cos(a) * 36 + sway, y + Math.sin(a) * 26]);
    }
    [-12, 6, 16].forEach((d) => circle(g, x + d, y - 10 + d * 0.4, 4.5, '#fff6dc'));
  });
  // the little bent tree
  stroke(g, '#4d3a28', 8, [-170, 0], [-180, -36], [-162, -80]);
  for (let i = 0; i < 12; i++) circle(g, -162 + (hash(i + 3) - 0.5) * 76, -118 + (hash(i + 33) - 0.5) * 62, 19, ['#4f9a45', '#5fad50', '#3f8438'][i % 3]);
  bush(g, -240, 0, 0.9);
  bush(g, -372, 0, 0.8);
  rect(g, -396, -7, 296, 9, '#4f9a3c', 3);
  // wall lamp
  rect(g, -226, -128, 12, 20, '#ffe3a6', 4);
  pool(g, -220, -116, 110, '255,215,140', 0.45);
};

// The front of IDM Pakistan: white walls, dark fins, the sign. Origin at street level.
export const villa = (g) => {
  const L = -110;
  const R = ROOM.right + 24;
  // upper floor: wall, recess, fins
  rect(g, L + 20, -790, R - L - 40, 400, '#d9dde2');
  rect(g, 40, -780, 660, 236, '#1c2028');
  rect(g, 60, -740, 120, 170, '#f1c98a');
  rect(g, 330, -740, 150, 170, 'rgba(241,201,138,0.5)');
  for (let x = 40; x <= 700; x += 22) rect(g, x, -784, 9, 240, '#0c0e13');
  [-60, 750].forEach((x) => {
    rect(g, x - 6, -726, 86, 132, '#20242c');
    rect(g, x, -720, 74, 120, '#3c4a60');
    rect(g, x + 35, -720, 4, 120, '#20242c');
  });
  rect(g, 846, -700, 40, 44, '#b9bec6', 3);
  // roof and the jutting band
  rect(g, L - 30, -880, R - L + 60, 100, '#f1f3f5', 2);
  rect(g, L - 30, -790, R - L + 60, 12, '#aeb4bd');
  rect(g, L - 16, -560, R - L + 32, 130, '#e9ecef', 2);
  rect(g, L, -430, R - L, 34, '#858c97');
  // street wall, stone at its foot
  const w = g.createLinearGradient(0, -396, 0, 0);
  w.addColorStop(0, '#b9bcc0');
  w.addColorStop(1, '#d3d4d3');
  g.fillStyle = w;
  g.fillRect(L, -396, R - L, 396);
  pebbles(g, L, -64, R - L, 64);
  // bamboo
  rect(g, 610, -416, R - 610, 122, '#7d3a24');
  for (let x = 612; x < R - 6; x += 9) rect(g, x, -418 - 4 * hash(x), 7, 124, ['#a9502f', '#934427', '#b96138'][Math.floor(hash(x + 9) * 3)], 2);
  // sign
  rect(g, 70, -412, 530, 122, '#161d2f', 3);
  rect(g, 594, -412, 10, 122, '#dfe3e8');
  idmMark(g, 100, -390, 78);
  text(g, 'IDM', 196, -356, 40, '#fff', { weight: 800 });
  text(g, 'PAKISTAN', 196, -320, 40, '#fff', { weight: 800 });
  text(g, '#BANODIGITALMARKETER', 400, -318, 14, '#7fb0ff', { spacing: 0.5 });
  pool(g, 330, -350, 300, '160,190,255', 0.2);
  // door, garage, planting
  rect(g, -62, -236, 124, 236, '#0e1014');
  rect(g, -54, -228, 108, 228, '#1b1f27');
  circle(g, 40, -110, 5, '#c9a24e');
  rect(g, 560, -190, 220, 190, '#0e1014');
  for (let y = -180; y < 0; y += 22) rect(g, 566, y, 208, 3, '#20242c');
  bush(g, 170, 0, 1.6);
  bush(g, 260, 0, 1.3);
  bush(g, 440, 0, 1.5);
  bush(g, 850, 0, 1.7);
};

// IDM Pakistan, basement: the seminar room
const seminar = (g, t) => {
  rect(g, ROOM.left, -ROOM.height, 800, ROOM.height, '#1a1b1e');
  // triangle wall
  g.save();
  g.beginPath();
  g.rect(ROOM.left, -300, 800, 220);
  g.clip();
  rect(g, ROOM.left, -300, 800, 220, '#efe8d8');
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 15; c++) {
      const x = 85 + c * 55;
      const y = -300 + r * 55;
      const k = Math.floor(hash(r * 31 + c * 7) * 4);
      if (k < 3) poly(g, ['#26272b', '#c4ab78', '#26272b'][k], k % 2 ? [[x, y], [x + 55, y], [x, y + 55]] : [[x + 55, y], [x + 55, y + 55], [x, y + 55]]);
    }
  }
  g.restore();
  rect(g, ROOM.left, -80, 800, 80, '#3a3936');
  rect(g, ROOM.left, -8, 800, 8, '#a59a86');
  [130, 380, 630].forEach((x) => {
    rect(g, x, -356, 150, 7, '#fbfdff', 3);
    pool(g, x + 75, -340, 180, '235,240,255', 0.3);
  });
  // what's being presented
  rect(g, 560, -270, 190, 118, '#101218', 4);
  rect(g, 566, -264, 178, 106, '#eef3fb', 2);
  rect(g, 574, -256, 104, 58, '#2b3550', 2);
  poly(g, '#fff', [[618, -240], [618, -214], [640, -227]]);
  [0, 1, 2, 3].forEach((r) => rect(g, 690, -256 + r * 22, 44, 15, ['#c8553d', '#5d8fd8', '#5db947', '#e0a21e'][r], 2));
  rect(g, 574, -188, 90, 6, '#9fb0cc', 3);
  pool(g, 655, -210, 150, '190,215,255', 0.35);
  // speaker
  person(g, 770, '#4a2f26', t, { dir: -1, legs: '#16181d' });
  poly(g, '#121316', [[722, -8], [722, -92], [716, -104], [762, -104], [756, -92], [756, -8]]);
  stroke(g, '#c8d0dc', 3, [728, -107], [748, -107], [757, -126]);
  // planted wall
  rect(g, 838, -330, 42, 322, '#2c6a2c');
  for (let i = 0; i < 40; i++) circle(g, 842 + hash(i) * 36, -326 + hash(i + 50) * 316, 8, ['#3f8f3a', '#347a32', '#52a548'][i % 3]);
  // the audience
  [130, 194, 258, 322, 386, 450, 514].forEach((x, i) => {
    const b = Math.sin(t * 1.1 + i * 2);
    const shirt = ['#8fb2d6', '#e8e6e0', '#7f9fc8', '#2c3f8f', '#c9c2b4', '#a8483b', '#5f6f86'][i];
    stroke(g, '#9aa0a8', 4, [x - 24, 0], [x - 12, -48], [x + 14, -48], [x + 22, 0]);
    poly(g, '#17181b', [[x - 30, -104], [x - 22, -104], [x - 8, -50], [x + 20, -50], [x + 20, -44], [x - 14, -44]]);
    stroke(g, '#2a3040', 12, [x - 6, -56], [x + 20, -54], [x + 22, -8]);
    rect(g, x - 18, -108, 26, 54, shirt, 10);
    stroke(g, shirt, 9, [x - 6, -96], [x + 2, -76], [x + 16, -66]);
    circle(g, x - 2, -124 + b, 14, '#d09a74');
    g.fillStyle = i === 4 ? '#2f55c8' : '#1e1715';
    g.beginPath();
    g.arc(x - 4, -127 + b, 14.5, Math.PI * 0.8, Math.PI * 1.95);
    g.fill();
  });
};

// IDM Pakistan, ground: reception
const reception = (g, t) => {
  wall(g, '#c3cbcf', '#e6eaec', '#23262b');
  rect(g, ROOM.left, -ROOM.height, 430, 372, '#10956f');
  // high windows over the green wall
  rect(g, ROOM.left, -372, 350, 58, '#dfe4e4');
  [0, 1, 2].forEach((i) => rect(g, 92 + i * 114, -366, 108, 46, '#27343c'));
  idmMark(g, 130, -286, 88);
  text(g, 'IDM', 238, -246, 40, '#121417', { weight: 800, spacing: 1 });
  text(g, 'PAKISTAN', 238, -206, 40, '#121417', { weight: 800, spacing: 1 });
  palm(g, 486, -60, 1.3);
  rect(g, 470, -62, 32, 54, '#e8ecee', 5);
  // the big window
  rect(g, 540, -350, 180, 230, '#2d2620');
  [0, 1, 2].forEach((c) => [0, 1].forEach((r) => rect(g, 546 + c * 58, r ? -248 : -344, 52, r ? 122 : 88, r ? '#c3d3dc' : '#dbe6ec')));
  // who's there
  person(g, 250, '#23262e', t, { lanyard: true });
  rect(g, 160, -96, 290, 88, '#b5b8ba', 3);
  rect(g, 154, -102, 302, 8, '#cfd2d3', 2);
  text(g, 'IDMPAKISTAN', 305, -54, 27, '#15171a', { weight: 800, align: 'center' });
  text(g, '#BANODIGITALMARKETER', 305, -32, 13, '#2f7de0', { align: 'center' });
  stroke(g, '#15171a', 5, [470, -8], [470, -122], [130, -122]);
  person(g, 520, '#a8483b', t + 2, { dir: -1, bag: '#23262e' });
  // sofa and round table
  rect(g, 690, -98, 176, 60, '#c9c1b4', 10);
  rect(g, 684, -56, 186, 46, '#bab1a3', 8);
  rect(g, 700, -92, 56, 34, '#ddd6ca', 10);
  stroke(g, '#2a3040', 13, [810, -62], [780, -60], [778, -10]);
  rect(g, 798, -116, 26, 58, '#5f6f86', 10);
  stroke(g, '#5f6f86', 9, [808, -104], [798, -84], [780, -78]);
  circle(g, 808, -130 + Math.sin(t * 1.2), 14, '#d9a27c');
  g.fillStyle = '#1e1715';
  g.beginPath();
  g.arc(810, -133 + Math.sin(t * 1.2), 14.5, Math.PI * 1.05, Math.PI * 2.2);
  g.fill();
  rect(g, 620, -52, 110, 7, '#d9b27a', 3);
  [632, 718].forEach((x) => stroke(g, '#17181b', 4, [x, -46], [x, -8]));
  pool(g, 300, -240, 260, '190,255,225', 0.2);
};

// Someone at a long desk, facing right
const worker = (g, x, shirt, t, scarf) => {
  student(g, x, shirt, '#1e1715', t);
  if (!scarf) return;
  const y = -118 + Math.sin(t * 1.3 + x) * 1.2;
  circle(g, x - 18, y - 1, 15, scarf);
  rect(g, x - 32, y, 24, 30, scarf, 8);
  circle(g, x - 11, y + 1, 9.5, '#d9a27c');
};

const parcel = (g, x, y, s, back) => {
  rect(g, x - s / 2, y - s * 0.8, s, s * 0.8, '#b98350', 2);
  rect(g, x - s * 0.08, y - s * 0.8, s * 0.16, s * 0.8, '#e3bd86');
  rect(g, x + s * 0.14, y - s * 0.6, s * 0.26, s * 0.2, back ? '#ff6a5a' : '#f7f2e6', 1);
};

// IDM Pakistan, floor 1: where Graymat is built. focus: 0 job pipeline, 1 ads and returns, 2 website and MCP
const graymat = (g, t, on) => {
  wall(g, '#a9a8a6', '#e4e2dd', '#1b1c20');
  poly(g, '#efede8', [[85, -300], [420, -380], [640, -380], [300, 0], [85, 0]]);
  poly(g, '#d39a1f', [[700, -380], [880, -380], [880, 0], [440, 0]]);
  poly(g, '#1d1e22', [[85, -140], [240, 0], [85, 0]]);
  rect(g, ROOM.left, -ROOM.height, 800, 26, '#141518');
  rect(g, ROOM.left, -8, 800, 8, '#17181b');

  text(g, 'GRAYMAT', 112, -288, 40, '#14296e', { weight: 800, spacing: -1 });

  // background jobs, one lane per client
  rect(g, 112, -270, 196, 122, '#0b1020', 6);
  for (let r = 0; r < 4; r++) {
    const y = -248 + r * 27;
    stroke(g, '#2b3768', 3, [132, y], [288, y]);
    for (let c = 0; c < 4; c++) circle(g, 134 + c * 51, y, 6, (t * 0.7 + r * 0.6) % 4 > c ? '#5dffa0' : '#33406f');
    circle(g, 134 + (((t * 0.7 + r * 0.6) % 4) / 4) * 154, y, 4, '#fff');
  }
  focus(g, 104, -278, 212, 138, on[0]);

  // ads climbing, returns going under the scanner
  rect(g, 340, -316, 236, 168, '#0b1020', 6);
  text(g, 'ADS', 354, -298, 11, '#9fb0e6', { spacing: 2 });
  [['#7fa4ff', 3], ['#ff7ab8', 9]].forEach(([c, s], k) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push([356 + i * 17, -242 - i * (3 - k) - 8 * hash(i + s) - Math.sin(t * 1.4 + i * 0.7 + k) * 2]);
    stroke(g, c, 2.5, ...pts);
  });
  text(g, 'RETURNS', 354, -214, 11, '#9fb0e6', { spacing: 2 });
  rect(g, 352, -166, 212, 5, '#33406f', 2);
  for (let i = 0; i < 4; i++) {
    const u = (t * 26 + i * 48) % 192;
    g.globalAlpha = clamp(Math.min(u / 16, (192 - u) / 16));
    parcel(g, 362 + u, -166, 28, hash(i * 3 + Math.floor((t * 26 + i * 48) / 192) * 17) > 0.6);
    g.globalAlpha = 1;
  }
  pool(g, 458, -186, 34, '90,255,160', 0.35 + 0.2 * Math.sin(t * 4));
  focus(g, 332, -324, 252, 184, on[1]);

  // the website, and a merchant connecting through an assistant
  rect(g, 608, -300, 250, 152, '#f3f5fb', 6);
  rect(g, 608, -300, 250, 18, '#d8deee', 6);
  [618, 629, 640].forEach((x, i) => circle(g, x, -291, 3.2, ['#ff6a5a', '#ffc14d', '#56c97a'][i]));
  text(g, 'graymat.ai', 656, -287, 10, '#59617f', { weight: 600 });
  rect(g, 622, -266, 84, 9, '#1c2340', 2);
  rect(g, 622, -250, 70, 5, '#c0c8dc', 2);
  rect(g, 622, -240, 78, 5, '#c0c8dc', 2);
  rect(g, 622, -222, 52, 18, '#2f55ff', 9);
  const step = (t * 0.6) % 4;
  if (step > 0.4) {
    rect(g, 728, -236, 120, 22, '#2f55ff', 11);
    text(g, 'Connect my store', 788, -221, 11, '#fff', { weight: 600, align: 'center' });
  }
  if (step > 1.4) {
    rect(g, 716, -202, 104, 22, '#e2e7f3', 11);
    text(g, step > 2.2 ? 'Connected ✓' : '• • •', 768, -187, 11, '#1c2340', { weight: 600, align: 'center' });
  }
  focus(g, 600, -308, 266, 168, on[2]);

  // pendant lights
  [[200, 120], [470, 120], [740, 120]].forEach(([x, w]) => {
    [x + 20, x + w - 20].forEach((c) => stroke(g, '#17181b', 2, [c, -356], [c, -344]));
    rect(g, x, -346, w, 9, '#17181b', 2);
    rect(g, x + 4, -338, w - 8, 3, '#fff3cf');
    pool(g, x + w / 2, -320, 170, '255,230,170', 0.22);
  });
  // the desks
  [[150, '#c8a24a', '#17181b'], [262, '#3d6f96'], [470, '#5b4a7a'], [582, '#2e6d58', '#d8c23a'], [766, '#8a3f3a']].forEach(([x, shirt, scarf], i) => worker(g, x, shirt, t + i, scarf));
  [[144, 206], [464, 206], [760, 92]].forEach(([x, w]) => {
    rect(g, x, -62, w, 7, '#d9a95c', 2);
    rect(g, x + w - 8, -92, 8, 30, '#a08f82', 2);
  });
  person(g, 400, '#23262e', t + 3, { laptop: true });
  rect(g, 694, -44, 36, 36, '#d9dce2', 2);
  palm(g, 712, -44, 0.9);
};

// Not built yet
const next = (g, t) => {
  wall(g, '#141722', '#232735', '#0d0f16');
  for (let x = 130; x < ROOM.right; x += 74) stroke(g, '#313747', 7, [x, 0], [x, -ROOM.height]);
  stroke(g, '#313747', 7, [ROOM.left, -190], [ROOM.right, -190]);
  // scaffold and ladder
  [420, 640].forEach((x) => stroke(g, '#8d7a4a', 6, [x, 0], [x, -230]));
  rect(g, 404, -134, 252, 9, '#a5804d', 2);
  stroke(g, '#8d7a4a', 4, [420, -10], [640, -126]);
  stroke(g, '#b98a5a', 5, [700, 0], [740, -200]);
  stroke(g, '#b98a5a', 5, [730, 0], [770, -200]);
  for (let i = 1; i < 9; i++) stroke(g, '#b98a5a', 4, [700 + i * 4.4, -i * 22], [730 + i * 4.4, -i * 22]);
  // bricks
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) rect(g, 490 + c * 30 + r * 15, -134 - 15 - r * 15, 28, 13, '#8f4a38', 2);
  // swinging bulb
  const a = Math.sin(t * 1.3) * 0.14;
  const bx = 300 + Math.sin(a) * 120;
  const by = -ROOM.height + Math.cos(a) * 120;
  stroke(g, '#555', 2, [300, -ROOM.height], [bx, by]);
  circle(g, bx, by + 6, 8, '#fff0c4');
  pool(g, bx, by + 6, 250, '255,205,125', 0.5);
  // tape
  g.save();
  g.translate(170, -86);
  g.rotate(-0.04);
  rect(g, 0, 0, 220, 22, '#f5c542', 1);
  g.beginPath();
  g.rect(0, 0, 220, 22);
  g.clip();
  for (let i = -1; i < 14; i++) stroke(g, '#1b1b1b', 7, [i * 22, 26], [i * 22 + 18, -4]);
  g.restore();
  stroke(g, '#777', 5, [172, 0], [172, -90]);
  stroke(g, '#777', 5, [388, 0], [388, -98]);
};

export const ZAITOON = [entrance, classes, cowork];
export const IDM = [seminar, reception, graymat];
export const SITE = [next];

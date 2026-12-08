/* The floors of the building, in cross-section. Units: x = 0 at the lift, floor at y = 0, y down. */
import { clamp, hash } from '../journey/terrain';

export const ROOM = { left: 85, right: 880, height: 380 };

const rect = (g, x, y, w, h, color, r = 0) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const circle = (g, x, y, r, color) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const stroke = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};
const text = (g, str, x, y, size, color, { weight = 700, spacing = 0, align = 'left' } = {}) => {
  g.font = `${weight} ${size}px Inter, sans-serif`;
  g.letterSpacing = `${spacing}px`;
  g.textAlign = align;
  g.fillStyle = color;
  g.fillText(str, x, y);
  g.letterSpacing = '0px';
};
const pool = (g, x, y, r, color, a) => {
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
const lamps = (g, xs, color) => {
  xs.forEach((x) => {
    const c = g.createLinearGradient(0, -ROOM.height, 0, 0);
    c.addColorStop(0, `rgba(${color},0.3)`);
    c.addColorStop(1, `rgba(${color},0)`);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - 24, -364);
    g.lineTo(x + 24, -364);
    g.lineTo(x + 130, 0);
    g.lineTo(x - 130, 0);
    g.fill();
    g.globalCompositeOperation = 'source-over';
    rect(g, x - 30, -372, 60, 8, '#fff6df', 3);
  });
};
// The company name, as lit letters on the back wall
const sign = (g, str, color, glow) => {
  g.save();
  g.shadowColor = glow;
  g.shadowBlur = 26;
  text(g, str, 122, -284, 84, color, { weight: 800, spacing: -2 });
  g.restore();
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

const lobby = (g) => {
  wall(g, '#232b45', '#3a4566', '#171c2c');
  lamps(g, [230, 480, 730], '255,220,170');
  rect(g, 300, -74, 210, 74, '#5b4636', 6);
  rect(g, 292, -82, 226, 10, '#7d6450', 4);
  text(g, 'RECEPTION', 405, -32, 18, '#ffdca8', { spacing: 4, align: 'center' });
  [610, 800].forEach((x) => {
    rect(g, x - 18, -40, 36, 40, '#8a5a3c', 4);
    for (let i = -3; i <= 3; i++) stroke(g, '#3f7a55', 6, [x, -38], [x + i * 8, -80 - 6 * (3 - Math.abs(i))], [x + i * 15, -92]);
  });
  rect(g, 150, -190, 106, 60, '#141a2c', 4);
  text(g, '2  GRAYMAT', 160, -166, 11, '#ffdca8', { spacing: 1 });
  text(g, '1  SAYLANI', 160, -145, 11, '#ffdca8', { spacing: 1 });
};

const poly = (g, color, pts) => {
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

// 1: Saylani, at Zaitoon Ashraf IT Park. focus: 0 the booths, 1 the project room, 2 the certificate
const saylani = (g, t, on) => {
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
  focus(g, 104, -206, 264, 204, on[0]);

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
  focus(g, 412, -256, 216, 252, on[1]);

  rect(g, 634, -ROOM.height + 34, 34, ROOM.height - 34, '#e9e5dd');
  rect(g, 659, -ROOM.height + 34, 9, ROOM.height - 34, '#c9c4ba');

  // yellow and navy wall with the certificate, hex seating below
  rect(g, 684, -270, 76, 262, '#e0a21e');
  rect(g, 760, -270, 110, 262, '#18234f');
  text(g, 'WORK', 862, -226, 34, 'rgba(255,255,255,0.2)', { weight: 800, align: 'right' });
  text(g, 'COLLABORATION', 862, -210, 11, 'rgba(255,255,255,0.28)', { spacing: 1, align: 'right' });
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
  poly(g, '#efe9de', [[690, -8], [690, -46], [704, -56], [766, -56], [780, -46], [780, -8]]);
  poly(g, '#d2cabb', [[716, -8], [716, -42], [754, -42], [754, -8]]);
  rect(g, 792, -36, 34, 28, '#5d6b3a', 8);
  rect(g, 834, -36, 34, 28, '#2f6d7a', 8);
  focus(g, 704, -198, 128, 96, on[2]);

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

const parcel = (g, x, y, s, back) => {
  rect(g, x - s / 2, y - s * 0.8, s, s * 0.8, '#b98350', 2);
  rect(g, x - s * 0.08, y - s * 0.8, s * 0.16, s * 0.8, '#e3bd86');
  rect(g, x + s * 0.14, y - s * 0.6, s * 0.26, s * 0.2, back ? '#ff6a5a' : '#f7f2e6', 1);
};

// 2: the operations floor. focus: 0 job pipeline, 1 ads, returns and couriers, 2 website and MCP
const graymat = (g, t, on) => {
  wall(g, '#1c2340', '#3b4470', '#12162a');
  lamps(g, [200, 450, 700], '190,210,255');
  sign(g, 'GRAYMAT', '#ffffff', '#7fa4ff');

  // background jobs, one lane per client
  rect(g, 118, -250, 196, 126, '#0b1020', 6);
  for (let r = 0; r < 4; r++) {
    const y = -228 + r * 28;
    stroke(g, '#2b3768', 3, [138, y], [294, y]);
    for (let c = 0; c < 4; c++) circle(g, 140 + c * 51, y, 6, (t * 0.7 + r * 0.6) % 4 > c ? '#5dffa0' : '#33406f');
    circle(g, 140 + (((t * 0.7 + r * 0.6) % 4) / 4) * 154, y, 4, '#fff');
  }
  focus(g, 112, -256, 208, 138, on[0]);

  // ads: two lines climbing
  rect(g, 336, -250, 170, 92, '#0b1020', 6);
  [['#7fa4ff', 3], ['#ff7ab8', 9]].forEach(([c, s], k) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push([350 + i * 11.8, -176 - i * (3.4 - k * 1.1) - 10 * hash(i + s) - Math.sin(t * 1.4 + i * 0.7 + k) * 2]);
    stroke(g, c, 2.5, ...pts);
  });
  text(g, 'ADS', 348, -232, 10, '#9fb0e6', { spacing: 2 });

  // conveyor: parcels pass under the scanner, returns flash red
  rect(g, 120, -60, 480, 12, '#2a2f45', 6);
  for (let i = 0; i < 20; i++) {
    const bx = 130 + i * 24.2;
    circle(g, bx, -54, 5, '#59617f');
    stroke(g, '#2a2f45', 1.5, [bx, -54], [bx + Math.cos(t * 5) * 4, -54 + Math.sin(t * 5) * 4]);
  }
  [150, 360, 570].forEach((x) => stroke(g, '#232840', 7, [x, -50], [x, 0]));
  let flash = null;
  for (let i = 0; i < 6; i++) {
    const n = Math.floor((t * 46 + i * 84) / 504);
    const u = (t * 46 + i * 84) % 504;
    const x = 112 + u;
    const back = hash(i * 3 + n * 17) > 0.6;
    g.globalAlpha = clamp(Math.min(u / 24, (504 - u) / 24));
    parcel(g, x, -60, 34 + 12 * hash(i + n * 5), back);
    g.globalAlpha = 1;
    if (Math.abs(x - 440) < 24) flash = back ? '255,90,80' : '90,255,160';
  }
  rect(g, 414, -146, 52, 12, '#e8ecf6', 4);
  stroke(g, '#e8ecf6', 6, [416, -140], [416, -62]);
  stroke(g, '#e8ecf6', 6, [464, -140], [464, -62]);
  if (flash) pool(g, 440, -96, 80, flash, 0.75);
  rect(g, 426, -143, 28, 5, flash ? `rgb(${flash})` : '#55608a', 2);

  // courier bike, loaded
  circle(g, 648, -22, 21, '#14182a');
  circle(g, 648, -22, 10, '#6c7596');
  circle(g, 746, -22, 21, '#14182a');
  circle(g, 746, -22, 10, '#6c7596');
  stroke(g, '#d8463b', 11, [652, -42], [690, -38], [716, -44], [728, -72]);
  stroke(g, '#1b2038', 9, [664, -56], [702, -56]);
  stroke(g, '#8a93b4', 5, [746, -22], [728, -76], [716, -84]);
  circle(g, 734, -66, 7, '#fff3c9');
  pool(g, 742, -66, 60, '255,235,170', 0.35);
  rect(g, 622, -104, 48, 46, '#2f55ff', 4);
  text(g, 'COD', 646, -76, 15, '#fff', { align: 'center' });
  focus(g, 328, -258, 450, 264, on[1]);

  // the website, and a merchant connecting through an assistant
  rect(g, 526, -250, 330, 110, '#f3f5fb', 6);
  rect(g, 526, -250, 330, 18, '#d8deee', 6);
  [536, 547, 558].forEach((x, i) => circle(g, x, -241, 3.2, ['#ff6a5a', '#ffc14d', '#56c97a'][i]));
  text(g, 'graymat.ai', 575, -237, 10, '#59617f', { weight: 600 });
  rect(g, 542, -218, 84, 9, '#1c2340', 2);
  rect(g, 542, -203, 112, 5, '#c0c8dc', 2);
  rect(g, 542, -193, 96, 5, '#c0c8dc', 2);
  rect(g, 542, -176, 52, 18, '#2f55ff', 9);
  const step = (t * 0.6) % 4;
  if (step > 0.4) {
    rect(g, 722, -222, 120, 22, '#2f55ff', 11);
    text(g, 'Connect my store', 782, -207, 11, '#fff', { weight: 600, align: 'center' });
  }
  if (step > 1.4) {
    rect(g, 686, -190, 104, 22, '#e2e7f3', 11);
    text(g, step > 2.2 ? 'Connected ✓' : '• • •', 738, -175, 11, '#1c2340', { weight: 600, align: 'center' });
  }
  focus(g, 520, -256, 342, 122, on[2]);
};

// 3: not built yet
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

export const ROOMS = [lobby, saylani, graymat, next];

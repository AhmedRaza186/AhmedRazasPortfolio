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

// 1: the classroom. focus: 0 the class, 1 LinkUp, 2 Coding Night
const saylani = (g, t, on) => {
  wall(g, '#17463f', '#2f7a66', '#123029');
  lamps(g, [200, 450, 700], '255,240,205');
  sign(g, 'SAYLANI', '#eafff5', '#6dffc4');

  student(g, 170, '#c8553d', '#1e1715', t);
  student(g, 290, '#3d6fc8', '#2b1d14', t + 2);
  focus(g, 124, -140, 246, 144, on[0]);

  // projector screen with LinkUp on it
  rect(g, 410, -248, 190, 138, '#0f1a24', 6);
  rect(g, 416, -242, 178, 126, '#f2f5fa', 3);
  rect(g, 416, -242, 178, 22, '#2f55ff', 3);
  text(g, 'LinkUp', 426, -226, 13, '#fff');
  const roll = (t * 9) % 52;
  g.save();
  g.beginPath();
  g.rect(416, -218, 178, 100);
  g.clip();
  for (let i = 0; i < 4; i++) {
    const y = -214 + i * 52 - roll;
    rect(g, 424, y, 162, 45, '#fff', 5);
    circle(g, 437, y + 13, 7, ['#e8703c', '#3d9a6f', '#7a5cff'][(i + Math.floor(t * 9 / 52)) % 3]);
    rect(g, 449, y + 8, 50, 4, '#c3cad6', 2);
    rect(g, 449, y + 15, 32, 3, '#dde2ea', 2);
    rect(g, 432, y + 27, 112, 4, '#d3d9e3', 2);
    text(g, '♥', 560, y + 34, 13, '#ff4f7a');
  }
  g.restore();
  focus(g, 404, -254, 202, 150, on[1]);

  // Coding Night corner: banner, bulbs, a table of laptops
  g.strokeStyle = '#122';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(620, -262);
  g.quadraticCurveTo(740, -216, 860, -262);
  g.stroke();
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    const bx = 620 + 240 * k;
    const by = -262 + 92 * k * (1 - k);
    const a = 0.55 + 0.45 * Math.sin(t * 3 + i * 2);
    circle(g, bx, by + 5, 4, '#ffe3a3');
    pool(g, bx, by + 5, 22, '255,205,120', 0.5 * a);
  }
  rect(g, 652, -214, 180, 44, '#101820', 4);
  g.save();
  g.shadowColor = '#ffb84d';
  g.shadowBlur = 12;
  text(g, 'CODING NIGHT', 742, -186, 20, '#ffcf7d', { spacing: 1.5, align: 'center' });
  g.restore();
  rect(g, 640, -64, 204, 7, '#b98a5a', 2);
  stroke(g, '#7d5a38', 5, [656, -58], [656, 0]);
  stroke(g, '#7d5a38', 5, [828, -58], [828, 0]);
  [668, 730, 792].forEach((x, i) => {
    rect(g, x - 20, -94, 42, 28, '#151a24', 3);
    rect(g, x - 17, -91, 36, 22, '#12306e', 1);
    for (let l = 0; l < 3; l++) rect(g, x - 14, -88 + l * 6, 8 + 18 * hash(i * 7 + l + Math.floor(t * 1.5)), 2.5, ['#7fd0ff', '#ffd08c', '#8ff0b8'][l]);
    pool(g, x, -80, 40, '110,170,255', 0.3);
  });
  focus(g, 630, -224, 226, 228, on[2]);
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

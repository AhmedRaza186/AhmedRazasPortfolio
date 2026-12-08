import { clamp, hash, lerp, smooth } from '../journey/terrain';
import { createSprite } from '../journey/sprite';
import { circle, person, poly, pool, rect, stroke, text } from '../experience/rooms';

/* A museum after dark, seen side on. Units: floor at y = 0, y down, ceiling at -WALL. */
const WALL = 575;
const REACH = 110; // he stops this far short of a frame's centre, so it hangs in front of him

// Where each piece hangs, in walking order. Matches the order of data/achievements.
const HANGS = [
  { x: 620, w: 300 },
  { x: 1010, w: 300 },
  { x: 1400, w: 300 },
  { x: 2010, w: 300 },
  { x: 2900, w: 300 },
  { x: 3600, w: 370 },
  { x: 4130, w: 370 },
].map((h) => ({ ...h, y: -345 }));
const LAST = { x: 4760, y: -345, w: 330, h: 234 };

const ROOMS = [
  { from: -1400, to: 320, top: '#15171f', bottom: '#2c2f3b' },
  { from: 320, to: 1700, top: '#0c2430', bottom: '#1d4a59', name: 'ROOM 1', of: 'CISCO NETWORKING ACADEMY' },
  { from: 1700, to: 3170, top: '#0a0b16', bottom: '#191b30', name: 'ROOM 2', of: 'CODING NIGHTS', night: true },
  { from: 3170, to: 4430, top: '#2b0f17', bottom: '#5c2230', name: 'ROOM 3', of: 'SAYLANI' },
  { from: 4430, to: 7000, top: '#15171f', bottom: '#2c2f3b' },
];

// He pauses at every stop: the entrance, each frame, the empty frame
const START = -440;
const STOPS = [-120, ...HANGS.map((h) => h.x - REACH), LAST.x - REACH];
const KEYS = (() => {
  const keys = [[0, START]];
  let d = 0;
  let from = START;
  STOPS.forEach((x) => {
    d += Math.abs(x - from);
    keys.push([d, x]);
    d += 260;
    keys.push([d, x]);
    from = x;
  });
  return keys.map(([a, x]) => [a / d, x]);
})();
const xAt = (p) => {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const [a, from] = KEYS[i];
  const [b, to] = KEYS[i + 1];
  return lerp(from, to, clamp((p - a) / (b - a)));
};

// 0 the entrance, 1 to n the pieces, n + 1 the empty frame
const stopFor = (x) => Math.max(0, STOPS.findLastIndex((s) => x >= s - 190));
export const stopAt = (p) => stopFor(xAt(p));

const flat = () => 0;
const serif = (g, str, x, y, size, color, spacing = 0) => {
  g.font = `400 ${size}px Georgia, serif`;
  g.letterSpacing = `${spacing}px`;
  g.textAlign = 'center';
  g.fillStyle = color;
  g.fillText(str, x, y);
  g.letterSpacing = '0px';
};

// A gilt frame. Its picture, mat and shadow; x, y: centre
const frame = (g, { x, y, w, h }, picture) => {
  const l = x - w / 2;
  const t = y - h / 2;
  rect(g, l - 20, t - 10, w + 52, h + 52, 'rgba(0,0,0,0.35)', 4);
  const gilt = g.createLinearGradient(l - 26, t - 26, l + w + 26, t + h + 26);
  ['#f6dc8f', '#a8752a', '#e9c46a', '#8a5a1c', '#f0d07c'].forEach((c, i) => gilt.addColorStop(i / 4, c));
  g.fillStyle = gilt;
  g.fillRect(l - 26, t - 26, w + 52, h + 52);
  g.strokeStyle = 'rgba(60,34,8,0.55)';
  g.lineWidth = 2;
  g.strokeRect(l - 19, t - 19, w + 38, h + 38);
  g.strokeStyle = 'rgba(255,240,190,0.6)';
  g.strokeRect(l - 15, t - 15, w + 30, h + 30);
  rect(g, l - 10, t - 10, w + 20, h + 20, '#3a2510');
  rect(g, l - 7, t - 7, w + 14, h + 14, '#f4efe2');
  if (picture) g.drawImage(picture, l, t, w, h);
};

// The window of the coding-night room. u: how far the night has gone, 0–1
const nightWindow = (g, u, t) => {
  const x = 2270;
  const y = -470;
  const w = 330;
  const h = 250;
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], u))).join(',')})`;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, mix([7, 10, 32], [92, 132, 200]));
  sky.addColorStop(1, mix([24, 26, 66], [255, 190, 120]));
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) {
    g.globalAlpha = (1 - u) * (0.4 + 0.4 * Math.sin(t * 1.5 + i * 3));
    g.fillRect(x + hash(i) * w, y + hash(i + 30) * h * 0.6, 1.6, 1.6);
  }
  g.globalAlpha = 1;
  circle(g, x + lerp(60, -60, u), y + lerp(60, 120, u), 20, `rgba(240,240,225,${1 - u})`);
  const sun = y + h - lerp(-60, 92, smooth(0.45, 1, u));
  pool(g, x + 230, sun, 130, '255,200,110', 0.8 * u);
  circle(g, x + 230, sun, 24, '#ffe3a0');
  for (let i = 0; i < 13; i++) {
    const bh = 50 + 80 * hash(i + 8);
    rect(g, x + i * 27 - 6, y + h - bh, 26, bh, mix([12, 14, 34], [80, 62, 84]));
    for (let k = 0; k < 6; k++) if (hash(i * 9 + k) > 0.5) rect(g, x + i * 27 + (k % 2) * 9, y + h - bh + 10 + Math.floor(k / 2) * 14, 4, 6, `rgba(255,215,150,${0.8 * (1 - u)})`);
  }
  g.restore();
  [[x - 10, y - 10, w + 20, 10], [x - 10, y + h, w + 20, 14], [x - 10, y, 10, h], [x + w, y, 10, h], [x + w / 2 - 3, y, 6, h], [x, y + h / 2 - 3, w, 6]].forEach(([a, b, c, d]) => rect(g, a, b, c, d, '#2b2f48'));
};

// Hours pass as he crosses the room
const clock = (g, x, y, u) => {
  circle(g, x, y, 54, '#1c1f36');
  circle(g, x, y, 47, '#f2efe6');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    stroke(g, '#222', i % 3 ? 2 : 4, [x + Math.cos(a) * 38, y + Math.sin(a) * 38], [x + Math.cos(a) * 43, y + Math.sin(a) * 43]);
  }
  const hand = (turn, len, wide, color) => stroke(g, color, wide, [x, y], [x + Math.sin(turn * Math.PI * 2) * len, y - Math.cos(turn * Math.PI * 2) * len]);
  hand(0.5 + u, 24, 5, '#15171f');
  hand(u * 12, 36, 3, '#15171f');
  circle(g, x, y, 4, '#c8553d');
};

// Someone coding through the night, facing right
const coder = (g, x, shirt, t) => {
  const b = Math.sin(t * 1.3 + x) * 1.2;
  stroke(g, '#39426a', 5, [x - 30, -46], [x - 4, -46]);
  stroke(g, '#39426a', 4, [x - 17, -44], [x - 17, 0]);
  stroke(g, '#20263a', 13, [x - 16, -54], [x + 12, -52], [x + 14, -6]);
  rect(g, x - 28, -106, 26, 56, shirt, 10);
  stroke(g, shirt, 9, [x - 14, -94], [x - 4, -74], [x + 18, -70]);
  circle(g, x - 12, -122 + b, 14, '#d09a74');
  g.fillStyle = '#1a1414';
  g.beginPath();
  g.arc(x - 14, -125 + b, 14.5, Math.PI * 0.8, Math.PI * 1.95);
  g.fill();
  rect(g, x - 2, -66, 96, 6, '#4b4f6e', 2);
  stroke(g, '#4b4f6e', 4, [x + 86, -62], [x + 86, 0]);
  stroke(g, '#aeb8d0', 3, [x + 18, -68], [x + 44, -68], [x + 56, -98]);
  pool(g, x + 30, -92, 70, '110,170,255', 0.5);
};

export const createMuseum = (canvas, pictures, calm) => {
  const g = canvas.getContext('2d');
  const sprite = createSprite();
  let W = 0;
  let H = 0;
  let dpr = 1;
  let mobile = false;
  let target = 0;
  let p = 0;
  let x = START;
  let face = 1;
  let stand = 1;
  let look = 0;
  let raf = 0;
  let prev = 0;
  let burst = null; // when he reached the empty frame
  let cam = { ax: 0, ay: 0, z: 1 };

  // Shrink each picture once, rather than on every frame
  const art = HANGS.map(() => null);
  pictures.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      const small = document.createElement('canvas');
      small.width = 900;
      small.height = Math.round((900 * img.naturalHeight) / img.naturalWidth);
      const s = small.getContext('2d');
      s.imageSmoothingQuality = 'high';
      s.drawImage(img, 0, 0, small.width, small.height);
      art[i] = small;
    };
    img.src = src;
  });
  const size = (i) => ({ ...HANGS[i], h: art[i] ? (HANGS[i].w * art[i].height) / art[i].width : HANGS[i].w * 0.7 });

  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = W < 1024;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  // Bright in front of him, dim behind, barely there ahead
  const light = (cx) => Math.max(1 - smooth(120, 330, Math.abs(x + REACH - cx)), x > cx ? 0.4 : 0.1);

  const spotlight = (cx, w, on) => {
    rect(g, cx - 14, -WALL, 28, 10, '#0b0c12', 2);
    poly(g, '#0b0c12', [[cx - 9, -WALL + 10], [cx + 9, -WALL + 10], [cx + 13, -WALL + 34], [cx - 13, -WALL + 34]]);
    const beam = g.createLinearGradient(0, -WALL + 30, 0, -150);
    beam.addColorStop(0, `rgba(255,232,180,${0.42 * on})`);
    beam.addColorStop(1, 'rgba(255,232,180,0)');
    g.globalCompositeOperation = 'screen';
    poly(g, beam, [[cx - 12, -WALL + 34], [cx + 12, -WALL + 34], [cx + w * 0.75, -150], [cx - w * 0.75, -150]]);
    g.globalCompositeOperation = 'source-over';
    pool(g, cx, -345, w * 0.95, '255,220,150', 0.32 * on);
  };

  const plaque = (cx, y, on) => {
    rect(g, cx - 34, y, 68, 16, `rgba(214,170,88,${0.25 + 0.7 * on})`, 2);
    [0, 1].forEach((r) => rect(g, cx - 22 + r * 6, y + 5 + r * 4, 44 - r * 12, 1.6, 'rgba(60,34,8,0.8)'));
  };

  const render = (time) => {
    const t = calm ? 0 : time;
    const ay = H * (mobile ? 0.92 : 0.86);
    const z = (ay - (mobile ? Math.min(330, H * 0.4) : 92)) / WALL;
    const ax = W * (mobile ? 0.5 : 0.66);
    const pan = x + REACH;
    cam = { ax: ax - pan * z, ay, z };
    const seen = (a, b) => cam.ax + b * z > -60 && cam.ax + a * z < W + 60;
    const view = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const world = () => g.setTransform(dpr * z, 0, 0, dpr * z, dpr * cam.ax, dpr * ay);

    view();
    g.fillStyle = '#05060b';
    g.fillRect(0, 0, W, H);
    world();

    const u = smooth(1850, 2800, x);
    ROOMS.forEach((r) => {
      if (!seen(r.from, r.to)) return;
      const wall = g.createLinearGradient(0, -WALL, 0, 0);
      wall.addColorStop(0, r.top);
      wall.addColorStop(1, r.bottom);
      g.fillStyle = wall;
      g.fillRect(r.from, -WALL, r.to - r.from, WALL);
      // panelling, cornice, skirting
      g.strokeStyle = 'rgba(255,255,255,0.07)';
      g.lineWidth = 2;
      for (let a = r.from + 40; a < r.to - 100; a += 150) if (seen(a, a + 120)) g.strokeRect(a, -112, 118, 84);
      rect(g, r.from, -132, r.to - r.from, 5, 'rgba(255,255,255,0.08)');
      rect(g, r.from, -14, r.to - r.from, 14, 'rgba(0,0,0,0.4)');
      if (r.name) {
        text(g, r.name, r.from + 60, -512, 13, '#e9c46a', { spacing: 4 });
        text(g, r.of, r.from + 60, -490, 13, 'rgba(255,255,255,0.55)', { spacing: 3, weight: 500 });
      }
      if (r.night) {
        g.fillStyle = `rgba(255,170,100,${0.2 * u})`;
        g.fillRect(r.from, -WALL, r.to - r.from, WALL);
      }
    });

    // entrance
    if (seen(-900, 320)) {
      pool(g, -10, -370, 380, '255,220,160', 0.3);
      serif(g, 'THE', -10, -440, 18, '#e9c46a', 8);
      serif(g, 'AHMED RAZA', -10, -386, 52, '#f6e7c1', 6);
      serif(g, 'COLLECTION', -10, -338, 34, '#f6e7c1', 12);
      rect(g, -70, -312, 120, 2, '#e9c46a');
      person(g, 250, '#1b2138', t, { dir: -1, lanyard: true, legs: '#12141c' });
    }

    // the coding-night room
    if (seen(1700, 3170)) {
      nightWindow(g, u, t);
      clock(g, 2655, -410, u);
      const flicker = calm || Math.sin(t * 17) + Math.sin(t * 5.3) > -1.7 ? 1 : 0.5;
      g.save();
      g.globalAlpha = flicker * lerp(1, 0.55, u);
      g.shadowColor = '#ff4fa3';
      g.shadowBlur = 22;
      text(g, 'CODING NIGHT', 2435, -506, 34, '#ff9ccb', { weight: 800, spacing: 5, align: 'center' });
      g.restore();
      pool(g, 2435, -510, 240, '255,80,160', 0.28 * flicker * (1 - u * 0.6));
      pool(g, 2435, -330, 330, '255,180,100', 0.35 * u);
      [[2270, '#3d6f96'], [2400, '#8a3f5a'], [2530, '#3f7a55']].forEach(([cx, c], i) => coder(g, cx, c, t + i));
    }

    // the collection
    HANGS.forEach((h, i) => {
      if (!seen(h.x - 320, h.x + 320)) return;
      const on = light(h.x);
      const f = size(i);
      frame(g, f, art[i]);
      rect(g, h.x - f.w / 2 - 27, f.y - f.h / 2 - 27, f.w + 54, f.h + 54, `rgba(5,6,12,${0.78 * (1 - on)})`);
      plaque(h.x, f.y + f.h / 2 + 34, on);
      spotlight(h.x, f.w, on);
    });

    // the frame with nothing in it yet
    if (seen(LAST.x - 320, LAST.x + 320)) {
      const on = light(LAST.x);
      frame(g, LAST);
      rect(g, LAST.x - LAST.w / 2, LAST.y - LAST.h / 2, LAST.w, LAST.h, '#17120d');
      serif(g, 'RESERVED', LAST.x, LAST.y + 12, 36, '#e9c46a', 8);
      rect(g, LAST.x - LAST.w / 2 - 27, LAST.y - LAST.h / 2 - 27, LAST.w + 54, LAST.h + 54, `rgba(5,6,12,${0.78 * (1 - on)})`);
      plaque(LAST.x, LAST.y + LAST.h / 2 + 34, on);
      spotlight(LAST.x, LAST.w, on);
    }

    // other visitors
    [[1190, '#a8483b', { bag: '#23262e' }], [3400, '#f1ede4', { kurta: true, legs: '#f1ede4' }], [3870, '#2d4f8f', { dir: -1 }], [4350, '#4f6b52', { dir: -1, bag: '#5c2d1f' }]].forEach(([cx, shirt, look]) => {
      if (seen(cx - 60, cx + 60)) person(g, cx, shirt, t, look);
    });

    // doorways between rooms
    ROOMS.slice(1).forEach(({ from }) => {
      if (!seen(from - 60, from + 60)) return;
      rect(g, from - 34, -WALL, 68, WALL - 290, '#0a0b11');
      rect(g, from - 42, -298, 84, 14, '#c79a45', 2);
      rect(g, from - 42, -284, 84, 3, '#6b4a18');
    });

    // floor, with the spotlights lying on it
    const left = -cam.ax / z - 50;
    const wide = W / z + 100;
    const deep = (H - ay) / z + 20;
    const boards = g.createLinearGradient(0, 0, 0, deep);
    boards.addColorStop(0, '#3a2a1e');
    boards.addColorStop(1, '#120c09');
    g.fillStyle = boards;
    g.fillRect(left, 0, wide, deep);
    rect(g, left, 0, wide, 3, 'rgba(255,220,160,0.18)');
    for (let a = Math.floor(left / 90) * 90; a < left + wide; a += 90) stroke(g, 'rgba(0,0,0,0.25)', 2, [a, 0], [a + (a - pan) * 0.12, deep]);
    [...HANGS, LAST].forEach((h) => {
      if (seen(h.x - 320, h.x + 320)) pool(g, h.x, 10, h.w * 0.7, '255,215,150', 0.3 * light(h.x));
    });
    pool(g, 2435, 10, 300, '255,180,110', 0.3 * u);

    sprite(g, { dpr, z, sx: cam.ax + x * z, sy: ay, x, face, t, look, stand, ground: flat, shade: 0.25 });

    // ropes, nearer than he is
    world();
    const rope = (a, b) => {
      [a, b].forEach((c) => {
        rect(g, c - 3, -62, 6, 72, '#c79a45', 2);
        circle(g, c, -64, 6, '#e9c46a');
        rect(g, c - 14, 8, 28, 6, '#8a6424', 3);
      });
      g.strokeStyle = '#8f1f2d';
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(a, -54);
      g.quadraticCurveTo((a + b) / 2, -14, b, -54);
      g.stroke();
    };
    [[-330, -190], [3720, 3850], [4880, 5020]].forEach(([a, b]) => seen(a, b) && rope(a, b));

    // confetti, when he gets to the last one
    if (burst !== null && !calm) {
      const age = time - burst;
      if (age < 6) {
        for (let i = 0; i < 90; i++) {
          const a = age - hash(i) * 0.5;
          if (a < 0) continue;
          const cx = LAST.x + (hash(i + 7) - 0.5) * 900 + Math.sin(a * 2 + i) * 20;
          const cy = -WALL - 20 + a * (110 + 90 * hash(i + 19));
          if (cy > 0) continue;
          g.save();
          g.translate(cx, cy);
          g.rotate(a * 4 + i);
          rect(g, -5, -3 * Math.abs(Math.cos(a * 5 + i)), 10, 6 * Math.abs(Math.cos(a * 5 + i)), ['#ffd700', '#ffa500', '#f8e8a2', '#ff9ccb'][i % 4]);
          g.restore();
        }
      }
    }

    // shade behind the text, then a soft vignette
    view();
    const scrim = mobile ? g.createLinearGradient(0, 0, 0, ay - WALL * z + 40) : g.createLinearGradient(0, 0, W * 0.46, 0);
    scrim.addColorStop(0, 'rgba(5,6,12,0.96)');
    scrim.addColorStop(0.7, 'rgba(5,6,12,0.9)');
    scrim.addColorStop(1, 'rgba(5,6,12,0)');
    g.fillStyle = scrim;
    g.fillRect(0, 0, W, H);
    const vig = g.createRadialGradient(ax, H / 2, Math.min(W, H) * 0.45, ax, H / 2, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
  };

  const tick = (ms) => {
    raf = requestAnimationFrame(tick);
    const dt = clamp((ms - prev) / 1000, 0.001, 0.05);
    prev = ms;
    p = calm ? target : lerp(p, target, 1 - Math.exp(-dt * 9));
    const v = xAt(p) - x;
    x += v;
    const speed = Math.abs(v) / dt;
    const ease = (k) => 1 - Math.exp(-dt * k);
    stand = lerp(stand, speed > 14 ? 0 : 1, ease(12));
    look = lerp(look, speed > 14 || x < 300 ? 0 : 0.8, ease(5));
    face = lerp(face, speed > 14 ? Math.sign(v) : 1, ease(14));
    if (x > LAST.x - REACH - 20) burst ??= ms / 1000;
    else if (x < LAST.x - 600) burst = null;
    render(ms / 1000);
  };

  resize();
  return {
    resize,
    // Which piece is under this point of the canvas, or -1
    pieceAt(px, py) {
      if (!mobile && px < W * 0.4) return -1;
      const wx = (px - cam.ax) / cam.z;
      const wy = (py - cam.ay) / cam.z;
      return HANGS.findIndex((_, i) => {
        const f = size(i);
        return Math.abs(wx - f.x) < f.w / 2 + 26 && Math.abs(wy - f.y) < f.h / 2 + 26;
      });
    },
    jump(v) {
      target = v;
      p = v;
      x = xAt(v);
    },
    seek(v) {
      target = v;
    },
    play() {
      if (!raf) raf = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
};

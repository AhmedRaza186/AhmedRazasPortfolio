import { clamp, hash, lerp, smooth } from '../journey/terrain';
import { SIZE, drawHiker } from '../journey/drawHiker';
import { IDM, ROOM, SITE, ZAITOON, facade, garden, stairs, villa } from './rooms';

const STOREY = 420; // floor to floor
const SLAB = STOREY - ROOM.height;
const flat = () => 0;

// Where each building's stairs stand
const SECOND = 1700;
const THIRD = 3000;
// low: its lowest floor. stops: which text each floor's highlights belong to. rising: still being built
const BUILDINGS = [
  { x: 0, rooms: ZAITOON, low: 0, front: facade, stops: [0, 1, 0], shell: '#2b3350', trim: '#3d4770', steps: { wall: '#b7aca0', riser: '#938980', tread: '#6b4a35', rail: '#86c440' } },
  { x: SECOND, rooms: IDM, low: -1, front: villa, beside: garden, stops: [0, 0, 2], shell: '#aeb5c2', trim: '#dfe3e8', steps: { wall: '#c3cbcf', riser: '#1d2024', tread: '#e2d9c4', rail: '#15171a' } },
  { x: THIRD, rooms: SITE, low: 0, stops: [3], shell: '#2b3350', trim: '#3d4770', rising: true },
];

// Scroll position (0–1) against: his x, and how far the camera sinks to show the basement
const KEYS = [
  [0, -480, 0],
  [0.06, -190, 0],
  [0.38, 900, 0],
  [0.49, 1500, 1],
  [0.53, 1560, 1],
  [0.86, 2600, 1],
  [0.95, 2850, 0],
  [1, 2850, 0],
];
const at = (p) => {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = clamp((p - a[0]) / (b[0] - a[0]));
  return { x: lerp(a[1], b[1], t), down: lerp(a[2], b[2], t * t * (3 - 2 * t)) };
};

// Which text to show, and which of its points he's walking past
const stopFor = (x) => (x < -90 ? 0 : x < 1120 ? 1 : x < 2720 ? 2 : 3);
const pointFor = (x) => {
  const inside = stopFor(x) === 2 ? x - SECOND : x;
  return inside < 310 ? 0 : inside < 610 ? 1 : 2;
};
export const stopAt = (p) => stopFor(at(p).x);
export const pointAt = (p) => pointFor(at(p).x);

// A front wall turns to glass as he comes up to it, and back once he's gone by
const seeThrough = (b, x) => 1 - smooth(70, 260, Math.max(b.x - 110 - x, x - b.x - ROOM.right - 24, 0));

const makeCanvas = () => document.createElement('canvas');

// A building's front never changes, so it's drawn once per size and kept
const BOX = { x: -150, y: -1350, w: 1094, h: 1360 };
const pictures = new Map();
const picture = (front, scale) => {
  const kept = pictures.get(front);
  if (kept?.scale === scale) return kept.canvas;
  const canvas = makeCanvas();
  canvas.width = Math.ceil(BOX.w * scale);
  canvas.height = Math.ceil(BOX.h * scale);
  const g = canvas.getContext('2d');
  g.setTransform(scale, 0, 0, scale, -BOX.x * scale, -BOX.y * scale);
  front(g);
  pictures.set(front, { scale, canvas });
  return canvas;
};

// Bare frame and a crane, on top of what's being built
const crane = (g, t) => {
  g.strokeStyle = '#39426a';
  g.lineWidth = 9;
  for (let cx = -ROOM.left - 10; cx <= ROOM.right + 20; cx += 195) {
    g.beginPath();
    g.moveTo(cx, 0);
    g.lineTo(cx, -300 - 90 * hash(cx + 4000));
    g.stroke();
  }
  g.beginPath();
  g.moveTo(-ROOM.left - 10, -230);
  g.lineTo(ROOM.right + 14, -230);
  g.stroke();
  g.strokeStyle = '#d8a13a';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(620, 0);
  g.lineTo(620, -560);
  g.moveTo(250, -500);
  g.lineTo(900, -500);
  g.moveTo(620, -560);
  g.lineTo(290, -500);
  g.moveTo(620, -560);
  g.lineTo(870, -500);
  g.stroke();
  g.lineWidth = 3;
  const sway = Math.sin(t * 0.8) * 8;
  g.beginPath();
  g.moveTo(320, -500);
  g.lineTo(320 + sway, -360);
  g.stroke();
  g.fillStyle = '#8f4a38';
  g.fillRect(292 + sway, -360, 56, 34);
};

export const createStreet = (canvas, calm) => {
  const g = canvas.getContext('2d');
  const body = makeCanvas();
  const bg = body.getContext('2d');
  const edge = makeCanvas();
  const eg = edge.getContext('2d');
  let W = 0;
  let H = 0;
  let dpr = 1;
  let mobile = false;
  let target = 0;
  let p = 0;
  let x = KEYS[0][1];
  let face = 1;
  let stand = 1;
  let raf = 0;
  let prev = 0;
  const glow = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];

  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = W < 1024;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  const render = (time) => {
    const { down } = at(p);
    const t = calm ? 0 : time;
    const out = mobile ? 0 : smooth(0.94, 1, p); // the last view takes in the whole street
    const close = mobile ? Math.min((H * 0.93 - 345) / 1380, (W * 0.8) / 904) : (H * 0.9 - 100) / 1380;
    const far = (W * 0.6) / 4000;
    const z = lerp(close, far, out);
    const walk = x < 0 ? (mobile ? (-x * x) / 530 : 0) : SECOND * smooth(850, 1650, x) + (THIRD - SECOND) * smooth(2600, 2850, x);
    const pan = lerp(walk, -130 + (0.14 * W) / far, out);
    const ax = W * (mobile ? 0.17 : 0.5);
    const ay = H * (mobile ? 0.93 : lerp(0.9, 0.76, out));
    const sx = (wx) => ax + (wx - pan) * z;
    const sy = (wy) => ay - (wy + down * STOREY) * z;
    const view = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const world = (wy, wx = 0) => g.setTransform(dpr * z, 0, 0, dpr * z, dpr * sx(wx), dpr * sy(wy));

    // Night sky and city
    view();
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#060a1a');
    sky.addColorStop(0.6, '#16224a');
    sky.addColorStop(1, '#3a3560');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff';
    for (let i = 0; i < 80; i++) {
      g.globalAlpha = (0.25 + 0.6 * hash(i + 900)) * (calm ? 1 : 0.75 + 0.25 * Math.sin(t * 1.5 + i));
      g.fillRect(hash(i) * W, hash(i + 200) * H * 0.7, 1.2, 1.2);
    }
    g.globalAlpha = 1;
    for (let l = 0; l < 3; l++) {
      const w = (mobile ? 46 : 74) + l * 16;
      const colour = ['#1a2448', '#121a38', '#0b1128'][l];
      for (let i = -1; i <= W / w + 1; i++) {
        const s = i + l * 97 + 50;
        const h = H * (0.2 + 0.34 * hash(s) - l * 0.06);
        const bx = i * w + (hash(s + 5) - 0.5) * 20 - pan * 0.04 * (l + 1);
        const by = H - h;
        g.fillStyle = colour;
        g.fillRect(bx, by, w * (0.75 + hash(s + 9) * 0.35), h + 400);
        g.fillStyle = '#ffd79a';
        for (let r = 0; r < Math.min(26, h / 18); r++) {
          for (let c = 0; c < 4; c++) {
            if (hash(s * 31 + r * 7 + c) > 0.2) continue;
            g.globalAlpha = 0.18 + l * 0.14;
            g.fillRect(bx + 9 + (c * w) / 5.4, by + 12 + r * 18, 5, 8);
          }
        }
        g.globalAlpha = 1;
      }
    }

    // Street
    world(0);
    g.fillStyle = '#0a0d18';
    g.fillRect(-4000, 0, 11000, 1500);
    g.fillStyle = '#2c3350';
    g.fillRect(-4000, 0, 11000, 6);
    [-240, -620, 1030, 2720].forEach((lx) => {
      g.fillStyle = '#1b2138';
      g.fillRect(lx - 3, -250, 6, 250);
      g.fillRect(lx - 3, -252, 46, 6);
      const l = g.createRadialGradient(lx + 40, -240, 0, lx + 40, -240, 260);
      l.addColorStop(0, 'rgba(255,200,120,0.55)');
      l.addColorStop(1, 'rgba(255,200,120,0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = l;
      g.fillRect(lx - 220, -500, 520, 520);
      g.globalCompositeOperation = 'source-over';
    });

    // Each building: every floor, then its slab. The floors light up as the front turns to glass.
    BUILDINGS.forEach((b) => {
      if (sx(b.x - 420) > W || sx(b.x + ROOM.right + 40) < 0) return;
      const clear = seeThrough(b, x);
      if (b.beside) {
        world(0, b.x);
        b.beside(g, t);
      }
      const lit = Math.max(clear, out) * (b.rising ? 0.75 : 1);
      const shut = b.front && clear + out === 0; // nothing inside can be seen
      if (!shut) b.rooms.forEach((draw, n) => {
        const level = n + b.low;
        if (sy(level * STOREY + STOREY) > H + 40 || sy(level * STOREY) < -40) return;
        world(level * STOREY, b.x);
        g.save();
        g.beginPath();
        g.rect(ROOM.left, -ROOM.height, ROOM.right - ROOM.left, ROOM.height);
        g.clip();
        draw(g, t, glow[b.stops[n]]);
        g.restore();
        // stairs
        g.fillStyle = '#0b0f1e';
        g.fillRect(-ROOM.left, -STOREY, ROOM.left * 2, STOREY);
        if (b.steps) {
          const top = (b.rooms.length - n) * STOREY;
          g.save();
          g.beginPath();
          g.rect(-ROOM.left, -top, ROOM.left * 2, top);
          g.clip();
          stairs(g, STOREY, b.steps);
          g.restore();
        }
        g.fillStyle = `rgba(5,8,20,${0.82 * (1 - lit)})`;
        g.fillRect(-ROOM.left, -STOREY, ROOM.left + ROOM.right, STOREY);
        // walls with a way through at street level, then the slab
        g.fillStyle = b.shell;
        const side = level === 0 ? STOREY - 240 : STOREY;
        g.fillRect(-ROOM.left - 22, -STOREY, 22, side);
        g.fillRect(ROOM.right, -STOREY, 22, side);
        g.fillRect(ROOM.left - 6, -STOREY, 12, STOREY - 250);
        g.fillRect(ROOM.left - 6, -STOREY, ROOM.right - ROOM.left + 28, SLAB);
        if (level < 0) g.fillRect(-ROOM.left - 22, -STOREY, ROOM.left * 2 + 22, 14);
        g.fillStyle = b.trim;
        g.fillRect(ROOM.left - 6, -STOREY, ROOM.right - ROOM.left + 28, 5);
        // a basement stays underground until the front clears
        if (level < 0) {
          g.globalAlpha = 1 - Math.max(clear, out);
          g.fillStyle = '#0a0d18';
          g.fillRect(-ROOM.left - 24, -STOREY + 6, ROOM.left + ROOM.right + 48, STOREY);
          g.globalAlpha = 1;
        }
      });
      if (b.rising) {
        world((b.rooms.length + b.low) * STOREY, b.x);
        crane(g, t);
      }
      // The front wall. Up close only a trace of it is left.
      const front = b.front ? lerp(1, 0.07, clear) * (1 - out) : 0;
      if (front > 0.01) {
        world(0, b.x);
        g.globalAlpha = front;
        g.drawImage(picture(b.front, close * dpr), BOX.x, BOX.y, BOX.w, BOX.h);
        g.globalAlpha = 1;
      }
    });

    // Ahmed
    const hs = z * 1.12;
    const res = Math.max(hs, 0.35) * dpr;
    const px = Math.ceil(SIZE * res);
    if (body.width !== px) {
      body.width = body.height = px;
      edge.width = edge.height = px;
    }
    const dir = face < 0 ? -1 : 1;
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.globalCompositeOperation = 'source-over';
    bg.clearRect(0, 0, px, px);
    bg.setTransform(res * dir * Math.max(0.15, Math.abs(face)), 0, 0, res, px / 2, px * 0.72);
    drawHiker(bg, x, dir, t, 0, { ground: flat, indoors: true, stand });
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.globalCompositeOperation = 'source-atop';
    bg.fillStyle = `rgba(16,14,40,${BUILDINGS.some((b) => x > b.x - 90 && x < b.x + ROOM.right) ? 0.12 : 0.35})`;
    bg.fillRect(0, 0, px, px);
    eg.globalCompositeOperation = 'copy';
    eg.drawImage(body, 0, 0);
    eg.globalCompositeOperation = 'destination-out';
    eg.drawImage(body, -1.5 * res, 1.2 * res);
    eg.globalCompositeOperation = 'source-in';
    eg.fillStyle = '#ffe2b0';
    eg.fillRect(0, 0, px, px);
    view();
    const size = SIZE * hs;
    const hx = sx(x) - size / 2;
    const hy = sy(0) - size * 0.72;
    g.drawImage(body, hx, hy, size, size);
    g.globalAlpha = 0.7;
    g.drawImage(edge, hx, hy, size, size);
    g.globalAlpha = 1;

    // Shade behind the text, then a soft vignette
    view();
    const scrim = mobile ? g.createLinearGradient(0, 0, 0, 440) : g.createLinearGradient(0, 0, W * 0.42, 0);
    const dark = lerp(lerp(0.45, 0.94, smooth(-150, -40, x)), 0.6, out);
    scrim.addColorStop(0, `rgba(5,8,20,${dark})`);
    scrim.addColorStop(0.78, `rgba(5,8,20,${dark * 0.97})`);
    scrim.addColorStop(1, 'rgba(5,8,20,0)');
    g.fillStyle = scrim;
    g.fillRect(0, 0, W, H);
    const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.5, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.4)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
  };

  const frame = (ms) => {
    raf = requestAnimationFrame(frame);
    const dt = clamp((ms - prev) / 1000, 0.001, 0.05);
    prev = ms;
    p = calm ? target : lerp(p, target, 1 - Math.exp(-dt * 9));
    const v = at(p).x - x;
    x += v;
    const speed = Math.abs(v) / dt;
    stand = lerp(stand, speed > 14 ? 0 : 1, 1 - Math.exp(-dt * 12));
    let dir = face < 0 ? -1 : 1;
    if (speed > 14) dir = Math.sign(v);
    face = lerp(face, dir, 1 - Math.exp(-dt * 14));
    const s = stopFor(x);
    const k = pointFor(x);
    const inside = BUILDINGS.some((b) => x > b.x + 60 && x < b.x + ROOM.right);
    glow.forEach((room, n) => room.forEach((a, i) => {
      room[i] = lerp(a, inside && n === s && i === k ? 1 : 0, 1 - Math.exp(-dt * 6));
    }));
    render(ms / 1000);
  };

  resize();
  return {
    resize,
    jump(v) {
      target = v;
      p = v;
      x = at(v).x;
    },
    seek(v) {
      target = v;
    },
    play() {
      if (!raf) raf = requestAnimationFrame(frame);
    },
    pause() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
};

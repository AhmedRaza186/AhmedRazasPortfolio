import { clamp, hash, lerp, smooth } from '../journey/terrain';
import { SIZE, drawHiker } from '../journey/drawHiker';
import { IDM, ROOM, ZAITOON, facade, office, stairs } from './rooms';

const STOREY = 420; // floor to floor
const SLAB = STOREY - ROOM.height;
const CAR = { w: 138, h: 250 };
const flat = () => 0;

const NEXT = 1500; // where the second building's lift stands
// stop: which text belongs to each of its floors. rising: still being built on top
const BUILDINGS = [
  { x: 0, rooms: ZAITOON, front: facade, stops: [0, 1, 0] },
  { x: NEXT, rooms: IDM, front: office, stops: [0, 2, 3], rising: true },
];

// Scroll position (0–1) against: his x, which floor the lift is at, how open its doors are, how far back the camera stands
const KEYS = [
  [0, -480, 0, 1, 1],
  [0.06, -190, 0, 1, 1],
  [0.42, 900, 0, 1, 1],
  [0.55, 1370, 0, 1, 1],
  [0.6, NEXT, 0, 1, 0],
  [0.62, NEXT, 0, 0, 0],
  [0.67, NEXT, 1, 0, 0],
  [0.69, NEXT, 1, 1, 0],
  [0.83, NEXT + 660, 1, 1, 0],
  [0.86, NEXT + 660, 1, 1, 0],
  [0.905, NEXT, 1, 1, 0],
  [0.92, NEXT, 1, 0, 0],
  [0.95, NEXT, 2, 0, 0],
  [0.96, NEXT, 2, 1, 0],
  [0.98, NEXT + 110, 2, 1, 0],
  [1, NEXT + 110, 2, 1, 0],
];
const at = (p) => {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = clamp((p - a[0]) / (b[0] - a[0]));
  const e = t * t * (3 - 2 * t);
  return { x: lerp(a[1], b[1], t), f: lerp(a[2], b[2], e), door: lerp(a[3], b[3], e), wide: lerp(a[4], b[4], e) };
};

// Which text to show, and which of its points he's walking past
export const stopAt = (p) => (p < 0.1 ? 0 : p < 0.46 ? 1 : p < 0.935 ? 2 : 3);
export const pointAt = (p) => {
  const s = stopAt(p);
  const { x } = at(p);
  if (s === 1) return x < 310 ? 0 : x < 610 ? 1 : 2; // the classes are right above him
  // The website screen is upstairs of the bike, so it's his last look before he turns back
  if (s === 2) return p > 0.81 ? 2 : x < NEXT + 260 ? 0 : 1;
  return 0;
};

// A front wall turns to glass as he comes up to it, and back once he's gone by
const seeThrough = (b, x) => 1 - smooth(70, 260, Math.max(b.x - 110 - x, x - b.x - ROOM.right - 24, 0));

const makeCanvas = () => document.createElement('canvas');

export const createLift = (canvas, calm) => {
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
    const { f, door, wide } = at(p);
    const t = calm ? 0 : time;
    const out = smooth(0.95, 1, p);
    const close = mobile ? clamp(H / 900, 0.75, 1.1) : clamp(H / 640, 1.1, 1.7);
    // the last view fits the whole building, street to crane
    const far = Math.min((H * 0.95 - (mobile ? 190 : 110)) / 1850, (W * (mobile ? 0.85 : 0.45)) / 1010);
    // and the street views fit the building he's walking up to
    const back = mobile ? Math.min((H * 0.9 - 280) / 1380, (W * 0.8) / 904) : (H * 0.9 - 100) / 1380;
    const z = lerp(lerp(close, far, out), back, wide);
    const follow = mobile ? 0.8 : 0.55;
    const inNext = x >= NEXT;
    const walk = x < 0 ? (mobile ? -x * x / 530 : 0) : inNext ? NEXT + (x - NEXT) * follow : NEXT * smooth(800, 1450, x);
    const pan = lerp(walk, mobile ? NEXT : 700, out);
    const ax = lerp(W * (mobile ? lerp(0.26, 0.17, wide) : 0.5), W * (mobile ? 0.2 : 0.5), out);
    const ay = lerp(H * (mobile ? 0.9 : lerp(0.82, 0.9, wide)), H * 0.95 - 2 * STOREY * far, out);
    const camY = f * STOREY;
    const sx = (wx) => ax + (wx - pan) * z;
    const sy = (wy) => ay - (wy - camY) * z;
    const view = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const world = (wy, wx = 0) => g.setTransform(dpr * z, 0, 0, dpr * z, dpr * sx(wx), dpr * sy(wy));

    // Night sky and city, sinking as the lift rises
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
      const drop = f * (26 + l * 46);
      const colour = ['#1a2448', '#121a38', '#0b1128'][l];
      for (let i = -1; i <= W / w + 1; i++) {
        const s = i + l * 97 + 50;
        const h = H * (0.2 + 0.34 * hash(s) - l * 0.06);
        const bx = i * w + (hash(s + 5) - 0.5) * 20 - pan * 0.04 * (l + 1);
        const by = H - h + drop;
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
    if (f < 1.2) {
      [-240, -620, 1010, 1270].forEach((lx) => {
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
    }

    // Each building: every floor, then its slab. A floor lights up as the lift reaches it, or as the front turns to glass.
    BUILDINGS.forEach((b) => {
      if (sx(b.x - 130) > W || sx(b.x + ROOM.right + 40) < 0) return;
      const here = b.x === 0 ? x < 1200 : x >= 1200;
      const fl = here ? f : 0;
      const clear = seeThrough(b, x);
      b.rooms.forEach((draw, n) => {
        const base = n * STOREY;
        if (sy(base + STOREY) > H + 40 || sy(base) < -40) return;
        world(base, b.x);
        g.save();
        g.beginPath();
        g.rect(ROOM.left, -ROOM.height, ROOM.right - ROOM.left, ROOM.height);
        g.clip();
        draw(g, t, glow[b.stops[n]]);
        g.restore();
        const lit = Math.max(1 - smooth(0.1, 0.75, Math.abs(fl - n)), clear * wide, out) * (b.rising && n === 2 ? 0.75 : 1);
        g.fillStyle = `rgba(5,8,20,${0.82 * (1 - lit)})`;
        g.fillRect(ROOM.left, -ROOM.height, ROOM.right - ROOM.left, ROOM.height);
        // shaft, walls, slab
        g.fillStyle = '#0b0f1e';
        g.fillRect(-ROOM.left, -STOREY, ROOM.left * 2, STOREY);
        g.fillStyle = '#1d2440';
        if (b.rising) {
          g.fillRect(-72, -STOREY, 4, STOREY);
          g.fillRect(68, -STOREY, 4, STOREY);
        } else {
          g.save();
          g.beginPath();
          g.rect(-ROOM.left, -(b.rooms.length - n) * STOREY, ROOM.left * 2, (b.rooms.length - n) * STOREY);
          g.clip();
          stairs(g, STOREY);
          g.restore();
        }
        g.fillStyle = '#2b3350';
        if (n === 0) g.fillRect(-ROOM.left - 22, -STOREY, 22, STOREY - 240);
        else g.fillRect(-ROOM.left - 22, -STOREY, 22, STOREY);
        g.fillRect(ROOM.left - 6, -STOREY, 12, STOREY - CAR.h);
        g.fillRect(ROOM.right, -STOREY, 22, n === 0 && !b.rising ? STOREY - 240 : STOREY); // the first building's back door
        g.fillRect(ROOM.left - 6, -STOREY, ROOM.right - ROOM.left + 28, SLAB);
        g.fillStyle = '#3d4770';
        g.fillRect(ROOM.left - 6, -STOREY, ROOM.right - ROOM.left + 28, 5);
        // floor number by the lift
        g.fillStyle = Math.abs(fl - n) < 0.3 ? '#ffcf8f' : '#56618f';
        g.font = '700 20px Inter, sans-serif';
        g.textAlign = 'center';
        g.fillText(n === 0 ? 'G' : String(n), 0, -CAR.h - 34);
      });
      // above: bare frame and a crane
      if (b.rising) {
        world(b.rooms.length * STOREY, b.x);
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

      }

      // The lift
      if (b.rising) {
        world(fl * STOREY, b.x);
        g.strokeStyle = '#4a547f';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-14, -CAR.h);
        g.lineTo(-14, -(b.rooms.length - fl) * STOREY);
        g.moveTo(14, -CAR.h);
        g.lineTo(14, -(b.rooms.length - fl) * STOREY);
        g.stroke();
        const cab = g.createLinearGradient(0, -CAR.h, 0, 0);
        cab.addColorStop(0, '#ffe9bf');
        cab.addColorStop(1, '#c99a62');
        g.fillStyle = cab;
        g.fillRect(-CAR.w / 2, -CAR.h, CAR.w, CAR.h);
        g.fillStyle = 'rgba(90,50,20,0.25)';
        for (let i = 1; i < 4; i++) g.fillRect(-CAR.w / 2 + i * 34, -CAR.h + 10, 2, CAR.h - 10);
        g.fillStyle = '#7d5a38';
        g.fillRect(-CAR.w / 2, -96, CAR.w, 5);
        g.fillStyle = '#39426a';
        g.fillRect(-CAR.w / 2 - 6, -CAR.h - 12, CAR.w + 12, 14);
        g.fillRect(-CAR.w / 2 - 6, -2, CAR.w + 12, 10);
      }

      // The front wall. Up close only a trace of it is left, and none once he's inside.
      const front = lerp(1, 0.1 * wide, clear) * (1 - out);
      if (front > 0.01) {
        world(0, b.x);
        g.globalAlpha = front;
        b.front(g);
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
    bg.fillStyle = `rgba(16,14,40,${x < -90 || (x > 900 && x < NEXT - 90) ? 0.35 : 0.12})`;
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
    const hy = sy(camY) - size * 0.72;
    g.drawImage(body, hx, hy, size, size);
    g.globalAlpha = 0.7;
    g.drawImage(edge, hx, hy, size, size);
    g.globalAlpha = 1;

    // Glass doors, closing over him
    world(camY, x < 1200 ? 0 : NEXT);
    const half = (CAR.w / 2) * (1 - door);
    if (half > 1) {
      g.fillStyle = 'rgba(150,190,235,0.2)';
      g.fillRect(-CAR.w / 2, -CAR.h + 2, half, CAR.h - 4);
      g.fillRect(CAR.w / 2 - half, -CAR.h + 2, half, CAR.h - 4);
      g.fillStyle = '#39426a';
      g.fillRect(-CAR.w / 2 + half - 4, -CAR.h + 2, 4, CAR.h - 4);
      g.fillRect(CAR.w / 2 - half, -CAR.h + 2, 4, CAR.h - 4);
    }

    // Shade behind the text, then a soft vignette
    view();
    const scrim = mobile ? g.createLinearGradient(0, 0, 0, lerp(sy(camY + ROOM.height) + 40, 400, Math.max(wide, out))) : g.createLinearGradient(0, 0, W * 0.42, 0);
    const dark = lerp(lerp(0.45, 0.94, smooth(0.07, 0.11, p)), 0.6, out);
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
    else if (Math.abs(x - NEXT) < 4) dir = 1; // in the lift he faces the doors
    face = lerp(face, dir, 1 - Math.exp(-dt * 14));
    const s = stopAt(target);
    const k = pointAt(target);
    const inside = Math.abs(at(p).f - [0, 0, 1, 2][s]) < 0.1 && x - (s > 1 ? NEXT : 0) > 60;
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

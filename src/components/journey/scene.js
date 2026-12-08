import { CAMP_X, END_X, PEAK, START_X, clamp, ground, hash, lerp, noise, smooth } from './terrain';
import { LANDMARKS } from './landmarks';
import { SIZE, drawHiker, restX } from './drawHiker';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Three grades: before dawn, first light, sunrise
const GRADE = Object.fromEntries(
  Object.entries({
    top: ['#070d1f', '#26335c', '#3d5684'],
    mid: ['#14233f', '#75597f', '#b97a72'],
    low: ['#2f4568', '#e08f64', '#ffc98a'],
    far: ['#26395a', '#a2738a', '#d1957f'],
    near: ['#0d1730', '#2f2945', '#4a3a50'],
    rock: ['#080e1c', '#191626', '#251c2b'],
    face: ['#121c33', '#2c2439', '#43313f'],
    rim: ['#6685b8', '#ff9f5f', '#ffd08c'],
    shade: ['#060d22', '#1c1230', '#2c1830'],
    snow: ['#6f86ad', '#c9a3ad', '#ffe0c4'],
  }).map(([k, v]) => [k, v.map(hex)]),
);
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

const ridge = (x, seed) => {
  let h = 0;
  let amp = 1;
  let f = 1;
  for (let o = 0; o < 5; o++) {
    h += amp * (1 - Math.abs(2 * noise(x * f + seed * 31.7 + o * 7) - 1));
    amp *= 0.46;
    f *= 2.1;
  }
  return h / 1.85;
};

// Where a scroll position (0–1) puts him, and which stop's text to show
const WALK_END = 0.86;
const walkX = (p) => lerp(START_X, END_X, clamp((p - 0.03) / (WALK_END - 0.03)));
export const stopAt = (p) => {
  if (p > 0.9) return CAMP_X.length;
  const x = walkX(p);
  let c = 0;
  CAMP_X.forEach((cx, i) => {
    if (x >= cx - 160) c = i;
  });
  return c;
};

const makeCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/* titles: one array of lines per stop, drawn huge in the sky behind the mountains */
export const createScene = (canvas, titles, calm) => {
  const g = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let mobile = false;
  let dpr = 1;
  let target = 0;
  let p = 0;
  let x = START_X;
  let face = 1;
  let lastMove = 0;
  let raf = 0;
  let prev = 0;
  const shown = titles.map((_, i) => (i === 0 ? 1 : 0));
  const font = (px) => `800 ${px}px Inter, sans-serif`;

  // Soft blob for mist, speckle for film grain, and two layers to light the hiker on
  const puff = makeCanvas(256, 256);
  const pg = puff.getContext('2d');
  const blob = pg.createRadialGradient(128, 128, 0, 128, 128, 128);
  blob.addColorStop(0, 'rgba(255,255,255,0.5)');
  blob.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  blob.addColorStop(1, 'rgba(255,255,255,0)');
  pg.fillStyle = blob;
  pg.fillRect(0, 0, 256, 256);
  const grain = makeCanvas(160, 160);
  const gg = grain.getContext('2d');
  const speck = gg.createImageData(160, 160);
  for (let i = 0; i < speck.data.length; i += 4) {
    speck.data.fill(Math.random() * 255, i, i + 3);
    speck.data[i + 3] = 7;
  }
  gg.putImageData(speck, 0, 0);
  const grainFill = g.createPattern(grain, 'repeat');
  const mist = makeCanvas(256, 256);
  const mg = mist.getContext('2d');
  const body = makeCanvas(1, 1);
  const bg = body.getContext('2d');
  const edge = makeCanvas(1, 1);
  const eg = edge.getContext('2d');

  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = W < 1024;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  const render = (time) => {
    const tone = smooth(0.05, 0.95, p) * 2;
    const C = (k) => (tone < 1 ? mix(GRADE[k][0], GRADE[k][1], tone) : mix(GRADE[k][1], GRADE[k][2], tone - 1));
    const rim = C('rim');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Camera: opens wide, moves in for the climb, pulls back to show how far is left
    const inn = smooth(0, 0.09, p);
    const out = smooth(WALK_END - 0.02, 1, p);
    const endX = W * (mobile ? 0.3 : 0.36);
    const ay = lerp(lerp(H * 0.8, H * (mobile ? 0.75 : 0.72), inn), H * 0.83, out);
    const ax = lerp(lerp(W * 0.45, W * (mobile ? 0.5 : 0.62), inn), endX, out);
    const close = mobile ? 0.95 : clamp(H / 700, 1, 1.5);
    const wide = Math.min((H * 0.83 - (mobile ? H * 0.46 : 235)) / 1530, (W - endX - (mobile ? 60 : 130)) / 1140);
    const z = lerp(lerp(close * 0.6, close, inn), wide, out);
    const cy = (ground(x - 90) + ground(x) + ground(x + 90)) / 3;
    const sx = (wx) => ax + (wx - x) * z;
    const sy = (wy) => ay - (wy - cy) * z;
    const wxAt = (px) => x + (px - ax) / z;
    const climb = clamp(cy / 2400);

    // Sky
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, rgb(C('top')));
    sky.addColorStop(0.5, rgb(C('mid')));
    sky.addColorStop(0.85, rgb(C('low')));
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    const night = 1 - smooth(0.2, 1.1, tone);
    if (night > 0.01) {
      g.fillStyle = '#fff';
      for (let i = 0; i < 110; i++) {
        g.globalAlpha = night * (0.25 + 0.6 * hash(i + 900)) * (calm ? 1 : 0.75 + 0.25 * Math.sin(time * 1.6 + i));
        const r = hash(i + 500) > 0.9 ? 1.6 : 0.9;
        g.fillRect(hash(i) * W, hash(i + 200) * H * 0.6, r, r);
      }
      g.globalAlpha = 1;
    }

    // Sun: under the horizon at first, behind the peak by the end
    const sunX = lerp(W * 0.8, sx(PEAK.x), out);
    const sunY = lerp(lerp(H * 0.95, H * 0.5, smooth(0.15, 0.85, p)), sy(PEAK.y) + 30, out);
    const warm = clamp(tone);
    const glow = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.max(W, H) * 0.75);
    glow.addColorStop(0, rgb(rim, 0.25 + 0.45 * warm));
    glow.addColorStop(0.25, rgb(rim, 0.1 + 0.2 * warm));
    glow.addColorStop(1, rgb(rim, 0));
    g.globalCompositeOperation = 'screen';
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    const disc = smooth(0.5, 1.1, tone);
    if (disc > 0) {
      g.fillStyle = `rgba(255,243,214,${disc})`;
      g.beginPath();
      g.arc(sunX, sunY, mobile ? 26 : 40, 0, 7);
      g.fill();
    }

    // Mist sprite in the colour of the light
    mg.globalCompositeOperation = 'copy';
    mg.drawImage(puff, 0, 0);
    mg.globalCompositeOperation = 'source-in';
    mg.fillStyle = rgb(mix(C('low'), [255, 255, 255], 0.15 + climb * 0.15));
    mg.fillRect(0, 0, 256, 256);
    const fog = (yy, k, seed, alpha, hgt) => {
      const span = W + 1200;
      for (let i = 0; i < 9; i++) {
        let fx = (hash(seed + i) * span - x * k + (calm ? 0 : time * (4 + 8 * hash(seed + i + 40)))) % span;
        if (fx < 0) fx += span;
        g.globalAlpha = alpha * (0.5 + 0.5 * hash(seed + i + 60));
        g.drawImage(mist, fx - 940, yy + (hash(seed + i + 80) - 0.5) * hgt - hgt / 2, 420 + hash(seed + i + 20) * 520, hgt);
      }
      g.globalAlpha = 1;
    };

    // The chapter title, standing in the sky: the ranges, the slope and the hiker all pass in front of it
    titles.forEach((lines, i) => {
      const a = shown[i];
      if (a < 0.01) return;
      const last = i === titles.length - 1;
      const left = mobile ? 20 : Math.max(32, (W - 1280) / 2 + 32);
      const room = mobile ? W - 40 : (last ? W * 0.5 : W * 0.8) - left;
      g.letterSpacing = '0px';
      g.font = font(100);
      const widest = Math.max(...lines.map((t) => g.measureText(t).width)) * 0.96;
      const size = Math.min((room / widest) * 100, H * (mobile ? 0.115 : lines.length > 1 ? 0.215 : 0.3));
      const bottom = mobile ? H * 0.325 + size * 0.12 : H * 0.445 + size * 0.16; // bigger letters can sink further
      const lh = size * 0.88;
      const rise = (1 - a) * (i === stopAt(target) ? 70 : -40);
      const ink = g.createLinearGradient(0, bottom - lh * lines.length, 0, bottom);
      ink.addColorStop(0, 'rgba(255,255,255,0.98)');
      ink.addColorStop(0.6, rgb(mix(C('low'), [255, 255, 255], 0.75), 0.92));
      ink.addColorStop(1, rgb(mix(C('low'), [255, 255, 255], 0.35), 0.6));
      g.globalAlpha = a;
      g.fillStyle = ink;
      g.font = font(size);
      g.letterSpacing = `${-size * 0.04}px`;
      g.textAlign = 'left';
      lines.forEach((t, k) => g.fillText(t, left - size * 0.05, bottom - (lines.length - 1 - k) * lh + rise));
      g.letterSpacing = '0px';
      g.globalAlpha = 1;
    });

    // Four ranges, each nearer and darker, with mist lying between them
    for (let l = 0; l < 4; l++) {
      const d = l / 3;
      const k = 0.025 + d * 0.13;
      const top = H * ((mobile ? 0.4 : 0.52) + d * 0.16) + cy * k * 0.55;
      const amp = H * (0.34 - d * 0.06);
      const scale = (260 - d * 60) * (mobile ? 0.75 : 1);
      const col = mix(C('far'), C('near'), d * 0.8);
      g.beginPath();
      g.moveTo(-5, H + 5);
      for (let px = -5; px <= W + 8; px += 5) g.lineTo(px, top + amp * 0.5 - amp * ridge((px + x * k) / scale, l + 1));
      g.lineTo(W + 8, H + 5);
      const fill = g.createLinearGradient(0, top - amp * 0.4, 0, top + amp * 0.75);
      fill.addColorStop(0, rgb(col));
      fill.addColorStop(1, rgb(mix(col, C('low'), 0.55)));
      g.fillStyle = fill;
      g.fill();
      fog(top + amp * 0.62, k * 1.5, l * 100 + 7, 0.28 + climb * 0.25, H * 0.26);
    }

    // The mountain he's on
    const line = [];
    for (let px = -5; px <= W + 8; px += 4) {
      const wx = wxAt(px);
      const wy = ground(wx);
      line.push([px, sy(wy), wx, wy]);
    }
    g.beginPath();
    g.moveTo(-5, H + 5);
    line.forEach(([px, py]) => g.lineTo(px, py));
    g.lineTo(W + 8, H + 5);
    g.closePath();
    const mass = g.createLinearGradient(0, ay - 320, 0, H);
    mass.addColorStop(0, rgb(C('face')));
    mass.addColorStop(1, rgb(C('rock')));
    g.fillStyle = mass;
    g.fill();
    g.save();
    g.clip();
    // rock facets
    const wl = wxAt(0);
    const wr = wxAt(W);
    const cell = z < 0.45 ? 190 : 80;
    for (let i = Math.floor(wl / cell) - 3; i <= wr / cell + 3; i++) {
      for (let r = 0; r < 4; r++) {
        const s = i * 13 + r * 101;
        const fx = (i + hash(s)) * cell;
        const fy = ground(fx) - 14 - r * cell * 1.1 - hash(s + 1) * cell;
        const q = cell * (0.35 + hash(s + 2) * 0.75);
        g.fillStyle = hash(s + 3) > 0.45 ? rgb(rim, 0.035 + 0.04 * hash(s + 4)) : rgb(C('rock'), 0.4);
        g.beginPath();
        g.moveTo(sx(fx), sy(fy));
        g.lineTo(sx(fx + q), sy(fy + q * 0.45));
        g.lineTo(sx(fx + q * 0.75), sy(fy - q * 0.5));
        g.lineTo(sx(fx + q * 0.1), sy(fy - q * 0.85));
        g.fill();
      }
    }
    // snow, higher up
    g.beginPath();
    line.forEach(([px, py]) => g.lineTo(px, py - 3));
    for (let i = line.length - 1; i >= 0; i--) {
      const [px, , wx, wy] = line[i];
      const depth = smooth(1300, 2700, wy) * (6 + 46 * noise(wx / 47 + 3) * noise(wx / 160 + 8)) + smooth(3200, 3700, wy) * 90 * noise(wx / 60);
      g.lineTo(px, sy(wy - depth));
    }
    g.fillStyle = rgb(C('snow'), 0.85 * smooth(1000, 1700, cy));
    g.fill();
    g.restore();
    // light along the edge
    g.beginPath();
    line.forEach(([px, py]) => g.lineTo(px, py + 0.5));
    g.strokeStyle = rgb(rim, 0.55);
    g.lineWidth = Math.max(1, 1.8 * Math.min(1, z));
    g.stroke();

    // pines low down, stones all the way
    for (let i = Math.floor(wl / 62) - 2; i <= wr / 62 + 2; i++) {
      const wx = (i + hash(i + 3000) * 0.9) * 62;
      const wy = ground(wx);
      if (CAMP_X.some((c) => Math.abs(c - wx) < 95)) continue;
      const bx = sx(wx);
      if (wx < 2000 && hash(i + 4000) < 0.8 - smooth(-500, 800, wy) * 0.75) {
        const h = (70 + hash(i + 5000) * 130) * (1 - smooth(100, 900, wy) * 0.55) * z;
        const by = sy(wy) + 4;
        g.fillStyle = rgb(mix(C('rock'), C('near'), 0.4 * hash(i + 77)));
        for (let t = 0; t < 4; t++) {
          const ty = by - h * (0.12 + t * 0.2);
          const tw = h * (0.24 - t * 0.047);
          g.beginPath();
          g.moveTo(bx - tw, ty);
          g.lineTo(bx, ty - h * 0.36);
          g.lineTo(bx + tw, ty);
          g.fill();
        }
        g.fillRect(bx - h * 0.02, by - h * 0.14, h * 0.04, h * 0.14);
      } else if (hash(i + 6000) < 0.35 && wx < END_X + 60) {
        const r = (5 + hash(i + 7000) * 13) * z;
        const by = sy(wy) + r * 0.3;
        g.fillStyle = rgb(C('face'));
        g.beginPath();
        g.moveTo(bx - r, by);
        g.lineTo(bx - r * 0.6, by - r * 0.8);
        g.lineTo(bx + r * 0.3, by - r);
        g.lineTo(bx + r, by);
        g.fill();
        g.strokeStyle = rgb(rim, 0.4);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(bx - r * 0.6, by - r * 0.8);
        g.lineTo(bx + r * 0.3, by - r);
        g.lineTo(bx + r, by);
        g.stroke();
      }
    }

    // each chapter's object, lighting the ground around it
    CAMP_X.forEach((c, i) => {
      const tx = sx(c + 46);
      const ty = sy(ground(c + 46)) + 2;
      const s = z * 1.15;
      if (tx < -300 || tx > W + 300) return;
      const { draw, glow: tint } = LANDMARKS[i];
      const lit = x > c - 260 ? 1 : 0.5;
      const lamp = g.createRadialGradient(tx, ty - 50 * s, 0, tx, ty - 50 * s, 190 * s);
      lamp.addColorStop(0, `rgba(${tint},${0.5 * lit})`);
      lamp.addColorStop(1, `rgba(${tint},0)`);
      g.globalCompositeOperation = 'screen';
      g.fillStyle = lamp;
      g.fillRect(tx - 190 * s, ty - 240 * s, 380 * s, 380 * s);
      g.globalCompositeOperation = 'source-over';
      g.save();
      g.translate(tx, ty);
      g.scale(s, s);
      draw(g, calm ? 0 : time);
      g.restore();
    });

    // The peak: Success, still ahead
    g.textAlign = 'center';
    if (out > 0.02) {
      const fx = sx(PEAK.x);
      const fy = sy(ground(PEAK.x));
      const ph = mobile ? 44 : 64;
      g.globalAlpha = out;
      g.setLineDash([2, 9]);
      g.lineCap = 'round';
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(255,255,255,0.75)';
      g.beginPath();
      for (let wx = END_X + 70; wx <= PEAK.x - 12; wx += 14) g.lineTo(sx(wx), sy(ground(wx)) - 6);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = '#fff';
      g.beginPath();
      g.moveTo(fx, fy + 2);
      g.lineTo(fx, fy - ph);
      g.stroke();
      const wave = calm ? 0 : Math.sin(time * 4) * 3;
      g.fillStyle = '#2f55ff';
      g.beginPath();
      g.moveTo(fx, fy - ph);
      g.quadraticCurveTo(fx - ph * 0.3, fy - ph - 4 + wave, fx - ph * 0.62, fy - ph * 0.86 + wave);
      g.lineTo(fx - ph * 0.5, fy - ph * 0.72 + wave);
      g.lineTo(fx - ph * 0.62, fy - ph * 0.56 + wave);
      g.quadraticCurveTo(fx - ph * 0.3, fy - ph * 0.66 + wave, fx, fy - ph * 0.58);
      g.fill();
      g.globalAlpha = 1;
    }

    // The hiker, lit by the sky: shaded body with the sun catching his front
    const hs = z * 1.12;
    const res = Math.max(hs, 0.35) * dpr;
    const box = Math.ceil(SIZE * res);
    if (body.width !== box) {
      body.width = body.height = box;
      edge.width = edge.height = box;
    }
    const dir = face < 0 ? -1 : 1;
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.globalCompositeOperation = 'source-over';
    bg.clearRect(0, 0, box, box);
    bg.setTransform(res * dir * Math.max(0.15, Math.abs(face)), 0, 0, res, box / 2, box * 0.72);
    drawHiker(bg, x, dir, calm ? 0 : time, out);
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.globalCompositeOperation = 'source-atop';
    bg.fillStyle = rgb(C('shade'), lerp(0.5, 0.18, tone / 2));
    bg.fillRect(0, 0, box, box);
    eg.globalCompositeOperation = 'copy';
    eg.drawImage(body, 0, 0);
    eg.globalCompositeOperation = 'destination-out';
    eg.drawImage(body, -1.7 * res, 1.2 * res);
    eg.globalCompositeOperation = 'source-in';
    eg.fillStyle = rgb(rim);
    eg.fillRect(0, 0, box, box);
    const size = SIZE * hs;
    const hx = sx(x) - size / 2;
    const hy = sy(ground(x)) - size * 0.72;
    g.drawImage(body, hx, hy, size, size);
    g.globalAlpha = 0.85;
    g.drawImage(edge, hx, hy, size, size);
    if (out > 0.4) {
      g.globalAlpha = smooth(0.4, 0.9, out);
      g.fillStyle = '#fff';
      g.font = `600 ${mobile ? 10 : 12}px Inter, sans-serif`;
      g.letterSpacing = '2px';
      g.fillText('ME, TODAY', sx(x), sy(ground(x)) - 185 * hs);
    }
    g.globalAlpha = 1;

    // Mist rolling over the slope, and dust or snow on the wind
    fog(H * 0.94, 0.9, 900, 0.2, H * 0.3);
    const cold = smooth(0.35, 0.75, climb);
    const t = calm ? 0 : time;
    const wrap = (v, n) => ((v % n) + n) % n;
    g.fillStyle = '#fff';
    for (let i = 0; i < (mobile ? 45 : 90); i++) {
      const sp = 0.4 + hash(i + 11) * 1.2;
      g.globalAlpha = (0.12 + cold * 0.5) * (0.4 + 0.6 * hash(i + 600));
      g.beginPath();
      g.arc(
        wrap(hash(i) * W * 1.2 - t * (cold > 0.5 ? 80 : 14) * sp - x * 0.6 * sp, W * 1.2),
        wrap(hash(i + 300) * H + t * (cold > 0.5 ? 40 : 4) * sp + cy * 0.4 * sp, H),
        (0.5 + cold * 0.9) * sp,
        0,
        7,
      );
      g.fill();
    }
    g.globalAlpha = 1;

    // Grade: darker where the text sits, vignette, grain
    const scrim = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    scrim.addColorStop(0, 'rgba(5,8,20,0.72)');
    scrim.addColorStop(0.6, 'rgba(5,8,20,0.5)');
    scrim.addColorStop(1, 'rgba(5,8,20,0)');
    g.save();
    g.globalAlpha = 1 - out * 0.65; // the last view has little text
    g.translate(mobile ? W * 0.3 : W * 0.1, H * (mobile ? 0.46 : 0.7));
    g.scale(mobile ? W : W * 0.4, H * (mobile ? 0.15 : 0.27));
    g.fillStyle = scrim;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
    const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.32)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    g.save();
    if (!calm) g.translate(-Math.floor(Math.random() * 160), -Math.floor(Math.random() * 160));
    g.fillStyle = grainFill;
    g.fillRect(0, 0, W + 160, H + 160);
    g.restore();
  };

  const frame = (ms) => {
    raf = requestAnimationFrame(frame);
    const dt = clamp((ms - prev) / 1000, 0.001, 0.05);
    prev = ms;
    p = calm ? target : lerp(p, target, 1 - Math.exp(-dt * 9));
    const stop = stopAt(target);
    shown.forEach((a, i) => {
      // the old title leaves before the new one rises
      const clear = i === stop && shown.some((o, k) => k !== i && o > 0.35);
      shown[i] = lerp(a, i === stop && !clear ? 1 : 0, 1 - Math.exp(-dt * (i === stop ? 4.5 : 8)));
    });
    const idle = ms - lastMove > 180;
    const goal = idle ? restX(walkX(target), face < 0 ? -1 : 1) : walkX(p);
    const v = (goal - x) * (1 - Math.exp(-dt * 10));
    x += v;
    let dir = face < 0 ? -1 : 1;
    if (target > 0.9) dir = 1;
    else if (!idle && Math.abs(v) > 0.25) dir = Math.sign(v);
    face = lerp(face, dir, 1 - Math.exp(-dt * 14));
    render(ms / 1000);
  };

  resize();
  return {
    resize,
    jump(v) {
      target = v;
      p = v;
      x = walkX(v);
    },
    seek(v) {
      target = v;
      lastMove = performance.now();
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

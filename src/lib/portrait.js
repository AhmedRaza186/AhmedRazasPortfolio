/*
 * 2D portrait from a photo, drawn entirely in the browser (no upload, no AI).
 * Crops a square, lifts the contrast, fades the edges to paper, then draws it
 * as a poster (four flat tones plus ink lines), halftone dots or ASCII.
 */

export const STYLES = [
  { id: 'poster', label: 'Poster' },
  { id: 'halftone', label: 'Halftone' },
  { id: 'ascii', label: 'ASCII' },
];

// Fixed colours so a card looks the same on the light and the dark page
export const PALETTE = { ink: '#141416', paper: '#efe9dc', accent: '#3157ff' };

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image'));
    };
    img.src = url;
  });

// Luminance grid (0 = dark, 1 = light) of the square crop at n x n
const sample = (img, n, { cx, cy, zoom }) => {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const side = Math.min(w, h) / Math.max(1, zoom);
  const x = Math.min(w - side, Math.max(0, cx * w - side / 2));
  const y = Math.min(h - side, Math.max(0, cy * h - side / 2));
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, x, y, side, side, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data;
  const L = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) L[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;

  // Auto levels from the 3rd to the 97th percentile
  const sorted = Float32Array.from(L).sort();
  const lo = sorted[Math.floor(n * n * 0.03)];
  const hi = sorted[Math.floor(n * n * 0.97)];
  const span = Math.max(0.05, hi - lo);
  for (let i = 0; i < n * n; i++) {
    let v = Math.min(1, Math.max(0, (L[i] - lo) / span));
    // Fade to paper towards the edge of a circle
    const px = (i % n) / n - 0.5;
    const py = Math.floor(i / n) / n - 0.5;
    v += (1 - v) * smooth(0.3, 0.49, Math.hypot(px, py));
    L[i] = v;
  }
  return L;
};

const blur = (L, n) => {
  const o = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let s = 0;
      let k = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const xx = x + i;
          const yy = y + j;
          if (xx >= 0 && yy >= 0 && xx < n && yy < n) {
            s += L[yy * n + xx];
            k++;
          }
        }
      o[y * n + x] = s / k;
    }
  return o;
};

// Local contrast so features survive at low resolution
const sharpen = (L, n, k = 1.4) => {
  const b = blur(L, n);
  return L.map((v, i) => Math.min(1, Math.max(0, v + k * (v - b[i]))));
};

const poster = (g, img, size, crop, P) => {
  const L = blur(blur(sample(img, size, crop), size), size);
  const ink = hex(P.ink);
  const paper = hex(P.paper);
  const accent = hex(P.accent);
  const tones = [ink, accent, mix(accent, paper, 0.62), paper];
  const out = g.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const v = L[i];
      // Sobel edge strength
      let e = 0;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        const a = (dx, dy) => L[(y + dy) * size + x + dx];
        const gx = a(1, -1) + 2 * a(1, 0) + a(1, 1) - a(-1, -1) - 2 * a(-1, 0) - a(-1, 1);
        const gy = a(-1, 1) + 2 * a(0, 1) + a(1, 1) - a(-1, -1) - 2 * a(0, -1) - a(1, -1);
        e = Math.hypot(gx, gy);
      }
      const c = e > 0.42 && v < 0.92 ? ink : tones[v < 0.22 ? 0 : v < 0.48 ? 1 : v < 0.74 ? 2 : 3];
      out.data.set([c[0], c[1], c[2], 255], i * 4);
    }
  g.putImageData(out, 0, 0);
};

const halftone = (g, img, size, crop, P) => {
  const n = 58;
  const L = sharpen(sample(img, n, crop), n, 0.9);
  const cell = size / n;
  g.fillStyle = P.paper;
  g.fillRect(0, 0, size, size);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = L[y * n + x];
      const r = cell * 0.62 * Math.sqrt(1 - v);
      if (r < 0.35) continue;
      g.fillStyle = v < 0.3 ? P.ink : P.accent;
      g.beginPath();
      g.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, Math.PI * 2);
      g.fill();
    }
};

const RAMP = '@#%&$*+=~-:';
const ascii = (g, img, size, crop, P) => {
  const n = 34;
  const L = sharpen(sample(img, n, crop), n, 1.0);
  const cell = size / n;
  g.fillStyle = P.paper;
  g.fillRect(0, 0, size, size);
  g.font = `700 ${cell * 1.25}px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = L[y * n + x];
      if (Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) > 0.46) continue; // paper outside the circle
      const ch = RAMP[Math.round(Math.pow(v, 1.1) * (RAMP.length - 1))];
      g.fillStyle = v < 0.5 ? P.ink : P.accent;
      g.fillText(ch, (x + 0.5) * cell, (y + 0.5) * cell);
    }
};

const DRAW = { poster, halftone, ascii };

/** Draws the portrait into `canvas` (resized to size x size). */
export const drawPortrait = (canvas, img, { style = 'poster', cx = 0.5, cy = 0.5, zoom = 1, size = 360, palette = PALETTE } = {}) => {
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  (DRAW[style] || poster)(g, img, size, { cx, cy, zoom }, palette);
  return canvas;
};

/** The portrait as a small data URL for upload (webp where the browser can encode it). */
export const portraitDataUrl = (canvas) => {
  const webp = canvas.toDataURL('image/webp', 0.86);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/png');
};

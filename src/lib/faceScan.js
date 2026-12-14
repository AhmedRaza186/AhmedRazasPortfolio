/*
 * Reads a photo in the browser and turns it into 2D character settings:
 * face proportions from MediaPipe's face landmarks (model and wasm served from
 * this site, loaded only when someone uploads a photo), skin and hair colour
 * from the pixels, and a guess at beard and hair length. Nothing is uploaded.
 */
import { HAIR_COLORS, SHAPE } from './avatar';

let landmarker = null;
const getLandmarker = () => {
  landmarker ||= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
    const files = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
    return FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: '/mediapipe/face_landmarker.task', delegate: 'CPU' },
      runningMode: 'IMAGE',
      numFaces: 1,
    });
  })().catch((e) => {
    landmarker = null;
    throw e;
  });
  return landmarker;
};

// Landmark ids (MediaPipe face mesh)
const P = {
  top: 10, chin: 152, cheekL: 234, cheekR: 454, jawL: 172, jawR: 397,
  eyeLo: 33, eyeLi: 133, eyeRi: 362, eyeRo: 263, eyeLt: 159, eyeLb: 145, eyeRt: 386, eyeRb: 374,
  bridge: 168, noseTip: 1, mouthL: 61, mouthR: 291, lipTop: 0, lipBottom: 17, underNose: 2,
  cheekPtL: 50, cheekPtR: 280,
};

// Typical ratios for a front-facing face; 1.0 in the drawing
const BASE = { faceH: 1.08, jaw: 0.84, eyeGap: 0.44, eyeSize: 0.2, nose: 0.25, mouth: 0.37 };
const GAIN = 1.6; // drawings read better a little exaggerated

const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const clamp = (k, v) => Math.min(SHAPE[k].max, Math.max(SHAPE[k].min, v));
const around = (base, raw) => 1 + (raw / base - 1) * GAIN;

export const scanFace = async (img) => {
  const lm = await getLandmarker();
  const res = lm.detect(img);
  const pts = res.faceLandmarks?.[0];
  if (!pts) throw new Error("Couldn't find a face. Try a clear, front-facing photo.");

  // pixels at a working size
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const k = Math.min(1, 900 / Math.max(W, H));
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * k);
  cv.height = Math.round(H * k);
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, cv.width, cv.height);
  const data = g.getImageData(0, 0, cv.width, cv.height).data;

  // landmark coordinates in pixels of the working canvas
  const at = (i) => ({ x: pts[i].x * cv.width, y: pts[i].y * cv.height });
  const d = (a, b) => Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y);
  const faceW = d(P.cheekL, P.cheekR);
  const faceH = d(P.top, P.chin);
  const r = Math.max(2, Math.round(faceW * 0.035));
  const sample = (x, y) => {
    const sum = [0, 0, 0];
    let n = 0;
    for (let yy = Math.round(y - r); yy <= y + r; yy++)
      for (let xx = Math.round(x - r); xx <= x + r; xx++) {
        if (xx < 0 || yy < 0 || xx >= cv.width || yy >= cv.height) continue;
        const o = (yy * cv.width + xx) * 4;
        sum[0] += data[o];
        sum[1] += data[o + 1];
        sum[2] += data[o + 2];
        n++;
      }
    return n ? sum.map((v) => v / n) : null;
  };
  const mid = (a, b, t = 0.5) => ({ x: at(a).x + (at(b).x - at(a).x) * t, y: at(a).y + (at(b).y - at(a).y) * t });

  // proportions
  const eyeC = (o, i) => mid(o, i);
  const lc = eyeC(P.eyeLo, P.eyeLi);
  const rc = eyeC(P.eyeRo, P.eyeRi);
  const shape = {
    faceW: 1,
    faceH: around(BASE.faceH, faceH / faceW),
    jaw: SHAPE.jaw.def + (d(P.jawL, P.jawR) / faceW - BASE.jaw) * 2.5,
    eyeGap: around(BASE.eyeGap, Math.hypot(lc.x - rc.x, lc.y - rc.y) / faceW),
    eyeSize: around(BASE.eyeSize, ((d(P.eyeLo, P.eyeLi) + d(P.eyeRo, P.eyeRi)) / 2) / faceW),
    nose: around(BASE.nose, d(P.bridge, P.noseTip) / faceH),
    mouth: around(BASE.mouth, d(P.mouthL, P.mouthR) / faceW),
  };
  // a long face reads as narrow in the drawing
  shape.faceW = 1 - (shape.faceH - 1) * 0.6;
  for (const key of Object.keys(shape)) shape[key] = Math.round(clamp(key, shape[key]) * 100) / 100;

  // skin: the two cheeks
  const cheeks = [sample(at(P.cheekPtL).x, at(P.cheekPtL).y), sample(at(P.cheekPtR).x, at(P.cheekPtR).y)].filter(Boolean);
  const skin = cheeks.reduce((a, c) => a.map((v, i) => v + c[i] / cheeks.length), [0, 0, 0]);

  // beard: is the lower face clearly darker than the cheeks?
  const ratio = (p) => {
    const c = sample(p.x, p.y);
    return c ? lum(c) / Math.max(1, lum(skin)) : 1;
  };
  const chin = ratio(mid(P.lipBottom, P.chin, 0.55));
  const jaw = (ratio(mid(P.mouthL, P.jawL, 0.6)) + ratio(mid(P.mouthR, P.jawR, 0.6))) / 2;
  const lip = ratio(mid(P.underNose, P.lipTop, 0.5));
  const dark = (v) => v < 0.68;
  const shadow = (v) => v < 0.86;
  let beard = 'none';
  if (dark(jaw) && (dark(chin) || (shadow(chin) && dark(lip)))) beard = 'full';
  else if (dark(chin) && shadow(jaw)) beard = 'full';
  else if (dark(chin)) beard = 'goatee';
  else if (dark(lip)) beard = 'moustache';
  else if (shadow(chin) && shadow(jaw)) beard = 'stubble';

  // hair: above the forehead, higher up, and beside the jaw
  const top = at(P.top);
  // darkest of three spots above the hairline (skips a lit forehead)
  const up = (t) => [-0.18, 0, 0.18].map((dx) => sample(top.x + dx * faceW, top.y - faceH * t)).filter(Boolean).sort((a, b) => lum(a) - lum(b))[0] || null;
  const hairC = up(0.2);
  let hair = 'short';
  let hairColor = HAIR_COLORS[0];
  if (!hairC || dist(hairC, skin) < 38) {
    hair = 'none';
  } else {
    // photos light dark hair up; pull dark hair back toward its real shade
    hairColor = hex(hairC.map((v) => v * (lum(hairC) < 110 ? 0.6 : 0.9)));
    const high = up(0.42);
    if (high && dist(high, hairC) < 55 && dist(high, skin) > 38) hair = 'messy';
    const side = (i, dir) => sample(at(i).x + dir * faceW * 0.12, at(P.chin).y - faceH * 0.1);
    const sl = side(P.cheekL, -1);
    const sr = side(P.cheekR, 1);
    if (sl && sr && dist(sl, hairC) < 45 && dist(sr, hairC) < 45) hair = 'long';
  }

  return { skin: hex(skin), hair, hairColor, beard, ...shape };
};

// Start loading the model ahead of time (e.g. when the builder opens)
export const warmFaceScan = () => {
  getLandmarker().catch(() => {});
};

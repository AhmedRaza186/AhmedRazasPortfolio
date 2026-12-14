/*
 * 2D character: a flat SVG bust built from a small config (hair, beard,
 * glasses, shirt, colours). avatarSvg() returns markup; Avatar2D animates it.
 * Every value is checked against these lists or a #rrggbb pattern, so the
 * markup never carries anything else. The backend keeps a copy of the lists.
 */

export const SKIN = ['#f6d7c3', '#eebb99', '#d9a07a', '#c68b62', '#9d6643', '#6b4430'];
export const HAIR_COLORS = ['#1b1714', '#3b2a20', '#6a4528', '#a0522d', '#d8b26e', '#9a9a9a', '#1f2c4a', '#7a2e3a'];
export const SHIRT_COLORS = ['#1f2c4a', '#141416', '#3157ff', '#2f6f4f', '#b23a3a', '#e8e2d4', '#d9a441'];
export const BGS = ['#efe9dc', '#dfe6ff', '#dcebdc', '#f6dccb', '#dedede'];
export const HAIR = [
  { id: 'short', label: 'Short' },
  { id: 'messy', label: 'Quiff' },
  { id: 'curly', label: 'Curly' },
  { id: 'long', label: 'Long' },
  { id: 'bun', label: 'Bun' },
  { id: 'buzz', label: 'Buzz' },
  { id: 'hijab', label: 'Hijab' },
  { id: 'none', label: 'Bald' },
];
export const BEARD = [
  { id: 'none', label: 'None' },
  { id: 'stubble', label: 'Stubble' },
  { id: 'full', label: 'Full' },
  { id: 'goatee', label: 'Goatee' },
  { id: 'moustache', label: 'Moustache' },
];
export const GLASSES = [
  { id: 'none', label: 'None' },
  { id: 'round', label: 'Round' },
  { id: 'square', label: 'Square' },
];
export const SHIRT = [
  { id: 'tee', label: 'Tee' },
  { id: 'polo', label: 'Polo' },
  { id: 'hoodie', label: 'Hoodie' },
];

export const DEFAULT_AVATAR = { skin: '#d9a07a', hair: 'short', hairColor: '#3b2a20', beard: 'none', glasses: 'none', shirt: 'tee', shirtColor: '#3157ff', bg: '#dfe6ff' };
// From the face scan of my own photo, plus my navy polo
export const MY_AVATAR = { skin: '#d7a68d', hair: 'messy', hairColor: '#352c2d', beard: 'full', glasses: 'none', shirt: 'polo', shirtColor: '#1f2c4a', bg: '#efe9dc', faceW: 1, faceH: 0.99, jaw: 0.67, eyeGap: 1.02, eyeSize: 0.95, nose: 0.95, mouth: 1 };

const HEX = /^#[0-9a-f]{6}$/i;
const ids = (list) => list.map((o) => o.id);

/** A clean config: unknown keys dropped, bad values replaced by the default. */
export const normalizeAvatar = (a) => {
  const o = a && typeof a === 'object' ? a : {};
  const pick = (k, list) => (ids(list).includes(o[k]) ? o[k] : DEFAULT_AVATAR[k]);
  const col = (k) => (typeof o[k] === 'string' && HEX.test(o[k]) ? o[k].toLowerCase() : DEFAULT_AVATAR[k]);
  const shape = Object.fromEntries(Object.keys(SHAPE).map((k) => [k, num(o[k], k)]));
  return { skin: col('skin'), hair: pick('hair', HAIR), hairColor: col('hairColor'), beard: pick('beard', BEARD), glasses: pick('glasses', GLASSES), shirt: pick('shirt', SHIRT), shirtColor: col('shirtColor'), bg: col('bg'), ...shape };
};

// Darken (f > 0) or lighten (f < 0) a #rrggbb colour
export const shade = (hex, f) => {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const t = f < 0 ? 255 : 0;
  const k = Math.abs(f);
  return `#${n.map((v) => Math.round(v + (t - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

// Face proportions, 1 = the drawn default. Ranges are mirrored on the backend.
export const SHAPE = {
  faceW: { min: 0.86, max: 1.14, label: 'Face width' },
  faceH: { min: 0.9, max: 1.12, label: 'Face length' },
  jaw: { min: 0.35, max: 0.85, label: 'Jaw', def: 0.61 },
  eyeGap: { min: 0.86, max: 1.14, label: 'Eye spacing' },
  eyeSize: { min: 0.8, max: 1.25, label: 'Eye size' },
  nose: { min: 0.8, max: 1.3, label: 'Nose' },
  mouth: { min: 0.8, max: 1.25, label: 'Mouth' },
};
const num = (v, k) => {
  const r = SHAPE[k];
  const n = typeof v === 'number' && Number.isFinite(v) ? v : r.def ?? 1;
  return Math.round(Math.min(r.max, Math.max(r.min, n)) * 100) / 100;
};

const HAIR_FRONT = {
  short: 'M62 96 C58 60 76 40 100 40 C126 40 142 60 138 96 C136 84 132 74 126 68 C112 73 88 73 74 68 C68 74 64 84 62 96 Z',
  messy: 'M60 96 C53 72 58 44 80 34 C86 23 104 20 115 27 C130 24 144 37 141 54 C147 67 143 84 140 96 C138 85 134 77 128 71 C124 77 116 75 112 67 C104 75 90 73 86 65 C80 73 72 77 67 75 C64 81 62 88 60 96 Z',
  long: 'M62 98 C58 60 76 40 100 40 C126 40 142 60 138 98 C132 78 118 64 94 62 C80 66 70 80 62 98 Z',
  bun: 'M62 96 C58 60 76 40 100 40 C126 40 142 60 138 96 C136 84 132 74 126 68 C112 73 88 73 74 68 C68 74 64 84 62 96 Z',
  buzz: 'M64 88 C62 60 78 44 100 44 C122 44 138 60 136 88 C130 73 118 65 100 65 C82 65 70 73 64 88 Z',
};
const CURLS = [[66, 74, 10], [72, 58, 11], [85, 47, 12], [100, 43, 12], [115, 47, 12], [128, 58, 11], [134, 74, 10], [92, 58, 9], [110, 58, 9]];
const f1 = (n) => Math.round(n * 10) / 10;

/** The character as an SVG string. Classes av-head, av-eyes, av-pupils and av-body are animated by Avatar2D. */
export const avatarSvg = (config, label = '2D character') => {
  const c = normalizeAvatar(config);
  const skinShade = shade(c.skin, 0.14);
  const line = shade(c.skin, 0.32);
  const brow = c.hair === 'hijab' || c.hair === 'none' ? '#2a1d17' : shade(c.hairColor, 0.15);
  const shirtDark = shade(c.shirtColor, 0.22);
  const shirtLight = shade(c.shirtColor, -0.14);

  // geometry from the face proportions
  const hw = 36 * c.faceW; // half face width
  const L = f1(100 - hw);
  const R = f1(100 + hw);
  const bottom = f1(92 + 51 * c.faceH);
  const jx = hw * c.jaw;
  const ex = 15 * c.eyeGap; // eye offset from the centre line
  const es = c.eyeSize;
  const ey = 97;
  const mouthY = f1(126 + (c.faceH - 1) * 30);
  const mw = 9 * c.mouth;
  const noseEnd = f1(98 + 15 * c.nose);
  const sx = (cx) => `translate(${cx} 0) scale(${c.faceW} 1) translate(${-cx} 0)`;
  const p = [];

  p.push(`<rect width="200" height="200" fill="${c.bg}"/>`);
  p.push('<g class="av-body">');
  if (c.hair === 'long') p.push(`<path transform="${sx(100)}" d="M55 96 C53 56 76 36 100 36 C124 36 147 56 145 96 L151 170 Q128 178 116 160 L114 132 L86 132 L84 160 Q72 178 49 170 Z" fill="${shade(c.hairColor, 0.12)}"/>`);
  if (c.shirt === 'hoodie') p.push(`<path d="M58 156 C58 128 78 116 100 116 C122 116 142 128 142 156 Z" fill="${shirtDark}"/>`);
  p.push(`<path d="M86 114 L86 146 Q100 156 114 146 L114 114 Z" fill="${skinShade}"/>`);
  p.push(`<path d="M22 200 C24 168 50 150 86 144 Q100 153 114 144 C150 150 176 168 178 200 Z" fill="${c.shirtColor}"/>`);
  if (c.shirt === 'tee') p.push(`<path d="M85 144 Q100 160 115 144" fill="none" stroke="${shirtDark}" stroke-width="3" stroke-linecap="round"/>`);
  if (c.shirt === 'polo') {
    p.push(`<path d="M84 141 L100 160 L91 168 L77 150 Z" fill="${shirtLight}"/><path d="M116 141 L100 160 L109 168 L123 150 Z" fill="${shirtLight}"/>`);
    p.push(`<path d="M100 160 L100 186" stroke="${shirtDark}" stroke-width="2"/><circle cx="100" cy="171" r="1.6" fill="${shirtLight}"/><circle cx="100" cy="180" r="1.6" fill="${shirtLight}"/>`);
    p.push('<path d="M34 184 L50 166 M40 190 L56 172 M166 184 L150 166 M160 190 L144 172" stroke="#d9a441" stroke-width="3.5"/>');
  }
  if (c.shirt === 'hoodie') p.push(`<path d="M76 147 Q100 174 124 147" fill="none" stroke="${shirtDark}" stroke-width="4" stroke-linecap="round"/><path d="M93 160 L91 184 M107 160 L109 184" stroke="${shirtLight}" stroke-width="2.4" stroke-linecap="round"/>`);

  p.push('<g class="av-head">');
  if (c.hair === 'hijab') p.push(`<path transform="${sx(100)}" d="M50 104 C46 56 72 32 100 32 C128 32 154 56 150 104 C150 134 160 162 184 200 L16 200 C40 162 50 134 50 104 Z" fill="${c.hairColor}"/>`);
  else p.push(`<ellipse cx="${L}" cy="100" rx="7" ry="10" fill="${skinShade}"/><ellipse cx="${R}" cy="100" rx="7" ry="10" fill="${skinShade}"/>`);
  if (c.hair === 'bun') p.push(`<circle cx="100" cy="30" r="15" fill="${c.hairColor}"/>`);
  p.push(`<path d="M${L} 92 C${L} 60 ${f1(100 - hw * 0.44)} 46 100 46 C${f1(100 + hw * 0.44)} 46 ${R} 60 ${R} 92 C${R} 123 ${f1(100 + jx)} ${bottom} 100 ${bottom} C${f1(100 - jx)} ${bottom} ${L} 123 ${L} 92 Z" fill="${c.skin}"/>`);
  p.push(`<circle cx="${f1(100 - 24 * c.faceW)}" cy="113" r="6" fill="#e0806a" opacity="0.18"/><circle cx="${f1(100 + 24 * c.faceW)}" cy="113" r="6" fill="#e0806a" opacity="0.18"/>`);

  // beard sits under the mouth; it follows the jaw
  const beardBottom = f1(bottom + 7);
  if (c.beard === 'full') p.push(`<path d="M${L} 100 C${f1(L - 1)} 130 ${f1(100 - jx - 4)} ${beardBottom} 100 ${beardBottom} C${f1(100 + jx + 4)} ${beardBottom} ${f1(R + 1)} 130 ${R} 100 C${f1(R - 3)} 113 ${f1(R - 9)} ${f1(mouthY - 6)} ${f1(100 + 17)} ${f1(mouthY - 5)} C110 ${f1(mouthY - 11)} 90 ${f1(mouthY - 11)} 83 ${f1(mouthY - 5)} C${f1(L + 9)} ${f1(mouthY - 6)} ${f1(L + 3)} 113 ${L} 100 Z" fill="${c.hairColor}"/>`);
  if (c.beard === 'stubble') p.push(`<path d="M${L} 100 C${L} 124 ${f1(100 - jx)} ${bottom} 100 ${bottom} C${f1(100 + jx)} ${bottom} ${R} 124 ${R} 100 C${f1(R - 4)} 112 ${f1(R - 10)} ${f1(mouthY - 7)} 117 ${f1(mouthY - 6)} C110 ${f1(mouthY - 11)} 90 ${f1(mouthY - 11)} 83 ${f1(mouthY - 6)} C${f1(L + 10)} ${f1(mouthY - 7)} ${f1(L + 4)} 112 ${L} 100 Z" fill="${c.hairColor}" opacity="0.3"/>`);
  if (c.beard === 'goatee') p.push(`<path d="M90 ${f1(mouthY + 3)} Q100 ${f1(mouthY - 2)} 110 ${f1(mouthY + 3)} L108 ${f1(bottom)} Q100 ${f1(bottom + 7)} 92 ${f1(bottom)} Z" fill="${c.hairColor}"/>`);
  if (c.beard === 'full' || c.beard === 'goatee' || c.beard === 'moustache') p.push(`<path d="M${f1(100 - mw - 6)} ${f1(mouthY - 5)} C${f1(100 - mw)} ${f1(mouthY - 13)} ${f1(100 + mw)} ${f1(mouthY - 13)} ${f1(100 + mw + 6)} ${f1(mouthY - 5)} C${f1(100 + mw)} ${f1(mouthY - 8)} ${f1(100 - mw)} ${f1(mouthY - 8)} ${f1(100 - mw - 6)} ${f1(mouthY - 5)} Z" fill="${c.hairColor}"/>`);
  p.push(c.beard === 'full'
    ? `<path d="M${f1(100 - mw + 1)} ${mouthY} Q100 ${f1(mouthY + 7)} ${f1(100 + mw - 1)} ${mouthY} Q100 ${f1(mouthY + 3)} ${f1(100 - mw + 1)} ${mouthY} Z" fill="#c9776a"/>`
    : `<path d="M${f1(100 - mw)} ${mouthY} Q100 ${f1(mouthY + 7)} ${f1(100 + mw)} ${mouthY}" fill="none" stroke="${shade(c.skin, 0.5)}" stroke-width="2.6" stroke-linecap="round"/>`);
  p.push(`<path d="M100 98 Q95 ${f1(noseEnd - 3)} 99 ${noseEnd} Q102 ${f1(noseEnd + 1)} 104 ${f1(noseEnd - 1)}" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`);

  const lx = f1(100 - ex);
  const rx = f1(100 + ex);
  p.push('<g class="av-eyes" style="transform-box:fill-box;transform-origin:center">');
  p.push(`<ellipse cx="${lx}" cy="${ey}" rx="${f1(6.6 * es)}" ry="${f1(5.6 * es)}" fill="#fff"/><ellipse cx="${rx}" cy="${ey}" rx="${f1(6.6 * es)}" ry="${f1(5.6 * es)}" fill="#fff"/>`);
  p.push(`<g class="av-pupils"><circle cx="${lx}" cy="${ey}" r="${f1(3.5 * es)}" fill="#2a1d17"/><circle cx="${rx}" cy="${ey}" r="${f1(3.5 * es)}" fill="#2a1d17"/><circle cx="${f1(lx + 1.3)}" cy="95.7" r="1.1" fill="#fff"/><circle cx="${f1(rx + 1.3)}" cy="95.7" r="1.1" fill="#fff"/></g>`);
  p.push('</g>');

  if (HAIR_FRONT[c.hair]) p.push(`<path transform="${sx(100)}" d="${HAIR_FRONT[c.hair]}" fill="${c.hairColor}"${c.hair === 'buzz' ? ' opacity="0.85"' : ''}/>`);
  if (c.hair === 'curly') p.push(`<g transform="${sx(100)}"><path d="${HAIR_FRONT.short}" fill="${c.hairColor}"/>${CURLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.hairColor}"/>`).join('')}</g>`);
  if (c.hair === 'hijab') p.push(`<path transform="${sx(100)}" d="M63 102 C60 66 78 49 100 49 C122 49 140 66 137 102" fill="none" stroke="${shade(c.hairColor, 0.2)}" stroke-width="5" stroke-linecap="round"/>`);
  const by = f1(ey - 11 - 2 * (es - 1));
  p.push(`<path d="M${f1(lx - 8)} ${f1(by + 1)} Q${lx} ${f1(by - 4)} ${f1(lx + 8)} ${by} M${f1(rx - 8)} ${by} Q${rx} ${f1(by - 4)} ${f1(rx + 8)} ${f1(by + 1)}" fill="none" stroke="${brow}" stroke-width="3.2" stroke-linecap="round"/>`);

  const gr = 10.5 * Math.max(1, es * 0.95);
  if (c.glasses === 'round') p.push(`<g fill="none" stroke="#1b1714" stroke-width="2.4"><circle cx="${lx}" cy="${ey}" r="${f1(gr)}"/><circle cx="${rx}" cy="${ey}" r="${f1(gr)}"/><path d="M${f1(lx + gr)} 96 Q100 93 ${f1(rx - gr)} 96 M${f1(lx - gr)} 95 L${f1(L + 1)} 92 M${f1(rx + gr)} 95 L${f1(R - 1)} 92"/></g>`);
  if (c.glasses === 'square') p.push(`<g fill="none" stroke="#1b1714" stroke-width="2.4"><rect x="${f1(lx - 12)}" y="88" width="24" height="17" rx="4"/><rect x="${f1(rx - 12)}" y="88" width="24" height="17" rx="4"/><path d="M${f1(lx + 12)} 95 Q100 93 ${f1(rx - 12)} 95 M${f1(lx - 12)} 94 L${f1(L + 1)} 92 M${f1(rx + 12)} 94 L${f1(R - 1)} 92"/></g>`);
  p.push('</g></g>');

  const safe = String(label).replace(/[<>&"]/g, '');
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safe}" width="100%" height="100%" style="display:block">${p.join('')}</svg>`;
};

/** Average colour of a small square of an image, as #rrggbb. */
export const sampleColor = (img, nx, ny) => {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const s = Math.max(3, Math.round(Math.min(w, h) * 0.012));
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, Math.max(0, nx * w - s / 2), Math.max(0, ny * h - s / 2), s, s, 0, 0, s, s);
  const d = g.getImageData(0, 0, s, s).data;
  const sum = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
  const n = d.length / 4;
  return `#${sum.map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('')}`;
};

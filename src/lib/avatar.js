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
export const MY_AVATAR = { skin: '#d9a07a', hair: 'messy', hairColor: '#1b1714', beard: 'full', glasses: 'none', shirt: 'polo', shirtColor: '#1f2c4a', bg: '#efe9dc' };

const HEX = /^#[0-9a-f]{6}$/i;
const ids = (list) => list.map((o) => o.id);

/** A clean config: unknown keys dropped, bad values replaced by the default. */
export const normalizeAvatar = (a) => {
  const o = a && typeof a === 'object' ? a : {};
  const pick = (k, list) => (ids(list).includes(o[k]) ? o[k] : DEFAULT_AVATAR[k]);
  const col = (k) => (typeof o[k] === 'string' && HEX.test(o[k]) ? o[k].toLowerCase() : DEFAULT_AVATAR[k]);
  return { skin: col('skin'), hair: pick('hair', HAIR), hairColor: col('hairColor'), beard: pick('beard', BEARD), glasses: pick('glasses', GLASSES), shirt: pick('shirt', SHIRT), shirtColor: col('shirtColor'), bg: col('bg') };
};

// Darken (f > 0) or lighten (f < 0) a #rrggbb colour
export const shade = (hex, f) => {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const t = f < 0 ? 255 : 0;
  const k = Math.abs(f);
  return `#${n.map((v) => Math.round(v + (t - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

const HAIR_FRONT = {
  short: 'M62 96 C58 60 76 40 100 40 C126 40 142 60 138 96 C136 84 132 74 126 68 C112 73 88 73 74 68 C68 74 64 84 62 96 Z',
  messy: 'M60 96 C53 72 58 44 80 34 C86 23 104 20 115 27 C130 24 144 37 141 54 C147 67 143 84 140 96 C138 85 134 77 128 71 C124 77 116 75 112 67 C104 75 90 73 86 65 C80 73 72 77 67 75 C64 81 62 88 60 96 Z',
  long: 'M62 98 C58 60 76 40 100 40 C126 40 142 60 138 98 C132 78 118 64 94 62 C80 66 70 80 62 98 Z',
  bun: 'M62 96 C58 60 76 40 100 40 C126 40 142 60 138 96 C136 84 132 74 126 68 C112 73 88 73 74 68 C68 74 64 84 62 96 Z',
  buzz: 'M64 88 C62 60 78 44 100 44 C122 44 138 60 136 88 C130 73 118 65 100 65 C82 65 70 73 64 88 Z',
};
const CURLS = [[66, 74, 10], [72, 58, 11], [85, 47, 12], [100, 43, 12], [115, 47, 12], [128, 58, 11], [134, 74, 10], [92, 58, 9], [110, 58, 9]];
const FULL_BEARD = 'M64 100 C63 130 80 150 100 150 C120 150 137 130 136 100 C133 113 127 120 117 121 C110 115 90 115 83 121 C73 120 67 113 64 100 Z';
const MOUSTACHE = 'M85 121 C90 113 110 113 115 121 C109 118 91 118 85 121 Z';

/** The character as an SVG string. Classes av-head, av-eyes, av-pupils and av-body are animated by Avatar2D. */
export const avatarSvg = (config, label = '2D character') => {
  const c = normalizeAvatar(config);
  const skinShade = shade(c.skin, 0.14);
  const line = shade(c.skin, 0.32);
  const brow = c.hair === 'hijab' || c.hair === 'none' ? '#2a1d17' : shade(c.hairColor, 0.15);
  const shirtDark = shade(c.shirtColor, 0.22);
  const shirtLight = shade(c.shirtColor, -0.14);
  const p = [];

  p.push(`<rect width="200" height="200" fill="${c.bg}"/>`);
  p.push('<g class="av-body">');
  if (c.hair === 'long') p.push(`<path d="M55 96 C53 56 76 36 100 36 C124 36 147 56 145 96 L151 170 Q128 178 116 160 L114 132 L86 132 L84 160 Q72 178 49 170 Z" fill="${shade(c.hairColor, 0.12)}"/>`);
  if (c.shirt === 'hoodie') p.push(`<path d="M58 156 C58 128 78 116 100 116 C122 116 142 128 142 156 Z" fill="${shirtDark}"/>`);
  p.push(`<path d="M86 114 L86 146 Q100 156 114 146 L114 114 Z" fill="${skinShade}"/>`);
  p.push(`<path d="M22 200 C24 168 50 150 86 144 Q100 153 114 144 C150 150 176 168 178 200 Z" fill="${c.shirtColor}"/>`);
  if (c.shirt === 'tee') p.push(`<path d="M85 144 Q100 160 115 144" fill="none" stroke="${shirtDark}" stroke-width="3" stroke-linecap="round"/>`);
  if (c.shirt === 'polo') {
    p.push(`<path d="M84 141 L100 160 L91 168 L77 150 Z" fill="${shirtLight}"/><path d="M116 141 L100 160 L109 168 L123 150 Z" fill="${shirtLight}"/>`);
    p.push(`<path d="M100 160 L100 186" stroke="${shirtDark}" stroke-width="2"/><circle cx="100" cy="171" r="1.6" fill="${shirtLight}"/><circle cx="100" cy="180" r="1.6" fill="${shirtLight}"/>`);
    p.push(`<path d="M34 184 L50 166 M40 190 L56 172 M166 184 L150 166 M160 190 L144 172" stroke="#d9a441" stroke-width="3.5"/>`);
  }
  if (c.shirt === 'hoodie') p.push(`<path d="M76 147 Q100 174 124 147" fill="none" stroke="${shirtDark}" stroke-width="4" stroke-linecap="round"/><path d="M93 160 L91 184 M107 160 L109 184" stroke="${shirtLight}" stroke-width="2.4" stroke-linecap="round"/>`);

  p.push('<g class="av-head">');
  if (c.hair === 'hijab') p.push(`<path d="M50 104 C46 56 72 32 100 32 C128 32 154 56 150 104 C150 134 160 162 184 200 L16 200 C40 162 50 134 50 104 Z" fill="${c.hairColor}"/>`);
  else p.push(`<ellipse cx="64" cy="100" rx="7" ry="10" fill="${skinShade}"/><ellipse cx="136" cy="100" rx="7" ry="10" fill="${skinShade}"/>`);
  if (c.hair === 'bun') p.push(`<circle cx="100" cy="30" r="15" fill="${c.hairColor}"/>`);
  p.push(`<path d="M64 92 C64 60 80 46 100 46 C120 46 136 60 136 92 C136 123 122 143 100 143 C78 143 64 123 64 92 Z" fill="${c.skin}"/>`);
  p.push('<circle cx="76" cy="113" r="6" fill="#e0806a" opacity="0.18"/><circle cx="124" cy="113" r="6" fill="#e0806a" opacity="0.18"/>');

  // beard sits under the mouth
  if (c.beard === 'full') p.push(`<path d="${FULL_BEARD}" fill="${c.hairColor}"/>`);
  if (c.beard === 'stubble') p.push(`<path d="M64 100 C64 124 78 143 100 143 C122 143 136 124 136 100 C132 112 126 119 117 120 C110 115 90 115 83 120 C74 119 68 112 64 100 Z" fill="${c.hairColor}" opacity="0.3"/>`);
  if (c.beard === 'goatee') p.push(`<path d="M90 129 Q100 124 110 129 L108 143 Q100 150 92 143 Z" fill="${c.hairColor}"/>`);
  if (c.beard === 'full' || c.beard === 'goatee' || c.beard === 'moustache') p.push(`<path d="${MOUSTACHE}" fill="${c.hairColor}"/>`);
  p.push(c.beard === 'full'
    ? '<path d="M92 126 Q100 133 108 126 Q100 129 92 126 Z" fill="#c9776a"/>'
    : `<path d="M91 126 Q100 133 109 126" fill="none" stroke="${shade(c.skin, 0.5)}" stroke-width="2.6" stroke-linecap="round"/>`);
  p.push(`<path d="M100 98 Q95 110 99 113 Q102 114 104 112" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`);

  p.push('<g class="av-eyes" style="transform-box:fill-box;transform-origin:center">');
  p.push('<ellipse cx="85" cy="97" rx="6.6" ry="5.6" fill="#fff"/><ellipse cx="115" cy="97" rx="6.6" ry="5.6" fill="#fff"/>');
  p.push('<g class="av-pupils"><circle cx="85" cy="97" r="3.5" fill="#2a1d17"/><circle cx="115" cy="97" r="3.5" fill="#2a1d17"/><circle cx="86.3" cy="95.7" r="1.1" fill="#fff"/><circle cx="116.3" cy="95.7" r="1.1" fill="#fff"/></g>');
  p.push('</g>');

  if (HAIR_FRONT[c.hair]) p.push(`<path d="${HAIR_FRONT[c.hair]}" fill="${c.hairColor}"${c.hair === 'buzz' ? ' opacity="0.85"' : ''}/>`);
  if (c.hair === 'curly') p.push(`<path d="${HAIR_FRONT.short}" fill="${c.hairColor}"/>` + CURLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.hairColor}"/>`).join(''));
  if (c.hair === 'hijab') p.push(`<path d="M63 102 C60 66 78 49 100 49 C122 49 140 66 137 102" fill="none" stroke="${shade(c.hairColor, 0.2)}" stroke-width="5" stroke-linecap="round"/>`);
  p.push(`<path d="M77 86 Q85 81 93 85 M107 85 Q115 81 123 86" fill="none" stroke="${brow}" stroke-width="3.2" stroke-linecap="round"/>`);

  if (c.glasses === 'round') p.push('<g fill="none" stroke="#1b1714" stroke-width="2.4"><circle cx="85" cy="97" r="10.5"/><circle cx="115" cy="97" r="10.5"/><path d="M95.5 96 Q100 93 104.5 96 M74.5 95 L65 92 M125.5 95 L135 92"/></g>');
  if (c.glasses === 'square') p.push('<g fill="none" stroke="#1b1714" stroke-width="2.4"><rect x="73" y="88" width="24" height="17" rx="4"/><rect x="103" y="88" width="24" height="17" rx="4"/><path d="M97 95 Q100 93 103 95 M73 94 L65 92 M127 94 L135 92"/></g>');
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

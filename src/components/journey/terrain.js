/* The mountain in profile. World units: x to the right, y up. */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
export const noise = (x) => {
  const i = Math.floor(x);
  const f = x - i;
  return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f));
};

export const START_X = 60;
export const END_X = 4900; // where he is today
export const CAMP_X = [300, 1300, 2350, 3400, 4450];
const RISE = [0, 470, 1000, 1570, 2160];
const LEDGE = 120;
const TOP = 2330;
export const PEAK = { x: 6020, y: TOP + 1500 };

// Flat ledges at the camps, slopes between them, then the unclimbed wall up to the peak
const PTS = [[-4000, -700], [-1400, -260], [-300, -60], [60, -14]];
CAMP_X.forEach((x, i) => PTS.push([x - LEDGE, RISE[i]], [x + LEDGE, RISE[i] + 8]));
PTS.push(
  [END_X, TOP], [5060, TOP + 60], [5230, TOP + 330], [5400, TOP + 560], [5520, TOP + 640], [5700, TOP + 1010], [5860, TOP + 1190],
  [5960, TOP + 1420], [PEAK.x, PEAK.y], [6110, TOP + 1330], [6300, TOP + 1130], [6500, TOP + 760], [7000, TOP + 300], [9000, -200],
);

export const ground = (x) => {
  let i = 0;
  while (i < PTS.length - 2 && x > PTS[i + 1][0]) i++;
  const [x0, y0] = PTS[i];
  const [x1, y1] = PTS[i + 1];
  const t = clamp((x - x0) / (x1 - x0));
  const y = lerp(y0, y1, 0.65 * t + 0.35 * t * t * (3 - 2 * t));
  // Rough on the slopes, level at the camps and at the very peak
  let rough = smooth(0, 60, Math.abs(x - PEAK.x));
  CAMP_X.forEach((c) => {
    rough = Math.min(rough, smooth(LEDGE - 20, LEDGE + 90, Math.abs(x - c)));
  });
  return y + rough * ((noise(x / 120) - 0.5) * 34 + (noise(x / 34 + 9) - 0.5) * 9);
};

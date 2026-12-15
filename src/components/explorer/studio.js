/*
 * SAMPLE. The room next door, where Ahmed records his introduction. The green screen, lights and
 * camera are the set; the bed and shelf only stand in until his real room is modelled from photos.
 */
export const GREEN = '#1faa4e';
export const SPLIT = -58; // x of the wall between the two rooms
export const STAGE = -88; // x of the mark he stands on
export const MARK_Z = 1.6;
export const SHEET = { w: 17.4, h: 19, y: 10.1, z: -2.6 };

const DARK = '#1c1f29';
const METAL = '#3b404d';

export const studioSet = (k, wallZ) => {
  k.box(1.2, 60, 11, '#f4eee1', SPLIT - STAGE, 30, wallZ + 5.5, 0.05);
  k.box(72, 1.1, 0.3, '#f8f4ea', -7, 0.55, wallZ + 0.17, 0.05);
  // backdrop: posts, feet, clips, cross bar
  [-1, 1].forEach((d) => {
    k.tube(0.16, 0.16, 20, METAL, d * 9.3, 10, SHEET.z - 0.1);
    [-1, 1].forEach((e) => k.tube(0.12, 0.12, 2.6, METAL, d * 9.3, 0.6, SHEET.z - 0.1 + e, e * 1.15));
    for (let i = 0; i < 2; i++) k.box(0.4, 0.5, 0.35, '#e8603c', d * (3 + i * 4.6), SHEET.y + SHEET.h / 2, SHEET.z + 0.05, 0.06);
  });
  k.tube(0.16, 0.16, 19, METAL, 0, 19.8, SHEET.z - 0.1, 0, 0, Math.PI / 2);
  // lights on stands
  [-1, 1].forEach((d) => {
    const x = d * 13;
    k.tube(0.14, 0.14, 11, METAL, x, 5.6, 4.4);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      k.tube(0.1, 0.1, 3, METAL, x + Math.cos(a) * 1.1, 0.9, 4.4 + Math.sin(a) * 1.1, -Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95);
    }
    k.box(4.6, 4.6, 1.2, DARK, x, 12.6, 4.4, 0.3, 0.12, d * -0.75);
  });
  // bed
  k.box(9, 1.6, 13, '#a8713f', -24, 1.5, 3.4, 0.2);
  k.box(8.6, 1.6, 12.6, '#f4eee1', -24, 3, 3.4, 0.5);
  k.box(8.8, 1, 8.6, '#33628f', -24, 3.6, 5.6, 0.4);
  k.box(6, 1.1, 2.6, '#fffaf0', -24, 4.2, -1.2, 0.5);
  k.box(9.4, 6.5, 0.6, '#a8713f', -24, 3.3, -3.4, 0.2);
  // shelf
  k.box(8, 0.4, 2.4, '#c98f58', 21.5, 13, wallZ + 1.3, 0.06);
  [['#3157ff', 2.6], ['#e8603c', 2.2], ['#f0b323', 2.8], ['#3f7d55', 2.4]].forEach(([c, h], i) => k.box(0.6, h, 1.7, c, 18.8 + i * 0.66, 13.2 + h / 2, wallZ + 1.3, 0.05));
  k.tube(0.7, 0.55, 1.1, '#e8603c', 23.8, 13.75, wallZ + 1.3);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    k.leaf(0.6, 0.4, 1.6, 0.16, i % 2 ? '#3f7d55' : '#569a6a', 23.8 + Math.cos(a) * 0.5, 15 + (i % 3) * 0.25, wallZ + 1.3 + Math.sin(a) * 0.4, a, 0.6);
  }
};

/* The camera filming him, seen from behind. Origin on the floor under it; it looks down -z. */
export const CAM_Y = 10.4;
export const filmCamera = (k) => {
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.52;
    k.tube(0.14, 0.1, 9.8, METAL, Math.cos(a) * 1.45, 4.75, Math.sin(a) * 1.45, -Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3);
  }
  k.tube(0.4, 0.4, 0.5, METAL, 0, 9.5, 0);
  k.box(2, 1.4, 1, DARK, 0, CAM_Y, 0, 0.14);
  k.box(0.8, 0.4, 0.7, DARK, 0, CAM_Y + 0.85, 0, 0.1);
  k.tube(0.52, 0.58, 1.5, '#0f1117', 0, CAM_Y, -1.1, Math.PI / 2);
  k.box(1.5, 1, 0.08, '#0f1117', -1.75, CAM_Y + 0.05, 0.3, 0.04);
};

/** What its little screen shows: green, and him in the middle of it. */
export const paintMonitor = (g, w, h) => {
  const blob = (color, x, y, rx, ry) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(w * x, h * y, w * rx, h * ry, 0, 0, 7);
    g.fill();
  };
  g.fillStyle = GREEN;
  g.fillRect(0, 0, w, h);
  blob('#263b78', 0.5, 0.98, 0.2, 0.42);
  blob('#231b19', 0.5, 0.36, 0.1, 0.22);
  blob('#dfa680', 0.5, 0.33, 0.08, 0.12);
};

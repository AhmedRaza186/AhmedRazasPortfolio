/* One glowing object per chapter, drawn with the ground at 0,0 and y down. About 100 units tall. */
const box = (g, x, y, w, h, r, color) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const line = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};

// Design: a painting on an easel
const easel = (g) => {
  line(g, '#5a3a22', 4, [-26, 0], [-6, -104]);
  line(g, '#5a3a22', 4, [26, 0], [6, -104]);
  line(g, '#3f2817', 3, [0, -100], [6, -2]);
  box(g, -38, -94, 76, 58, 2, '#fff3dc');
  box(g, -34, -90, 68, 50, 1, '#ffd9a0');
  g.fillStyle = '#e8603c';
  g.beginPath();
  g.arc(14, -72, 10, 0, 7);
  g.fill();
  g.fillStyle = '#2f55ff';
  g.beginPath();
  g.moveTo(-34, -40);
  g.lineTo(-14, -72);
  g.lineTo(2, -52);
  g.lineTo(12, -62);
  g.lineTo(34, -40);
  g.fill();
  box(g, -42, -37, 84, 5, 2, '#6d472b');
};

// Experiment: an arcade machine
const arcade = (g, t) => {
  box(g, -29, -106, 58, 106, 4, '#2b1d4f');
  box(g, -29, -106, 58, 18, 4, '#ff4f9a');
  box(g, -20, -100, 40, 6, 2, '#ffe1ef');
  box(g, -23, -84, 46, 36, 2, '#0a1030');
  const px = ['#4ff0d0', '#ffd24f', '#ff4f9a'];
  for (let i = 0; i < 9; i++) box(g, -18 + (i % 5) * 8, -79 + Math.floor(i / 5) * 8, 5, 5, 0, px[i % 3]);
  box(g, -4 + Math.round(Math.sin(t * 2) * 3) * 4, -56, 9, 4, 0, '#ffffff');
  g.fillStyle = '#3d2a6b';
  g.beginPath();
  g.moveTo(-29, -46);
  g.lineTo(29, -46);
  g.lineTo(34, -34);
  g.lineTo(-34, -34);
  g.fill();
  line(g, '#ccc', 2.5, [-14, -40], [-14, -50]);
  g.fillStyle = '#ff4f4f';
  g.beginPath();
  g.arc(-14, -52, 4, 0, 7);
  g.fill();
  box(g, 4, -43, 6, 4, 2, '#ffd24f');
  box(g, 15, -43, 6, 4, 2, '#4ff0d0');
  box(g, -9, -24, 18, 14, 2, '#1a1133');
};

// Web development: a laptop left open on a rock
const laptop = (g, t) => {
  g.fillStyle = '#1d2238';
  g.beginPath();
  g.moveTo(-52, 2);
  g.lineTo(-44, -24);
  g.lineTo(-30, -33);
  g.lineTo(42, -33);
  g.lineTo(52, -14);
  g.lineTo(58, 2);
  g.fill();
  box(g, -38, -84, 76, 50, 4, '#12151f');
  box(g, -34, -80, 68, 42, 2, '#12306e');
  const rows = [[0, 22, '#7fd0ff'], [8, 30, '#ffd08c'], [8, 18, '#8ff0b8'], [16, 26, '#7fd0ff'], [0, 14, '#ff9ab8']];
  rows.forEach(([x, w, c], i) => box(g, -29 + x, -75 + i * 7, w, 3, 1.5, c));
  if (Math.sin(t * 5) > 0) box(g, -12, -48, 2.5, 5, 0, '#fff');
  box(g, -46, -36, 92, 5, 2.5, '#8e96a8');
};

// Full stack: a server rack
const rack = (g, t) => {
  box(g, -30, -110, 60, 110, 4, '#151a28');
  for (let i = 0; i < 6; i++) {
    const y = -104 + i * 17;
    box(g, -25, y, 50, 13, 2, '#28314a');
    for (let k = 0; k < 4; k++) box(g, -20 + k * 6, y + 5, 4, 3, 1, '#465274');
    box(g, 10, y + 5, 4, 4, 2, Math.sin(t * 4 + i * 2.3) > -0.2 ? '#5dffa0' : '#1f5a3c');
    box(g, 17, y + 5, 4, 4, 2, Math.sin(t * 6 + i * 1.7) > 0.3 ? '#ffc45d' : '#5a4620');
  }
};

// AI / automation: a small robot, hovering
const robot = (g, t) => {
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(0, 0, 24, 4, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(0, -14 + Math.sin(t * 2) * 4);
  line(g, '#cfd6ea', 3, [0, -78], [0, -92]);
  g.fillStyle = '#b79bff';
  g.beginPath();
  g.arc(0, -95, 5, 0, 7);
  g.fill();
  box(g, -30, -80, 60, 42, 16, '#eef1fb');
  box(g, -24, -73, 48, 28, 11, '#1a1638');
  const blink = Math.sin(t * 0.9) > 0.985 ? 1 : 9;
  box(g, -14, -59 - blink / 2, 8, blink, 4, '#b79bff');
  box(g, 6, -59 - blink / 2, 8, blink, 4, '#b79bff');
  g.fillStyle = '#d5dbee';
  g.beginPath();
  g.moveTo(-20, -34);
  g.lineTo(20, -34);
  g.quadraticCurveTo(18, -4, 0, 0);
  g.quadraticCurveTo(-18, -4, -20, -34);
  g.fill();
  line(g, '#d5dbee', 7, [-26, -30], [-34, -16]);
  line(g, '#d5dbee', 7, [26, -30], [36, -42]);
  g.restore();
};

export const LANDMARKS = [
  { draw: easel, glow: '255,180,95' },
  { draw: arcade, glow: '255,90,170' },
  { draw: laptop, glow: '95,165,255' },
  { draw: rack, glow: '90,255,170' },
  { draw: robot, glow: '175,145,255' },
];

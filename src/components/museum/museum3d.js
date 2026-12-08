import * as THREE from 'three';
import { clamp, hash, lerp, smooth } from '../journey/terrain';

/* The museum after dark, through Ahmed's eyes. Metres: floor at y = 0, he walks towards -z. */
const HALF = 3.4; // centre line to wall
const TALL = 5;
const EYE = 1.65;

// Where each piece hangs, in walking order. Matches the order of data/achievements. side: -1 left wall, 1 right
const HANGS = [
  { side: -1, z: -4.5, w: 1.75 },
  { side: 1, z: -9, w: 1.75 },
  { side: -1, z: -13.5, w: 1.75 },
  { side: 1, z: -21.5, w: 1.75 },
  { side: 1, z: -29.5, w: 1.75 },
  { side: -1, z: -38, w: 1.95 },
  { side: 1, z: -43, w: 1.95 },
].map((h) => ({ ...h, y: 1.95 }));
const END = -57;

const ROOMS = [
  { from: 14, to: 0, color: '#3a3d4a' },
  { from: 0, to: -17, color: '#2f6f83', name: 'ROOM 1', of: 'CISCO NETWORKING ACADEMY' },
  { from: -17, to: -33, color: '#34375f', name: 'ROOM 2', of: 'CODING NIGHTS' },
  { from: -33, to: -47, color: '#86323f', name: 'ROOM 3', of: 'SAYLANI' },
  { from: -47, to: END, color: '#3a3d4a', name: 'LAST ROOM', of: 'ONE FRAME LEFT' },
];
const NIGHT = { z: -25.5, w: 3.2, h: 1.7 }; // the window in room 2, on the left

// He stops at the entrance, at each frame, and at the empty one. yaw: which way he's turned
const STOPS = [
  { x: 0, z: 9.5, yaw: 0 },
  ...HANGS.map((h) => {
    const x = -h.side * 0.4;
    const z = h.z + 0.6;
    return { x, z, yaw: Math.atan2(x - h.side * HALF, z - h.z) };
  }),
  { x: 0, z: END + 4.1, yaw: 0 },
];
const WINDOW = 4; // leaving this stop, he looks out of the window on his way
// Scroll (0–1) at which he arrives at and leaves each stop
const SPANS = (() => {
  const spans = [];
  let d = 0;
  STOPS.forEach((s, i) => {
    if (i) d += Math.max(4, STOPS[i - 1].z - s.z) * (i === WINDOW + 1 ? 1.5 : 1);
    spans.push([d, d + (i ? 3 : 1)]);
    d = spans[i][1];
  });
  return spans.map(([a, b]) => [a / d, b / d]);
})();
// 0 the entrance, 1 to n the pieces, n + 1 the empty frame
export const stopAt = (p) => {
  let i = 0;
  while (i < SPANS.length - 1 && p > lerp(SPANS[i][1], SPANS[i + 1][0], 0.6)) i++;
  return i;
};
const pose = (p) => {
  let i = 0;
  while (i < SPANS.length - 1 && p >= SPANS[i + 1][0]) i++;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  if (!b || p <= SPANS[i][1]) return a;
  const t = (p - SPANS[i][1]) / (SPANS[i + 1][0] - SPANS[i][1]);
  const e = smooth(0, 1, t);
  if (i === WINDOW) {
    const out = 1.3 * smooth(0.18, 0.4, t) * (1 - smooth(0.58, 0.8, t));
    return { x: lerp(a.x, b.x, e) + out * 1.5, z: lerp(a.z, b.z, e), yaw: a.yaw * (1 - smooth(0, 0.3, t)) + b.yaw * smooth(0.7, 1, t) + out };
  }
  // eyes front, walk, then turn to the next
  return { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), yaw: a.yaw * (1 - smooth(0, 0.45, t)) + b.yaw * smooth(0.5, 1, t) };
};

const texture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const glowTexture = () => texture(256, 256, (g) => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.5, 'rgba(255,255,255,0.3)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
});
// 2.5 m of wall, floor to ceiling, in greys for the room's colour to tint
const wallTexture = () => texture(512, 1024, (g, w, h) => {
  g.fillStyle = '#e6e6e6';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(0,0,0,${0.03 * hash(i)})`;
    g.fillRect(hash(i + 1) * w, hash(i + 2) * h, 3, 3);
  }
  const floor = h * (1 - 1 / TALL);
  g.fillStyle = '#a9a9a9';
  g.fillRect(0, floor, w, h - floor);
  g.fillStyle = '#f7f7f7';
  g.fillRect(0, floor - 12, w, 9);
  g.fillStyle = '#6a6a6a';
  g.fillRect(0, floor - 3, w, 5);
  g.fillRect(0, h - 36, w, 36);
  [[8, '#6f6f6f'], [0, '#d0d0d0']].forEach(([o, c]) => {
    g.strokeStyle = c;
    g.lineWidth = 5;
    g.strokeRect(46 + o, floor + 34 + o, w - 92 - o * 2, 104 - o * 2);
  });
  g.fillStyle = '#f7f7f7';
  g.fillRect(0, 92, w, 8);
  g.fillStyle = '#777';
  g.fillRect(0, 100, w, 4);
});
const floorTexture = () => texture(512, 512, (g) => {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const x = c * 128;
      const y = r * 128;
      const flip = (r + c) % 2;
      for (let k = 0; k < 4; k++) {
        const l = 42 + 18 * hash(r * 31 + c * 7 + k);
        g.fillStyle = `rgb(${l * 1.9},${l * 1.25},${l * 0.82})`;
        if (flip) g.fillRect(x + k * 32, y, 31, 127);
        else g.fillRect(x, y + k * 32, 127, 31);
      }
    }
  }
});
const lettering = (w, h, lines) => texture(w, h, (g) => {
  g.textAlign = 'center';
  lines.forEach(([str, y, size, color, spacing]) => {
    g.font = `400 ${size}px Georgia, serif`;
    g.letterSpacing = `${spacing}px`;
    g.fillStyle = color;
    g.fillText(str, w / 2 + spacing / 2, y);
  });
});

// The view from room 2. u: how much of the night has gone, 0–1
const paintWindow = (g, w, h, u) => {
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], u))).join(',')})`;
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix([7, 10, 32], [92, 132, 200]));
  sky.addColorStop(1, mix([30, 32, 78], [255, 190, 120]));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = `rgba(255,255,255,${1 - u})`;
  for (let i = 0; i < 70; i++) g.fillRect(hash(i) * w, hash(i + 30) * h * 0.6, 2, 2);
  const disc = (x, y, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  disc(w * 0.22, h * 0.25 + u * 60, 26, `rgba(240,240,225,${1 - u})`);
  const sun = h * lerp(1.2, 0.5, smooth(0.3, 1, u));
  disc(w * 0.68, sun, 80, 'rgba(255,220,140,0.25)');
  disc(w * 0.68, sun, 40, '#ffe3a0');
  for (let i = 0; i < 17; i++) {
    const bh = h * (0.18 + 0.3 * hash(i + 8));
    const x = (i * w) / 16 - 14;
    g.fillStyle = mix([12, 14, 34], [86, 66, 88]);
    g.fillRect(x, h - bh, w / 17, bh);
    g.fillStyle = `rgba(255,215,150,${0.9 * (1 - u)})`;
    for (let k = 0; k < 10; k++) if (hash(i * 9 + k) > 0.5) g.fillRect(x + 8 + (k % 2) * 14, h - bh + 14 + Math.floor(k / 2) * 18, 6, 9);
  }
};

export const createMuseum = (canvas, pictures, calm) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05060b');
  scene.fog = new THREE.Fog('#05060b', 7, 34);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  const lit = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
  const add = (geometry, material, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (w, h, d, material, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z, parent);
  const plane = (w, h, material, x, y, z, parent) => add(new THREE.PlaneGeometry(w, h), material, x, y, z, parent);
  const glow = glowTexture();
  const shine = (color, map = glow) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

  // ---- the building
  const gold = lit('#d6a64c', { metalness: 0.45, roughness: 0.35 });
  const black = lit('#101117', { roughness: 0.5 });
  const walls = wallTexture();
  walls.wrapS = THREE.RepeatWrapping;
  const length = ROOMS[0].from - END;
  const boards = floorTexture();
  boards.wrapS = boards.wrapT = THREE.RepeatWrapping;
  boards.repeat.set(5, (length / (HALF * 2)) * 5);
  const floor = plane(HALF * 2, length, lit('#ffffff', { map: boards, roughness: 0.38 }), 0, 0, (ROOMS[0].from + END) / 2);
  floor.rotation.x = -Math.PI / 2;
  const ceiling = plane(HALF * 2, length, lit('#14151b'), 0, TALL, (ROOMS[0].from + END) / 2);
  ceiling.rotation.x = Math.PI / 2;
  ROOMS.forEach((r, n) => {
    const long = r.from - r.to;
    const map = walls.clone();
    map.repeat.set(long / 2.5, 1);
    const paint = lit(r.color, { map });
    [-1, 1].forEach((side) => {
      plane(long, TALL, paint, side * HALF, TALL / 2, (r.from + r.to) / 2).rotation.y = (-side * Math.PI) / 2;
    });
    for (let z = r.from - 2; z > r.to; z -= 4) box(HALF * 2, 0.22, 0.25, black, 0, TALL - 0.11, z);
    if (!n) return;
    // the wall you come in through
    const flat = lit(r.color);
    [-1, 1].forEach((side) => {
      box(2.2, TALL, 0.3, flat, side * 2.3, TALL / 2, r.from);
      box(0.12, 3.2, 0.42, gold, side * 1.24, 1.6, r.from);
    });
    box(2.4, 1.9, 0.3, flat, 0, 4.05, r.from);
    box(2.72, 0.14, 0.44, gold, 0, 3.2, r.from);
    const entrance = n === 1;
    const words = entrance
      ? lettering(1024, 512, [['THE', 130, 46, '#e9c46a', 18], ['AHMED RAZA', 270, 118, '#f9ecc9', 10], ['COLLECTION', 390, 78, '#f9ecc9', 26]])
      : lettering(1024, 512, [[r.name, 250, 100, '#e9c46a', 26], [r.of, 350, 50, '#f3ead6', 12]]);
    plane(entrance ? 3 : 2.3, entrance ? 1.5 : 1.15, new THREE.MeshBasicMaterial({ map: words, transparent: true }), 0, entrance ? 4.08 : 4, r.from + 0.16);
  });
  plane(HALF * 2, TALL, lit(ROOMS.at(-1).color), 0, TALL / 2, END);

  // ---- the pieces
  const beamMap = texture(4, 128, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 128);
    l.addColorStop(0, 'rgba(255,255,255,0.9)');
    l.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = l;
    g.fillRect(0, 0, 4, 128);
  });
  // Built facing +z, then turned to its wall
  const hang = ({ w, h, x, y, z, turn, art }) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = turn;
    scene.add(group);
    const gilt = gold.clone();
    gilt.emissive = new THREE.Color('#8a5a1c');
    const rim = (inset, wide, deep, material) => {
      const W = w + inset * 2;
      const H = h + inset * 2;
      [-1, 1].forEach((s) => {
        box(W + wide * 2, wide, deep, material, 0, s * (H / 2 + wide / 2), deep / 2, group);
        box(wide, H, deep, material, s * (W / 2 + wide / 2), 0, deep / 2, group);
      });
    };
    rim(0.16, 0.06, 0.16, gilt);
    rim(0.07, 0.09, 0.11, gilt);
    rim(0.05, 0.02, 0.14, black);
    const mat = new THREE.MeshBasicMaterial({ color: '#f4efe2', toneMapped: false });
    plane(w + 0.12, h + 0.12, mat, 0, 0, 0.03, group);
    const picture = art ? new THREE.MeshBasicMaterial({ map: art, toneMapped: false }) : null;
    const face = plane(w, h, picture || lit('#17120d'), 0, 0, 0.04, group);
    const halo = plane(w * 2.3, h * 2.6, shine('#ffdc96'), 0, 0.1, 0.012, group);
    const pool = plane(3, 2.4, shine('#ffd596'), 0, 0.02 - y, 1.3, group);
    pool.rotation.x = -Math.PI / 2;
    box(0.5, 0.12, 0.03, gold, 0, -h / 2 - 0.42, 0.02, group);
    // lamp and its beam
    const lamp = new THREE.Vector3(0, TALL - 0.35 - y, 1.5);
    const aim = new THREE.Vector3(0, -0.1, 0.1).sub(lamp);
    const down = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim.clone().normalize());
    add(new THREE.CylinderGeometry(0.07, 0.11, 0.26, 16), black, lamp.x, lamp.y, lamp.z, group).quaternion.copy(down);
    const beam = add(new THREE.ConeGeometry(w * 0.55, aim.length(), 32, 1, true), new THREE.MeshBasicMaterial({ map: beamMap, color: '#ffe6b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, 0, 0, group);
    beam.position.copy(lamp).addScaledVector(aim, 0.5);
    beam.quaternion.copy(down);
    // rope
    const post = new THREE.CylinderGeometry(0.025, 0.025, 0.9, 12);
    [-1, 1].forEach((s) => {
      add(post, gold, s * 0.95, 0.45 - y, 0.95, group);
      add(new THREE.SphereGeometry(0.05, 16, 12), gold, s * 0.95, 0.92 - y, 0.95, group);
      add(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 20), gold, s * 0.95, 0.02 - y, 0.95, group);
    });
    const sag = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.95, 0.85 - y, 0.95), new THREE.Vector3(0, 0.35 - y, 0.95), new THREE.Vector3(0.95, 0.85 - y, 0.95));
    add(new THREE.TubeGeometry(sag, 24, 0.028, 8), lit('#8f1f2d'), 0, 0, 0, group);

    return {
      face,
      group,
      light(on, calmOn) {
        mat.color.set('#f4efe2').multiplyScalar(0.1 + 0.9 * calmOn);
        picture?.color.setScalar(0.1 + 0.9 * calmOn);
        gilt.emissiveIntensity = 0.5 * on;
        halo.material.opacity = 0.5 * on;
        pool.material.opacity = 0.4 * on;
        beam.material.opacity = 0.08 * on;
      },
    };
  };
  const loader = new THREE.TextureLoader();
  const pieces = HANGS.map((s, i) => {
    const art = loader.load(pictures[i]);
    art.colorSpace = THREE.SRGBColorSpace;
    art.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return hang({ ...s, h: s.w * (i < 3 ? 0.678 : 0.707), x: s.side * (HALF - 0.01), turn: (-s.side * Math.PI) / 2, art });
  });
  const last = hang({ w: 1.9, h: 1.34, x: 0, y: 1.95, z: END + 0.01, turn: 0 });
  plane(1.5, 0.375, new THREE.MeshBasicMaterial({ map: lettering(1024, 256, [['RESERVED', 160, 110, '#e9c46a', 30]]), transparent: true, toneMapped: false }), 0, 0, 0.05, last.group);

  // ---- room 2: the window, the neon, the clock, three people still at it
  const night = document.createElement('canvas');
  night.width = 768;
  night.height = 474;
  const nightTex = new THREE.CanvasTexture(night);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  const alcove = new THREE.Group();
  alcove.position.set(-HALF + 0.02, 0, NIGHT.z);
  alcove.rotation.y = Math.PI / 2;
  scene.add(alcove);
  plane(NIGHT.w, NIGHT.h, new THREE.MeshBasicMaterial({ map: nightTex, toneMapped: false, fog: false }), 0, 2.0, 0.01, alcove);
  [-1, 0, 1].forEach((s) => box(0.08, NIGHT.h + 0.16, 0.12, black, (s * NIGHT.w) / 2, 2.0, 0.05, alcove));
  [-1, 0, 1].forEach((s) => box(NIGHT.w + 0.16, 0.08, 0.12, black, 0, 2.0 + (s * NIGHT.h) / 2, 0.05, alcove));
  const neonMap = texture(1024, 200, (g) => {
    g.font = '800 104px Inter, sans-serif';
    g.textAlign = 'center';
    g.letterSpacing = '14px';
    g.shadowColor = '#ff4fa3';
    g.shadowBlur = 40;
    g.fillStyle = '#ffb3d8';
    for (let i = 0; i < 3; i++) g.fillText('CODING NIGHT', 512, 134);
  });
  const neon = new THREE.MeshBasicMaterial({ map: neonMap, transparent: true, toneMapped: false, fog: false });
  plane(2.7, 0.53, neon, 0, 3.2, 0.04, alcove);
  const wood = lit('#5b4030');
  box(3.6, 0.06, 0.7, wood, 0, 0.75, 0.5, alcove);
  [-1.7, 1.7].forEach((x) => box(0.06, 0.75, 0.6, black, x, 0.37, 0.5, alcove));
  const heads = ['#3d6f96', '#8a3f5a', '#3f7a55'].map((shirt, i) => {
    const x = (i - 1) * 1.15;
    const cloth = lit(shirt);
    box(0.36, 0.24, 0.015, new THREE.MeshBasicMaterial({ color: '#9cc4ff', toneMapped: false }), x, 0.92, 0.36, alcove).rotation.x = -0.25;
    box(0.36, 0.02, 0.26, black, x, 0.79, 0.52, alcove);
    const body = new THREE.Group();
    body.position.set(x, 0, 1.12);
    alcove.add(body);
    add(new THREE.CapsuleGeometry(0.19, 0.32, 6, 16), cloth, 0, 0.82, 0, body);
    [-1, 1].forEach((s) => {
      const arm = add(new THREE.CapsuleGeometry(0.06, 0.42, 4, 10), cloth, s * 0.22, 0.86, -0.22, body);
      arm.rotation.x = 1.25;
    });
    box(0.44, 0.06, 0.42, black, 0, 0.48, 0.02, body);
    add(new THREE.CylinderGeometry(0.03, 0.2, 0.46, 12), black, 0, 0.23, 0.02, body);
    const head = new THREE.Group();
    head.position.set(0, 1.27, 0);
    body.add(head);
    add(new THREE.SphereGeometry(0.125, 20, 16), lit('#c98f6a'), 0, 0, -0.02, head);
    add(new THREE.SphereGeometry(0.135, 20, 16), lit('#0c0a0a'), 0, 0.02, 0.045, head);
    return head;
  });
  // the clock hangs over the way out, so it's ahead of him the whole room
  const clock = new THREE.Group();
  clock.position.set(-2.3, 3.3, -32.82);
  scene.add(clock);
  const dial = add(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), gold, 0, 0, 0, clock);
  dial.rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(0.55, 40), new THREE.MeshBasicMaterial({ color: '#d8d4c8' }), 0, 0, 0.05, clock);
  for (let i = 0; i < 12; i++) {
    const tickMark = box(0.03, 0.09, 0.01, black, Math.sin((i * Math.PI) / 6) * 0.47, Math.cos((i * Math.PI) / 6) * 0.47, 0.055, clock);
    tickMark.rotation.z = (-i * Math.PI) / 6;
  }
  const hand = (len, wide) => {
    const pivot = new THREE.Group();
    pivot.position.z = 0.06;
    clock.add(pivot);
    box(wide, len, 0.01, black, 0, len / 2, 0, pivot);
    return pivot;
  };
  const hour = hand(0.28, 0.05);
  const minute = hand(0.42, 0.03);

  // ---- light
  scene.add(new THREE.HemisphereLight('#8fa0d8', '#5a3a26', 2.1));
  const key = new THREE.PointLight('#ffdca0', 0, 9, 1.6);
  const dawn = new THREE.PointLight('#ffb070', 0, 12, 1.4);
  dawn.position.set(-HALF + 1, 2.6, NIGHT.z);
  const pink = new THREE.PointLight('#ff5fae', 0, 8, 1.6);
  pink.position.set(-HALF + 0.8, 3.7, NIGHT.z);
  const door = new THREE.PointLight('#ffdca0', 14, 10, 1.6);
  door.position.set(0, 4, 2.4);
  scene.add(key, dawn, pink, door);

  // ---- his hand, and the torch in it
  const arm = new THREE.Group();
  camera.add(arm);
  const skin = lit('#d9a27c', { roughness: 0.7 });
  const navy = lit('#263b78');
  const along = (geometry, material, z) => {
    const m = add(geometry, material, 0, 0, z, arm);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  along(new THREE.CylinderGeometry(0.034, 0.034, 0.26, 24), lit('#23252c', { metalness: 0.6, roughness: 0.35 }), -0.1);
  along(new THREE.CylinderGeometry(0.034, 0.055, 0.1, 24), lit('#2f323b', { metalness: 0.6, roughness: 0.3 }), -0.27).rotation.x = -Math.PI / 2;
  along(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 24), gold, -0.32);
  const palm = add(new THREE.SphereGeometry(0.056, 24, 18), skin, 0.004, -0.008, 0.03, arm);
  palm.scale.set(0.95, 0.9, 1.25);
  for (let i = 0; i < 4; i++) {
    const finger = add(new THREE.CapsuleGeometry(0.0135, 0.05, 6, 12), skin, -0.012, 0.036 - Math.abs(i - 1.5) * 0.002, -0.05 + i * 0.026, arm);
    finger.rotation.z = Math.PI / 2 - 0.5;
    const tip = add(new THREE.CapsuleGeometry(0.0125, 0.03, 6, 12), skin, -0.043, 0.004, -0.05 + i * 0.026, arm);
    tip.rotation.z = 0.15;
  }
  const thumb = add(new THREE.CapsuleGeometry(0.014, 0.06, 6, 10), skin, -0.034, -0.012, -0.085, arm);
  thumb.rotation.x = Math.PI / 2;
  const sleeve = new THREE.Group();
  sleeve.position.set(0, 0, 0.06);
  sleeve.rotation.set(0.35, 0.25, 0);
  arm.add(sleeve);
  const cuff = (r1, r2, len, material, z) => {
    const m = add(new THREE.CylinderGeometry(r1, r2, len, 24), material, 0, 0, z, sleeve);
    m.rotation.x = -Math.PI / 2;
  };
  cuff(0.04, 0.044, 0.08, skin, 0.03);
  cuff(0.054, 0.058, 0.07, navy, 0.06);
  cuff(0.059, 0.061, 0.03, lit('#d9a040'), 0.11);
  cuff(0.06, 0.09, 0.6, navy, 0.42);
  const torch = new THREE.SpotLight('#fff0d0', 60, 24, 0.36, 0.75, 1.35);
  const spot = new THREE.Object3D();
  spot.position.z = -6;
  camera.add(torch, spot);
  torch.target = spot;

  // ---- confetti for the last room
  const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.045), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 110);
  for (let i = 0; i < 110; i++) bits.setColorAt(i, new THREE.Color(['#ffd700', '#ffa500', '#f8e8a2', '#ff9ccb'][i % 4]));
  bits.visible = false;
  bits.frustumCulled = false;
  scene.add(bits);
  const dummy = new THREE.Object3D();

  let W = 0;
  let H = 0;
  let target = 0;
  let p = 0;
  let raf = 0;
  let prev = 0;
  let painted = -1;
  let burst = null;
  const mouse = { x: 0, y: 0 };
  const eye = { x: 0, y: 0 };

  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    const mobile = W < 1024;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // wide enough for a whole frame, however narrow the screen
    const fit = (2.75 / camera.aspect / 2) / 3.8;
    camera.fov = Math.max(50, (Math.atan(fit) * 360) / Math.PI);
    // the text has the left on a desktop and the top on a phone, so look towards what's left
    camera.setViewOffset(W, H, mobile ? 0 : -W * 0.155, mobile ? -H * 0.1 : -30, W, H);
    camera.updateProjectionMatrix();
    const s = Math.tan((camera.fov * Math.PI) / 360) / Math.tan(Math.PI * 50 / 360);
    arm.scale.setScalar(mobile ? 0.8 : 1);
    arm.userData = { x: mobile ? 0.1 : 0.17, y: -0.31 * s * (mobile ? 0.72 : 1), z: -0.75 };
  };

  const render = (time, dt) => {
    const t = calm ? 0 : time;
    const here = pose(p);
    const ease = 1 - Math.exp(-dt * 6);
    eye.x = lerp(eye.x, calm ? 0 : mouse.x, ease);
    eye.y = lerp(eye.y, calm ? 0 : mouse.y, ease);

    // walking: a step every 0.7 m
    const step = calm ? 0 : (here.z * Math.PI) / 0.7;
    camera.position.set(here.x, EYE + Math.abs(Math.sin(step)) * 0.03, here.z);
    camera.rotation.set(0.03 + eye.y * 0.035, here.yaw - eye.x * 0.05, Math.sin(step) * 0.003);
    const a = arm.userData;
    arm.position.set(a.x + Math.sin(step) * 0.008 + eye.x * 0.02, a.y - Math.abs(Math.cos(step)) * 0.008 + eye.y * 0.02 + Math.sin(t * 1.4) * 0.003, a.z);
    arm.rotation.set(0.14 + eye.y * 0.22, 0.12 - eye.x * 0.3, 0);
    torch.position.set(a.x, a.y * 0.6, a.z);
    spot.position.set(eye.x * 2.6, eye.y * 1.5 + 0.1, -6);

    // lamps come on as he gets to them, and stay half on behind him
    let best = 0;
    HANGS.forEach((h, i) => {
      const d = here.z - (h.z + 0.6);
      const on = 1 - smooth(1.2, 3.4, Math.abs(d));
      pieces[i].light(on, Math.max(on, d < 0 ? 0.4 : 0.06));
      const strong = 1 - smooth(0.8, 2.2, Math.abs(d));
      if (strong > best) {
        best = strong;
        key.position.set(h.side * (HALF - 1.3), 3.2, h.z);
      }
    });
    const end = 1 - smooth(1, 4, here.z - STOPS.at(-1).z);
    last.light(end, end);
    if (end > best) {
      best = end;
      key.position.set(0, 3.2, END + 1.4);
    }
    key.intensity = 14 * best;

    // the night goes by as he crosses room 2
    const u = smooth(-21, -29, here.z);
    if (Math.abs(u - painted) > 0.012) {
      painted = u;
      paintWindow(night.getContext('2d'), night.width, night.height, u);
      nightTex.needsUpdate = true;
    }
    const flicker = calm || Math.sin(t * 17) + Math.sin(t * 5.3) > -1.7 ? 1 : 0.5;
    neon.opacity = flicker;
    pink.intensity = 9 * flicker * (1 - u * 0.6);
    dawn.intensity = 22 * u;
    hour.rotation.z = -Math.PI - u * Math.PI * 2;
    minute.rotation.z = -u * Math.PI * 24;
    heads.forEach((h, i) => {
      h.rotation.x = Math.sin(t * 1.2 + i * 2) * 0.06;
    });

    if (end > 0.95) burst ??= time;
    else if (end === 0) burst = null;
    const age = burst === null ? 99 : time - burst;
    bits.visible = !calm && age < 7;
    if (bits.visible) {
      for (let i = 0; i < 110; i++) {
        const fall = Math.max(0, age - hash(i) * 0.8);
        dummy.position.set((hash(i + 7) - 0.5) * 5 + Math.sin(fall * 2 + i) * 0.15, TALL - 0.2 - fall * (0.7 + 0.5 * hash(i + 19)), END + 0.5 + hash(i + 3) * 2.4);
        dummy.rotation.set(fall * 4 + i, fall * 3, i);
        dummy.scale.setScalar(fall && dummy.position.y > 0 ? 1 : 0);
        dummy.updateMatrix();
        bits.setMatrixAt(i, dummy.matrix);
      }
      bits.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };

  const tick = (ms) => {
    raf = requestAnimationFrame(tick);
    const dt = clamp((ms - prev) / 1000, 0.001, 0.05);
    prev = ms;
    p = calm ? target : lerp(p, target, 1 - Math.exp(-dt * 6));
    render(ms / 1000, dt);
  };

  const ray = new THREE.Raycaster();
  const at = new THREE.Vector2();
  resize();
  return {
    resize,
    // Which piece is under this point of the canvas, or -1
    pieceAt(px, py) {
      at.set((px / W) * 2 - 1, 1 - (py / H) * 2);
      ray.setFromCamera(at, camera);
      const hit = ray.intersectObjects(pieces.map((f) => f.face))[0];
      return hit && hit.distance < 8 ? pieces.findIndex((f) => f.face === hit.object) : -1;
    },
    // Where the mouse is: the torch follows
    point(px, py) {
      mouse.x = (px / W) * 2 - 1 - (W < 1024 ? 0 : 0.31);
      mouse.y = 1 - (py / H) * 2;
    },
    jump(v) {
      target = v;
      p = v;
    },
    seek(v) {
      target = v;
    },
    play() {
      if (!raf) raf = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
};

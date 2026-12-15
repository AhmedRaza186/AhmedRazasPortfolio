import * as THREE from 'three';
import { CLIMB, FRAMES, WORK } from './stops';
import { GAMES, H as GH, W as GW, paint } from './games';
import { sceneDrawn } from '../../utils/warmUp';
import {
  EYES, HIP, NECK, SHIN, SHOULDER, SOLE, THIGH, UPPER, body, chairFoot, chairSeat, foreArm, head, pupils, shin, thigh, upperArm,
} from './ahmed';
import { CAM_Y, GREEN, MARK_Z, SHEET, SPLIT, STAGE, filmCamera, paintMonitor, studioSet } from './studio';
import {
  ARC, DESK, HILL, IDM_BOX, IDM_S, OAK_D, WALL, WIN, art, cabinet, campAt, campNear, clamp, daySky, furnish, hikerBody, kit, lerp, mountain,
  nightSky, overshoot, paintBoot, paintCall, paintLeaf, paintIdm, paintMarquee, pathAt, shelveBooks, smooth,
} from './roomKit';

/*
 * Ahmed's room. One desk, one wall, and an object per page of the site. Scroll walks the camera
 * from object to object; each one does its own thing while the camera is with it, and is still
 * the rest of the time. Units are roughly decimetres.
 *
 * Everything that never moves is one mesh with painted vertices, so the whole room costs a few
 * dozen draw calls. A frame is only drawn when something in it changed.
 */

const FOV = 30;
const TAN = Math.tan((FOV / 2) * (Math.PI / 180));
const IDM_Y = 10.9; // the street outside, as seen over the window sill
const LAP = -1.4; // x of the laptop
const CALL = 6.3; // x of the phone
const LID = -0.24; // how far the open laptop leans back

// Where the camera stands at each stop: looking at `at` from `dir`, close enough for w x h to fill its pane
const VIEWS = [
  { at: [-1.6, 18, 0], dir: [0.03, 0.02, 1], w: 50, h: 37, tall: { at: [0, 20.6, 0], w: 23, h: 46 } },
  { at: [LAP, DESK + 1.95, -1.5], dir: [0, 0.28, 1], w: 6.6, h: 4.9 },
  { at: [WIN.x, WIN.y, WALL], dir: [0.14, -0.05, 1], w: 12, h: 11.2 },
  { at: [HILL.x, HILL.y + 1.9, HILL.z], dir: [0.12, 0.2, 1], w: 7.2, h: 5.8 },
  { at: [6.4, 18.6, WALL], dir: [-0.05, -0.03, 1], w: 15.4, h: 9 },
  { at: [ARC.x, 10.95, ARC.z + 1], dir: [0, Math.sin(ARC.tilt), Math.cos(ARC.tilt)], w: 7.2, h: 6.9 },
  { at: [-7, DESK + 0.2, 0.9], dir: [0, 1.25, 1], w: 7.4, h: 5.2 },
  { at: [CALL, DESK + 1.8, 0.5], dir: [-0.16, 0.18, 1], w: 4.6, h: 4.7 },
];

// cardOf(stop): how tall that stop's words are, which on a phone sit under the object
export const createRoom = ({ host, cardOf, onPick, onClimb, onScreen, onAway, onGreen }) => {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const phone = window.matchMedia('(max-width: 899px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 2 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const cv = renderer.domElement;
  cv.className = 'absolute inset-0 w-full h-full';
  cv.style.opacity = '0';
  cv.style.transition = 'opacity .4s';
  cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 170);

  let dirty = true;
  let gone = false;
  const mats = [];
  const texes = [];
  const own = (m) => { mats.push(m); return m; };
  const draws = (w, h, fn) => { const a = art(w, h, fn); texes.push(a.tex); a.redraw(); return a; };
  const matte = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }));
  const lit = (map, extra) => own(new THREE.MeshBasicMaterial({ map, toneMapped: false, ...extra }));
  const plane = (w, h, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const group = (x, y, z, parent = scene) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const build = (fn, parent = scene, mat = matte) => {
    const k = kit();
    fn(k);
    const m = k.weld(mat);
    parent.add(m);
    return m;
  };

  /* Light: a soft day in the light theme, a lamp and screens in the dark one */
  const hemi = new THREE.HemisphereLight('#ffffff', '#cdbfa8', 1);
  const sun = new THREE.DirectionalLight('#fff3df', 1);
  sun.position.set(-17, 33, 27);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 26, bottom: -18, near: 5, far: 90 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  const bulb = (color, reach, x, y, z) => { const l = new THREE.PointLight(color, 0, reach, 1.5); l.position.set(x, y, z); return l; };
  const lamp = bulb('#ffb866', 34, 7.2, DESK + 4.2, -0.2);
  const glow = bulb('#8fa6ff', 13, -1, 9.6, 1.8);
  const arcGlow = bulb('#7d97ff', 15, ARC.x, 11.5, 4);
  const shelf = bulb('#ffd9a0', 13, HILL.x + 1.5, HILL.y + 5.4, 2.4);
  const front = bulb('#ffd2a0', 17, 0.5, 13.5, 15);
  scene.add(hemi, sun, sun.target, lamp, glow, arcGlow, shelf, front);
  const shadeMat = own(new THREE.MeshStandardMaterial({ color: '#f0b323', emissive: '#ffae2b', emissiveIntensity: 0, roughness: 0.7 }));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.25, 1.5, 32), shadeMat);
  shade.position.set(7.2, DESK + 5.2, -1.45);
  shade.castShadow = true;
  scene.add(shade);

  /* The wall, with a hole for the window, and the floor */
  const wallMat = own(new THREE.MeshStandardMaterial({ roughness: 1 }));
  const floorMat = own(new THREE.MeshStandardMaterial({ roughness: 0.9 }));
  {
    const { x, y, w, h } = WIN;
    const s = new THREE.Shape([[SPLIT, 0], [90, 0], [90, 70], [SPLIT, 70]].map(([a, b]) => new THREE.Vector2(a, b)));
    s.holes.push(new THREE.Path([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => new THREE.Vector2(x + (a * w) / 2, y + (b * h) / 2))));
    const wall = new THREE.Mesh(new THREE.ShapeGeometry(s), wallMat);
    wall.position.z = WALL;
    const floor = plane(240, 70, floorMat, -30, 0, WALL + 35);
    floor.rotation.x = -Math.PI / 2;
    wall.receiveShadow = floor.receiveShadow = true;
    scene.add(wall);
  }

  /* Furniture and books */
  const letters = [];
  build((k) => { furnish(k); letters.push(shelveBooks(k)); });
  letters.forEach((l) => {
    texes.push(l.tex);
    l.redraw();
    plane(l.w, l.h, own(new THREE.MeshStandardMaterial({ map: l.tex, transparent: true, roughness: 0.8 })), l.x, l.y, l.z);
  });

  /* Arcade machine */
  const arcade = group(ARC.x, 0, ARC.z);
  build(cabinet, arcade);
  const marquee = draws(900, 330, paintMarquee);
  const marqueeMat = lit(marquee.tex);
  plane(5.9, 2.2, marqueeMat, 0, 15.35, 1.69, arcade);
  const play = { game: GAMES[0], state: GAMES[0].start() };
  const game = draws(GW, GH, (g) => paint(g, play.game, play.state));
  const gameMat = lit(game.tex);
  const tube = plane(5.5, 4.62, gameMat, 0, 10.85, 0.86, arcade);
  tube.rotation.x = -ARC.tilt;

  /* Laptop */
  const laptop = group(LAP, DESK, -0.2);
  build((b) => {
    b.box(5.6, 0.2, 3.7, '#c8cbd2', 0, 0.12, 0, 0.09);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) b.box(0.36, 0.05, 0.3, '#2b2e37', -2.05 + c * 0.41, 0.235, -1.15 + r * 0.37, 0.02);
    b.box(1.7, 0.03, 0.95, '#b4b8c1', 0, 0.225, 1.1, 0.01);
  }, laptop);
  const lid = group(0, 0.2, -1.75, laptop);
  build((b) => {
    b.box(5.6, 3.45, 0.14, '#c8cbd2', 0, 1.75, -0.02, 0.06);
    b.box(5.42, 3.28, 0.04, '#14151d', 0, 1.75, 0.055, 0.015);
  }, lid);
  const loader = new THREE.TextureLoader();
  const picture = (src, done) => {
    const t = loader.load(src, () => { if (!gone) { done(t); dirty = true; } });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    texes.push(t);
  };
  const boot = draws(1280, 720, paintBoot);
  const SW = 5.22;
  const SH = (SW * 9) / 16;
  const screenMat = lit(boot.tex);
  plane(SW, SH, screenMat, 0, 1.78, 0.08, lid);
  // the next project fades in over the one that is showing
  const nextMat = lit(boot.tex, { transparent: true, opacity: 0 });
  const over = plane(SW, SH, nextMat, 0, 1.78, 0.09, lid);
  over.visible = false;
  const work = { i: -1, want: 0, posters: [], video: null, vt: null, fade: 0 };
  const stopVideo = () => {
    if (!work.video) return;
    work.video.pause();
    work.video.removeAttribute('src');
    work.video.load();
    work.vt.dispose();
    work.video = work.vt = null;
  };
  const showWork = (i) => {
    work.i = i;
    const p = WORK[i];
    const put = (tex) => {
      if (work.i !== i) return;
      nextMat.map = tex;
      nextMat.needsUpdate = true;
      nextMat.opacity = 0;
      over.visible = true;
      work.fade = 0.001;
      dirty = true;
    };
    // a stopped video has no picture, so leave its poster behind on the screen
    if (work.video && work.last) { screenMat.map = work.last; screenMat.needsUpdate = true; }
    stopVideo();
    if (work.posters[i]) put((work.last = work.posters[i]));
    else picture(p.poster, (t) => { work.posters[i] = t; if (work.i === i) work.last = t; put(t); });
    if (!p.video) return;
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: p.video });
    const vt = new THREE.VideoTexture(v);
    vt.colorSpace = THREE.SRGBColorSpace;
    work.video = v;
    work.vt = vt;
    v.addEventListener('playing', () => {
      const swap = () => {
        if (work.video !== v) return;
        if (work.fade > 0) { setTimeout(swap, 120); return; }
        screenMat.map = vt;
        screenMat.needsUpdate = true;
      };
      swap();
    }, { once: true });
    v.play().catch(() => {});
  };

  /* Outside the window: a street, and the building he works in */
  const skyDay = draws(16, 256, daySky);
  const skyNight = draws(16, 256, nightSky);
  const skyMat = lit(skyDay.tex);
  plane(90, 34, skyMat, WIN.x, 18, WALL - 34);
  const cityMat = own(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const street = build((c) => {
    [[-19, 9, 13, -26, '#b9c6da'], [-11, 8, 16.5, -29, '#c6d0e0'], [-1, 9, 14, -27, '#b3c1d6'], [8, 10, 17, -30, '#c9d3e2'], [16, 9, 12, -26, '#b9c6da'], [-27, 9, 18, -30, '#c9d3e2']].forEach(([x, w, h, z, col]) => c.add(new THREE.BoxGeometry(w, h, 4), col, WIN.x + x, h / 2 + 4, WALL + z));
    c.add(new THREE.BoxGeometry(60, 8, 12), '#a9adb5', WIN.x, IDM_Y - 4, WALL - 14);
    c.add(new THREE.BoxGeometry(60, 0.16, 0.5), '#dfe3e8', WIN.x, IDM_Y - 0.06, WALL - 9.4);
  }, scene, cityMat);
  street.castShadow = street.receiveShadow = false;
  const IDM_Z = WALL - 13;
  const idmX = (u) => WIN.x - 4.6 + u * IDM_S;
  const idmY = (v) => IDM_Y - v * IDM_S;
  const idm = draws(phone ? 1340 : 2010, phone ? 890 : 1335, paintIdm);
  const idmMat = lit(idm.tex, { transparent: true });
  plane(IDM_BOX.w * IDM_S, IDM_BOX.h * IDM_S, idmMat, idmX(IDM_BOX.x + IDM_BOX.w / 2), idmY(IDM_BOX.y + IDM_BOX.h / 2), IDM_Z);
  // the glass behind the fins upstairs, three panes to a slot
  const COLS = 30;
  const COUNT = COLS * 3;
  const panes = new THREE.InstancedMesh(new THREE.PlaneGeometry(13 * IDM_S, 67 * IDM_S), own(new THREE.MeshBasicMaterial({ toneMapped: false })), COUNT);
  const DARK = new THREE.Color('#2b313d');
  const LIT = new THREE.Color('#ffd98a');
  const tint = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    panes.setMatrixAt(i, new THREE.Matrix4().makeTranslation(idmX(55.5 + (i % COLS) * 22), idmY(-745 + Math.floor(i / COLS) * 71.5), IDM_Z + 0.02));
    panes.setColorAt(i, DARK);
  }
  panes.frustumCulled = false;
  scene.add(panes);
  let litWas = -1;
  const lightOffice = (p) => {
    if (Math.abs(p - litWas) < 0.002) return;
    litWas = p;
    // each pane has its own moment to switch on
    for (let i = 0; i < COUNT; i++) { const o = (((i * 17) % COUNT) / COUNT) * 0.85; panes.setColorAt(i, tint.lerpColors(DARK, LIT, smooth(o, o + 0.1, p))); }
    panes.instanceColor.needsUpdate = true;
    dirty = true;
  };
  const blind = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w - 0.1, WIN.h).translate(0, -WIN.h / 2, 0), own(new THREE.MeshStandardMaterial({ color: '#f1c04d', roughness: 1 })));
  blind.position.set(WIN.x, WIN.y + WIN.h / 2, WALL + 0.22);
  scene.add(blind);

  /* The climb */
  const hill = group(HILL.x, HILL.y, HILL.z);
  build(mountain, hill);
  const hiker = group(0, 0, 0, hill);
  build(hikerBody, hiker);
  const flags = CLIMB.map((_, i) => {
    const m = build((f) => {
      f.tube(0.025, 0.025, 0.75, '#2b2e37', 0, 0.37, 0);
      f.box(0.44, 0.28, 0.03, ['#f0b323', '#e8603c', '#3157ff', '#8a4fd0', '#f4efe3'][i % 5], 0.23, 0.6, 0, 0.01);
    }, hill);
    const q = pathAt(campAt(i));
    m.position.set(q.x * 1.05 + 0.2, q.y + 0.25, q.z * 1.06);
    m.scale.setScalar(0.001);
    return { m, up: 0 };
  });
  const climb = { t: 0, to: 0, step: -1, rest: 0, held: false };
  const standAt = (hop = 0) => {
    const q = pathAt(climb.t);
    hiker.position.set(q.x * 1.05, q.y + 0.27 + hop, q.z * 1.07 + 0.08);
  };
  standAt();

  /* Certificates, hung on nails */
  const frames = FRAMES.map((f, i) => {
    const top = i < 4;
    const fw = 3.1;
    const fh = fw * 0.707;
    const g = group(top ? 0.95 + i * 3.65 : 2.75 + (i - 4) * 3.65, top ? 22.3 : 18.4, WALL + 0.16);
    build((c) => {
      c.box(fw + 0.34, fh + 0.34, 0.2, ['#2b2e37', OAK_D, '#f0b323', '#3157ff'][i % 4], 0, -fh / 2 - 0.5, 0, 0.05);
      [-1, 1].forEach((d) => c.add(new THREE.BoxGeometry(0.035, 0.72, 0.02), '#5a5348', d * 0.28, -0.22, 0, 0, 0, d * 0.86));
    }, g);
    const mat = own(new THREE.MeshStandardMaterial({ color: '#f7f2e6', roughness: 0.7 }));
    plane(fw, fh, mat, 0, -fh / 2 - 0.5, 0.11, g);
    return { g, mat, src: f.picture, a: 0, v: 0 };
  });

  /* Notebook: pages turn while you are with it */
  const book = group(-7, DESK + 0.02, 0.9);
  book.rotation.y = 0.06;
  const PW = 2.75;
  const PH = 3.7;
  const leaves = [0, 1].map((n) => draws(660, 888, paintLeaf(n)));
  const pageMats = leaves.map((l) => own(new THREE.MeshStandardMaterial({ map: l.tex, roughness: 0.95, side: THREE.DoubleSide })));
  build((c) => {
    c.box(PW * 2 + 0.3, 0.1, PH + 0.26, '#2444d6', 0, 0.05, 0, 0.04);
    [-1, 1].forEach((d) => c.box(PW, 0.16, PH, '#fdf9ee', (d * PW) / 2, 0.16, 0, 0.03));
    c.tube(0.07, 0.07, 2.9, '#f0b323', 0.6, 0.08, 2.35, 0, 0.1, Math.PI / 2);
  }, book);
  [-1, 1].forEach((d, i) => {
    const p = plane(PW - 0.06, PH - 0.06, pageMats[i], (d * PW) / 2, 0.25, 0, book);
    p.rotation.x = -Math.PI / 2;
    p.receiveShadow = true;
  });
  // the page in the air: a strip of columns, curled while it turns
  const SEG = 14;
  const airGeo = new THREE.PlaneGeometry(PW - 0.06, PH - 0.06, SEG, 1);
  const air = new THREE.Mesh(airGeo, pageMats[1]);
  air.position.y = 0.26;
  air.visible = false;
  book.add(air);
  const bend = (t) => {
    const pos = airGeo.attributes.position;
    const step = (PW - 0.06) / SEG;
    const half = (PH - 0.06) / 2;
    let x = 0.02;
    let y = 0.01;
    for (let i = 0; i <= SEG; i++) {
      [0, 1].forEach((row) => pos.setXYZ(row * (SEG + 1) + i, x, y, row ? half : -half));
      const a = t * Math.PI + Math.sin(t * Math.PI) * 0.9 * (0.5 - i / SEG);
      x += Math.cos(a) * step;
      y = Math.max(0.01, y + Math.sin(a) * step);
    }
    pos.needsUpdate = true;
    airGeo.computeVertexNormals();
    airGeo.computeBoundingSphere();
  };
  const turn = { t: -1, rest: 0.8 };

  /* Phone on a stand, ringing */
  const stand = group(CALL, DESK, 0.5);
  stand.rotation.y = -0.16;
  build((c) => {
    c.box(1.7, 0.3, 1.6, OAK_D, 0, 0.15, 0, 0.1);
    c.box(1.1, 2, 0.2, OAK_D, 0, 1.2, -0.28, 0.08, -0.2);
  }, stand);
  const handset = group(0, 0.42, 0.25, stand);
  handset.rotation.x = -0.2;
  build((h) => h.box(1.72, 3.4, 0.2, '#1c1e26', 0, 1.7, 0, 0.09), handset);
  const face = new Image();
  const call = draws(540, 1120, paintCall(face));
  face.onload = () => { if (!gone) { call.redraw(0); dirty = true; } };
  const callMat = lit(call.tex);
  plane(1.56, 3.24, callMat, 0, 1.7, 0.104, handset);
  let callNext = 0;

  /* Ahmed: he turns his chair round to say hello, gets up when you scroll, and leaves the room */
  const chair = group(0, 0, 0);
  build(chairFoot, chair);
  const swivel = group(0, 0, 0, chair);
  build(chairSeat, swivel);
  const man = group(0, 0, 0);
  const trunk = group(0, HIP[1], 0, man);
  const inner = group(-HIP[0], -HIP[1], -HIP[2], trunk);
  build(body, inner);
  const skull = group(...NECK, inner);
  build(head, skull);
  const eyes = group(...EYES, skull);
  build(pupils, eyes).castShadow = false;
  const arms = [-1, 1].map((d) => {
    const side = group(-d * SHOULDER[0], SHOULDER[1], SHOULDER[2], inner);
    side.scale.x = -d; // the left arm is the right one, mirrored
    const arm = group(0, 0, 0, side);
    build(upperArm, arm);
    const elbow = group(0, -UPPER, 0, arm);
    build(foreArm(d > 0), elbow);
    return { arm, elbow };
  });
  const legs = [-1, 1].map((d) => {
    const hip = group(d * 0.8, 0, 0, trunk);
    build(thigh, hip);
    const knee = group(0, -THIGH, 0, hip);
    build(shin, knee);
    return { hip, knee };
  });
  const RISE = 0.8; // seconds to stand up
  const PACE = 14; // how fast he walks
  const LEFT = -Math.PI / 2;
  // t: seconds into leaving. sx: on the set next door, how far from his mark.
  const me = { hello: -1, up: 0, key: '', late: 0, out: false, t: 0, face: LEFT, gone: false, left: false, stage: false, sx: 0, talk: 0, gait: 0, walked: 0 };

  /* Next door: the set for his introduction */
  const studio = group(STAGE, 0, 0);
  build((k) => studioSet(k, WALL), studio);
  const wall2Mat = own(new THREE.MeshStandardMaterial({ roughness: 1 }));
  plane(72, 70, wall2Mat, -7, 35, WALL + 0.01, studio).receiveShadow = true;
  plane(SHEET.w, SHEET.h, own(new THREE.MeshBasicMaterial({ color: GREEN, toneMapped: false })), 0, SHEET.y, SHEET.z, studio);
  const sweep = plane(SHEET.w, 9, own(new THREE.MeshStandardMaterial({ color: GREEN, roughness: 1 })), 0, 0.08, SHEET.z + 4.5, studio);
  sweep.rotation.x = -Math.PI / 2;
  sweep.receiveShadow = true;
  const softMat = own(new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false }));
  [-1, 1].forEach((d) => { plane(4.2, 4.2, softMat, d * 12.55, 12.52, 4.85, studio).rotation.set(0.12, d * -0.75, 0); });
  const film = group(6.2, 0, 13, studio);
  film.rotation.y = 0.46;
  build(filmCamera, film);
  const monitor = draws(300, 200, paintMonitor);
  plane(1.38, 0.9, lit(monitor.tex), -1.75, CAM_Y + 0.05, 0.35, film);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), own(new THREE.MeshBasicMaterial({ color: '#ff3b30', toneMapped: false })));
  rec.position.set(0.7, CAM_Y + 0.4, 0.52);
  film.add(rec);
  // side: 0 in this room, 1 next door. zoom: 1 with nothing but green in view.
  const tv = { mode: 'off', side: 0, zoom: 0, there: false, green: false, away: false };

  // per stop: x, z, which way he faces
  const SEATS = [[2.5, 6.2, -0.4], [5.6, 7.6, -1.1], [5.6, 7.6, -1.1], [-6.5, 7.6, -1.3], [-6.5, 7.6, -2.6], [-6.5, 7.6, -2.6], [5.6, 7.6, -2.6], [-3.2, 7.6, -2.6]];

  /* Wall clock, on Karachi time */
  const clock = group(16.6, 22.4, WALL + 0.2);
  build((c) => {
    c.tube(1.5, 1.5, 0.3, '#2b2e37', 0, 0, 0, Math.PI / 2);
    c.tube(1.32, 1.32, 0.34, '#fffaf0', 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) c.box(0.07, i % 3 ? 0.14 : 0.26, 0.04, '#2b2e37', Math.sin(i * 0.5236) * 1.1, Math.cos(i * 0.5236) * 1.1, 0.18, 0.01, 0, 0, -i * 0.5236);
  }, clock);
  const hand = (w, l, color, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.03).translate(0, l / 2 - 0.1, 0), own(new THREE.MeshStandardMaterial({ color })));
    m.position.z = z;
    clock.add(m);
    return m;
  };
  const hands = [hand(0.13, 0.75, '#2b2e37', 0.2), hand(0.09, 1.1, '#2b2e37', 0.23), hand(0.04, 1.15, '#e8403c', 0.26)];
  let second = -1;
  const tellTime = () => {
    const d = new Date(Date.now() + 5 * 3600e3); // Karachi has no daylight saving
    const s = d.getUTCSeconds();
    if (s === second) return false;
    second = s;
    const m = d.getUTCMinutes() + s / 60;
    [(d.getUTCHours() + m / 60) * 0.5236, m * 0.10472, s * 0.10472].forEach((a, i) => { hands[i].rotation.z = -a; });
    return true;
  };

  /* Invisible boxes, for clicking things from across the room */
  const hits = [
    [1, 6, 4, 4, LAP, DESK + 2, -0.5], [2, WIN.w, WIN.h, 1, WIN.x, WIN.y, WALL], [3, 8.6, 17.6, 4, HILL.x, 8.8, WALL + 2],
    [4, 15, 8, 1, 6.4, 18.8, WALL], [5, 7, 17, 5, ARC.x, 8.5, ARC.z], [6, 6.4, 1.4, 4.4, -7, DESK + 0.5, 0.9], [7, 2.6, 4.2, 2.4, CALL, DESK + 2, 0.5],
  ].map(([stop, w, h, d, x, y, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d));
    m.position.set(x, y, z);
    m.updateMatrixWorld();
    m.userData.stop = stop;
    return m;
  });
  const ME = 8;
  const meHit = new THREE.Mesh(new THREE.BoxGeometry(4.4, 13, 4.4));
  meHit.userData.stop = ME;
  hits.push(meHit);

  /* Camera */
  const size = { w: 1, h: 1, side: true };
  const shot = (v) => ({ v, at: new THREE.Vector3(), dir: new THREE.Vector3(), dist: 1, sx: 0, sy: 0 });
  const views = VIEWS.map(shot);
  const studioView = shot({ at: [STAGE, 8.6, 0], dir: [0.05, 0.05, 1], w: 27, h: 19.5, tall: { w: 19.5, h: 20 } });
  const greenView = shot({ at: [STAGE, SHEET.y + 0.5, SHEET.z], dir: [0, 0, 1], w: 14, h: 9, fill: true });
  const eye = new THREE.Vector3();
  const aim = () => {
    const aspect = size.w / size.h;
    [...views, studioView, greenView].forEach((o, i) => {
      const v = !size.side && o.v.tall ? { ...o.v, ...o.v.tall } : o.v;
      // the words take the left on a wide screen and the bottom on a phone
      let [pw, ph, sx, sy] = i === 0 || v.fill ? [1, 1, 0, 0] : [0.56, 0.84, 0.2, 0.02];
      if (i && !v.fill && !size.side) {
        const top = 92; // under the navbar
        const free = Math.max(150, size.h - (cardOf?.(i) || 300) - 28 - top);
        [pw, ph, sx, sy] = [0.95, (free * 0.96) / size.h, 0, (top + free / 2) / size.h - 0.5];
      }
      o.at.set(...v.at);
      o.dir.set(...v.dir).normalize();
      // `fill` is the other way round: nothing past its edges may show
      o.dist = (v.fill ? Math.min(v.h, v.w / aspect) : Math.max(v.h / ph, v.w / (pw * aspect))) / (2 * TAN);
      o.sx = sx;
      o.sy = sy;
    });
  };
  const at = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const place = (s, px, py) => {
    const i = Math.min(Math.floor(s), views.length - 2);
    const f = s - i;
    const a = views[i];
    const b = views[i + 1];
    at.lerpVectors(a.at, b.at, f);
    // step back between two objects, so the walk never scrapes past the furniture
    const far = i === 0 ? 0 : Math.min(16, a.at.distanceTo(b.at) * 0.75) * Math.sin(f * Math.PI);
    const dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), f)) + far;
    dir.lerpVectors(a.dir, b.dir, f);
    dir.x += px * 0.05;
    dir.y += py * 0.035;
    camera.position.copy(at).addScaledVector(dir.normalize(), dist);
    camera.position.y = Math.max(1.2, camera.position.y);
    let ox = lerp(a.sx, b.sx, f);
    let oy = lerp(a.sy, b.sy, f);
    // next door, and from there into the green screen
    [[studioView, smooth(0, 1, tv.side)], [greenView, smooth(0, 1, tv.zoom)]].forEach(([v, t]) => {
      if (!t) return;
      dir.copy(v.dir);
      dir.x += px * 0.04 * (1 - tv.zoom);
      eye.copy(v.at).addScaledVector(dir.normalize(), v.dist);
      camera.position.lerp(eye, t);
      at.lerp(v.at, t);
      ox = lerp(ox, v.sx, t);
      oy = lerp(oy, v.sy, t);
    });
    camera.lookAt(at);
    camera.setViewOffset(size.w, size.h, -ox * size.w, -oy * size.h, size.w, size.h);
  };

  /* State */
  const st = { s: 0, to: 0, px: 0, py: 0, tx: 0, ty: 0, wake: 0, awake: false };
  const isDark = () => (document.documentElement.classList.contains('dark') ? 1 : 0);
  let nightTo = isDark();
  let night = nightTo;
  let started = false;
  let visible = false;
  let raf = 0;
  let last = -1;
  let time = 0;
  let slow = 0;
  let placeFn = null;
  const C = Object.fromEntries(Object.entries({ wall2: ['#cddad6', '#2c3a52'], wall: ['#eee8dc', '#343b5e'], floor: ['#cda77c', '#6a5561'], city: ['#ffffff', '#5d6298'], idm: ['#ffffff', '#a3a9d6'], sun: ['#fff1da', '#8ea2ff'], sky: ['#ffffff', '#7f8fd6'] }).map(([k, v]) => [k, v.map((c) => new THREE.Color(c))]));
  const light = () => {
    const n = night;
    hemi.intensity = lerp(2.25, 0.5, n);
    hemi.color.lerpColors(...C.sky, n);
    sun.intensity = lerp(2.05, 0.32, n);
    sun.color.lerpColors(...C.sun, n);
    lamp.intensity = n * 170 * smooth(0.05, 0.2, st.wake);
    glow.intensity = n * 26 * smooth(0.3, 0.6, st.wake);
    shelf.intensity = n * 46 * smooth(0.2, 0.4, st.wake);
    front.intensity = n * 62 * smooth(0.2, 0.5, st.wake);
    shadeMat.emissiveIntensity = n * 0.75 * smooth(0.05, 0.2, st.wake);
    arcGlow.intensity = n * 34 * smooth(0.5, 0.75, st.wake);
    wallMat.color.lerpColors(...C.wall, n);
    wall2Mat.color.lerpColors(...C.wall2, n);
    floorMat.color.lerpColors(...C.floor, n);
    cityMat.color.lerpColors(...C.city, n);
    idmMat.color.lerpColors(...C.idm, n);
    scene.background.copy(wallMat.color);
    skyMat.map = n > 0.5 ? skyNight.tex : skyDay.tex;
  };
  // The room switches on once the curtain is up: blind, laptop, machine, phone
  const wakeUp = () => {
    const t = st.wake;
    lid.rotation.x = lerp(Math.PI / 2 - 0.03, LID, overshoot(smooth(0.12, 0.62, t)));
    screenMat.color.setScalar(smooth(0.5, 0.68, t));
    blind.scale.y = lerp(1, 0.13, smooth(0.28, 0.9, t));
    const flicker = t < 0.5 ? 0.12 : t < 0.8 ? (Math.sin(t * 190) > 0 ? 1 : 0.35) : 1;
    marqueeMat.color.setScalar(flicker);
    gameMat.color.setScalar(t < 0.55 ? 0.05 : flicker);
    callMat.color.setScalar(smooth(0.6, 0.8, t));
    frames.forEach((o, i) => { if (t > 0.35 + i * 0.05 && !o.hung) { o.hung = true; o.v = (i % 2 ? 1 : -1) * 1.6; } });
    light();
    renderer.shadowMap.needsUpdate = true;
  };
  wakeUp();

  const near = (i) => clamp(1 - Math.abs(st.s - i) * 2.2);
  let nudged = false;
  let officeLit = 0;

  const actFrames = (dt) => {
    const n = near(4);
    if (st.wake === 1) frames.forEach((o) => { if (o.src) { picture(o.src, (t) => { o.mat.map = t; o.mat.color.set('#ffffff'); o.mat.needsUpdate = true; }); o.src = null; } });
    if (n > 0.5 && !nudged) { nudged = true; frames.forEach((o, i) => { o.v += (i % 2 ? 1 : -1) * (1 + (i % 3) * 0.35); }); }
    if (n < 0.1) nudged = false;
    let swing = false;
    frames.forEach((o) => {
      if (Math.abs(o.a) + Math.abs(o.v) < 0.002) { o.v = 0; return; }
      o.v += (-o.a * 26 - o.v * 1.5) * dt;
      o.a += o.v * dt;
      o.g.rotation.z = o.a;
      swing = true;
    });
    if (swing) renderer.shadowMap.needsUpdate = true;
    return swing;
  };
  const actLaptop = (dt) => {
    let d = false;
    if (st.s > 0.25 && st.s < 1.75) {
      if (work.i !== work.want) showWork(work.want);
      else if (work.video?.paused && work.video.readyState > 1) work.video.play().catch(() => {});
      if (work.video && !work.video.paused) d = true;
    } else if (work.video && !work.video.paused) work.video.pause();
    if (work.fade > 0) {
      work.fade = Math.min(1, work.fade + dt * 2.6);
      nextMat.opacity = smooth(0, 1, work.fade);
      if (work.fade >= 1) { screenMat.map = nextMat.map; screenMat.needsUpdate = true; over.visible = false; work.fade = 0; }
      d = true;
    }
    return d;
  };
  const actClimb = (dt) => {
    if (near(3) <= 0.4) return false;
    let d = false;
    if (climb.step < 0 && !climb.to) climb.to = campAt(0);
    const gap = climb.to - climb.t;
    const walk = Math.sign(gap) * Math.min(Math.abs(gap), dt * 0.13);
    climb.t += walk;
    if (walk) {
      d = true;
      climb.rest = 0;
      const q = pathAt(climb.t);
      const ahead = pathAt(clamp(climb.t + 0.01 * Math.sign(gap)));
      hiker.rotation.y = Math.atan2(ahead.x - q.x, ahead.z - q.z);
    } else {
      climb.rest += dt;
      const next = campNear(climb.t) + 1;
      if (climb.rest > 1.7 && !climb.held && next < CLIMB.length) climb.to = campAt(next);
    }
    standAt(walk ? Math.abs(Math.sin(time * 9)) * 0.05 : 0);
    const step = CLIMB.reduce((a, _, i) => (climb.t >= campAt(i) - 0.02 ? i : a), -1);
    if (step !== climb.step) { climb.step = step; onClimb?.(Math.max(0, step)); }
    flags.forEach((f, i) => {
      const to = i <= step ? 1 : 0;
      if (f.up === to) return;
      f.up = clamp(f.up + (to ? dt * 2.6 : -dt * 4));
      f.m.scale.setScalar(Math.max(0.001, overshoot(f.up)));
      renderer.shadowMap.needsUpdate = true;
      d = true;
    });
    return d;
  };
  const actBook = (dt) => {
    if (turn.t >= 0) {
      turn.t += dt / 1.05;
      if (turn.t >= 1) { turn.t = -1; air.visible = false; turn.rest = 2.6; } else bend(smooth(0, 1, turn.t));
      return true;
    }
    if (near(6) > 0.6) {
      turn.rest -= dt;
      if (turn.rest <= 0) { turn.t = 0; bend(0); air.visible = true; }
    } else turn.rest = 0.5;
    return false;
  };
  const step = (v, to, d) => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));
  const actTv = (dt) => {
    const on = tv.mode !== 'off';
    const was = tv.side + tv.zoom;
    if (tv.zoom === 0) tv.side = step(tv.side, on ? 1 : 0, dt / 1.7);
    if (tv.side === 1) tv.zoom = step(tv.zoom, tv.mode === 'play' ? 1 : 0, dt / 1.5);
    if (on && !me.stage) Object.assign(me, { stage: true, sx: 25, face: LEFT, talk: 0 });
    if (me.stage && !on && tv.side === 0) Object.assign(me, { stage: false, face: LEFT });
    const there = tv.side > 0.5;
    if (there !== tv.there) {
      // the sun's shadows only reach across one room, so they go where the camera is
      tv.there = there;
      const x = there ? STAGE : 0;
      sun.position.x = x - 17;
      sun.target.position.x = x;
      sun.target.updateMatrixWorld();
      front.position.x = x + 0.5;
      front.distance = there ? 36 : 17; // at night the film lights have to reach all of him
      front.color.set(there ? '#fff1dd' : '#ffd2a0');
      renderer.shadowMap.needsUpdate = true;
    }
    const green = tv.zoom === 1;
    if (green !== tv.green) { tv.green = green; onGreen?.(green); }
    if (on) rec.visible = time % 1.2 < 0.7;
    return was !== tv.side + tv.zoom || (tv.side > 0 && tv.zoom < 1);
  };
  const actMe = (dt) => {
    const i = Math.min(Math.floor(st.s), SEATS.length - 2);
    const f = smooth(0.05, 0.85, st.s - i);
    const [x, z, yaw] = SEATS[i].map((v, n) => lerp(v, SEATS[i + 1][n], f));
    const turned = smooth(0.3, 0.9, st.wake);
    const spin = lerp(-3.05, yaw, turned);
    if (st.wake > 0.72 && me.hello < 0) me.hello = 0;
    if (me.hello >= 0 && me.hello < 3) me.hello += dt;

    // once he is on his feet he goes next door and stays there, however the page is scrolled
    const end = RISE + 0.35 + (views[0].dist * TAN * (size.w / size.h) * 0.9 + 6) / PACE; // just past the side of the view
    if (me.t > RISE) me.left = true;
    const out = (me.out || me.left) && st.wake === 1;
    const before = me.t;
    if (st.s > 0.3 && out) me.t = end; // the camera has moved on: he is already gone
    else me.t = clamp(me.t + (out ? dt : -dt) * (st.s > 0.06 ? 3 : 1), 0, end);
    const moving = me.t !== before;
    me.gone = me.t >= end;
    const door = me.gone && st.s < 0.12;
    if (door !== tv.away) { tv.away = door; onAway?.(door); }

    let sit = 0;
    let gait = 0;
    if (me.stage) {
      const to = tv.mode === 'play' ? 17 : 0;
      const gap = to - me.sx;
      me.sx = step(me.sx, to, dt * PACE);
      me.walked += Math.min(Math.abs(gap), dt * PACE);
      me.gait = step(me.gait, Math.abs(gap) > 1.2 ? 1 : 0, dt * 5);
      gait = me.gait;
      me.face += (Math.sign(gap) * -LEFT - me.face) * (1 - Math.exp(-dt * 8));
      me.talk = step(me.talk, gap || tv.mode !== 'room' ? 0 : 1, dt * 2.5);
      man.position.set(STAGE + me.sx, 0, MARK_Z);
      man.rotation.y = me.face;
    } else {
      me.talk = 0;
      const about = smooth(RISE * 0.6, RISE + 0.4, me.t);
      const w = Math.max(0, me.t - RISE);
      if (moving) me.face += ((out ? LEFT : -LEFT) - me.face) * (1 - Math.exp(-dt * 9));
      sit = 1 - smooth(0, RISE, me.t);
      gait = smooth(0, 0.3, w) * (me.gone ? 0 : 1);
      me.walked = PACE * (w < 0.5 ? w * w : w - 0.25);
      man.position.set(x + Math.sin(spin) * 3.2 - me.walked, 0, z + Math.cos(spin) * 3.2);
      man.rotation.y = lerp(spin, me.face, about);
    }
    man.visible = me.stage || !me.gone;

    const waving = me.hello >= 0 && me.hello < 2.5 && sit === 1 && !out;
    me.up = clamp(me.up + (waving ? dt * 3 : -dt * 2.6));
    const up = smooth(0, 1, me.up);
    const wag = up * Math.sin(me.hello * 9.5) * 0.34;
    const here = st.s < 0.6 || me.stage;
    const blink = here && time % 3.7 < 0.12 ? 0.12 : 1;
    const look = here && sit === 1 ? turned : 0;
    const talk = smooth(0, 1, me.talk);
    const say = talk ? time : 0;
    const key = [x, z, spin, man.position.x, man.rotation.y, sit, gait, me.walked, up, wag, say, blink, st.px * look, st.py * look].map((v) => v.toFixed(3)).join();
    if (key === me.key) {
      if (me.late) { me.late = 0; renderer.shadowMap.needsUpdate = true; return true; }
      return false;
    }
    const pose = (k) => k.split(',').slice(0, 11).join();
    if (pose(key) !== pose(me.key)) me.late += 1;
    me.key = key;
    chair.position.set(x, 0, z);
    swivel.rotation.y = spin;
    meHit.position.set(man.position.x, 6.5, man.position.z - 2);
    meHit.updateMatrixWorld();

    // legs: whichever foot reaches lowest is the one on the floor, and sets how high the hips are
    const phase = (me.walked / 7.6) * Math.PI;
    const lean = Math.sin(sit * Math.PI) * 0.45 + gait * 0.05;
    let reach = 0;
    legs.forEach((l, n) => {
      const a = sit * 1.5708 + Math.sin(phase + n * Math.PI) * 0.5 * gait;
      const b = sit * 1.5708 + (0.1 + 0.8 * Math.max(0, Math.cos(phase + n * Math.PI))) * gait;
      l.hip.rotation.x = -a - lean;
      l.knee.rotation.x = b;
      reach = Math.max(reach, THIGH * Math.cos(a) + SHIN * Math.cos(a - b));
    });
    trunk.position.set(0, reach + SOLE, -THIGH * Math.sin(sit * 1.5708));
    trunk.rotation.x = lean;
    skull.rotation.set(
      -st.py * 0.16 * look - lean * 0.6 + talk * Math.sin(say * 2.1) * 0.05,
      (0.22 + st.px * 0.4) * look + talk * Math.sin(say * 0.9) * 0.16,
      up * -0.1 + talk * Math.sin(say * 1.3) * 0.04,
    );
    eyes.scale.y = blink;

    // arms: on the arm rests, waving, swinging as he walks, or talking with his hands
    const stand = 1 - sit;
    arms.forEach(({ arm, elbow }, n) => {
      const w = n ? 0 : up;
      const swing = Math.sin(phase + (n ? 0 : Math.PI)) * 0.5 * gait;
      const beat = talk * (0.5 + 0.5 * Math.sin(say * 2.6 + n * 1.9));
      arm.rotation.set(lerp(lerp(0.05, -0.35, w), -swing - talk * 0.2 - beat * 0.25, stand), 0, lerp(lerp(-0.37, -1.15, w), -0.16 - talk * 0.1, stand));
      elbow.rotation.set(lerp(lerp(1.72, 0.15, w), 2.8 - gait * 0.3 - talk * 0.9 - beat * 0.55, stand), 0, lerp(lerp(-0.34, 0.95, w) + (n ? 0 : wag), talk * -0.25, stand));
    });
    // redrawing every shadow is the costly part: on phones his own catches up every third frame
    if (me.late >= (phone ? 3 : 1)) { me.late = 0; renderer.shadowMap.needsUpdate = true; }
    return true;
  };
  const actPhone = (dt) => {
    if (near(7) <= 0.35) return false;
    handset.rotation.z = time % 2.2 < 1.1 ? Math.sin(time * 46) * 0.022 : 0;
    callNext -= dt;
    if (callNext <= 0) { callNext = 1 / 24; call.redraw(time); }
    return true;
  };

  // The machine's screen as a box on the page, so real buttons can sit on top of it
  let boxWas = '';
  const corner = new THREE.Vector3();
  const toPage = (v) => { v.project(camera); return [((v.x + 1) / 2) * size.w, ((1 - v.y) / 2) * size.h]; };
  const screenBox = () => {
    let box = null;
    if (near(5) > 0.75) {
      tube.updateWorldMatrix(true, false);
      const [[x, y], [r, b]] = [[-2.75, 2.31], [2.75, -2.31]].map(([cx, cy]) => toPage(corner.set(cx, cy, 0).applyMatrix4(tube.matrixWorld)));
      box = { x, y, w: r - x, h: b - y };
    }
    const key = box ? [box.x, box.y, box.w, box.h].map((v) => v.toFixed(1)).join() : '';
    if (key === boxWas) return;
    boxWas = key;
    onScreen?.(box);
  };

  const draw = () => {
    place(st.s, st.px, st.py);
    renderer.render(scene, camera);
    screenBox();
    placeFn?.(st.s);
  };
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const gap = last < 0 ? 16 : now - last;
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    time += dt;
    const chase = (key, to, rate) => {
      const d = to - st[key];
      if (!d) return false;
      st[key] = Math.abs(d) < 0.0004 ? to : st[key] + d * (1 - Math.exp(-dt * rate));
      return true;
    };
    const moving = chase('s', st.to, 7);
    const leaning = [chase('px', st.tx, 3.5), chase('py', st.ty, 3.5)].some(Boolean);
    if (moving || leaning) dirty = true;
    if (st.awake && st.wake < 1) { st.wake = Math.min(1, st.wake + dt / 2.1); wakeUp(); dirty = true; }
    if (night !== nightTo) { night = clamp(night + Math.sign(nightTo - night) * dt * 2.4); light(); dirty = true; }
    const n2 = near(2);
    officeLit = n2 > 0.35 ? Math.min(1, officeLit + dt * 0.42) : n2 === 0 ? 0 : officeLit;
    lightOffice(Math.max(0.16, officeLit));
    if ([actFrames(dt), actLaptop(dt), actClimb(dt), actBook(dt), actPhone(dt), actTv(dt), actMe(dt)].some(Boolean)) dirty = true;
    if (st.s < 0.6 && tellTime()) dirty = true;
    // too sharp for this GPU: step the resolution down until it keeps up
    if (moving && gap < 250) {
      slow = slow * 0.95 + gap * 0.05;
      const pr = renderer.getPixelRatio();
      if (slow > 23 && pr > 1) { renderer.setPixelRatio(Math.max(1, pr - 0.25)); slow = 0; }
    }
    if (!dirty) return;
    dirty = false;
    draw();
    if (cv.style.opacity !== '1') cv.style.opacity = '1';
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (started && visible && !gone) { last = -1; dirty = true; raf = requestAnimationFrame(loop); } else work.video?.pause();
  };

  const ro = new ResizeObserver(() => {
    size.w = host.clientWidth || 1;
    size.h = host.clientHeight || 1;
    size.side = size.w >= 900 && size.w / size.h > 1.05;
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    aim();
    if (started && visible) draw();
  });
  ro.observe(host);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
  io.observe(host);
  const themeObs = new MutationObserver(() => { nightTo = isDark(); });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const under = (e) => {
    if (st.s > 0.3 || tv.side) return 0;
    const r = host.getBoundingClientRect();
    ray.setFromCamera(ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return ray.intersectObjects(hits, false)[0]?.object.userData.stop || 0;
  };
  cv.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') cv.style.cursor = under(e) ? 'pointer' : ''; });
  cv.addEventListener('click', (e) => { const s = under(e); if (s === ME) me.hello = 0; else if (s) onPick?.(s); });

  const begin = () => { if (!gone && !started) { started = true; run(); sceneDrawn('explorer'); } };
  document.fonts?.load('700 40px "Inter Tight"').then(() => {
    if (gone) return;
    [boot, marquee, idm, call, game, ...letters, ...leaves].forEach((a) => a.redraw());
    dirty = true;
  }).catch(() => {});
  renderer.compileAsync(scene, camera).then(begin, begin);

  const TAGS = [[1, LAP - 0.6, DESK + 4.2, -1.8], [2, WIN.x, WIN.y + WIN.h / 2 + 0.9, WALL], [3, HILL.x + 1.8, 18.9, -2], [4, 6.4, 23.6, WALL], [5, ARC.x, 18, ARC.z], [6, -5.9, DESK + 1, 0.9], [7, CALL + 0.4, DESK + 4.5, 0.5]];
  return {
    /** Has the visitor scrolled far enough for him to get up? */
    setOut: (v) => { me.out = v; },
    isGone: () => me.gone,
    /** 'off': this room, 'room': the set next door, 'play': into the green screen */
    setIntro: (mode) => { tv.mode = mode; },
    wake: () => { st.awake = true; face.src = '/assets/personal/ahmed-square.webp'; },
    setPlace: (s) => { st.to = s; },
    setPointer: (x, y) => { st.tx = x; st.ty = y; },
    onPlace: (fn) => { placeFn = fn; },
    showWork: (i) => { work.want = i; },
    goClimb: (i) => { climb.held = true; climb.to = campAt(i); },
    showGame: (g, s) => { play.game = g; play.state = s; game.redraw(); dirty = true; },
    /** The words changed height: make room for them again */
    refit: () => { if (!size.side) { aim(); dirty = true; } },
    /** Where each object is on the page, for the labels in the first view. Call it from onPlace. */
    tags: () => TAGS.map(([i, x, y, z]) => [i, ...toPage(corner.set(x, y, z))]),
    dispose: () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      stopVideo();
      scene.traverse((o) => { o.geometry?.dispose(); if (o.isLight || o.isInstancedMesh) o.dispose(); });
      hits.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      mats.forEach((m) => m.dispose());
      texes.forEach((t) => t.dispose());
      renderer.dispose();
      cv.remove();
    },
  };
};

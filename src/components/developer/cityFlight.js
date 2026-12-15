import * as THREE from 'three';
import { ACTIVITY } from '../../data/devActivity';
import { paintPanel, monoFamily, codeLines, drawShot, TEX_W, TEX_H } from './workGL';
import { demoFor } from '../../data/demos';
import { routeOf } from './cityRoute';
import { cityDrawn } from '../../utils/warmUp';

/*
 * The developer home as one scene: a city built from a year of real commits.
 * Scroll flies a camera from the overview down to the branch line, along it to
 * a tower per project (its screen plays the real walkthrough video, cycles its
 * real screenshots or types out its real code), and up to
 * HEAD at the end. Pure three.js; the page passes progress in and reads back
 * how present each stop is (to fade its HTML).
 *
 * createCityJourney({ host, labels, items }) ->
 *   { setProgress(p), setPointer(x, y), onStops(fn), dispose() } | null
 *
 * Speed: shaders compile in parallel before the first frame, a video or a set of
 * screenshots loads only when the camera heads for its tower, and a frame is drawn
 * only when something in it changed.
 */

const level = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4);
const PALETTE = {
  dark: { levels: ['#1f2126', '#3a4a8f', '#5068d6', '#7d93ff', '#c3cfff'], fog: '#0f1012', ground: '#121316', grid: '#24262c', light: 1.0, tower: '#1a1b20', edge: '#a9b9ff' },
  light: { levels: ['#dcd8ce', '#b7c3f5', '#7f97f7', '#4a6bff', '#2443d6'], fog: '#f3f0e9', ground: '#ebe7de', grid: '#d6d1c6', light: 1.25, tower: '#1d1e23', edge: '#3157ff' },
};
const STEP = 1.25;
const heightOf = (n) => (n === 0 ? 0.12 : 0.5 + Math.sqrt(n) * 1.05);
const smooth = (t) => t * t * (3 - 2 * t);
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const createCityJourney = ({ host, labels: labelLayer, items }) => {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s';
  cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);

  /* ---------- the city ---------- */
  const start = new Date(`${ACTIVITY.start}T00:00:00`);
  const all = [...Array(start.getDay()).fill(null), ...ACTIVITY.days.map((n, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return { n, d, log: ACTIVITY.log[i] || null };
  })];
  const cols = Math.ceil(all.length / 7);
  const cells = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < 7; r++) { const day = all[c * 7 + r]; if (day) cells.push({ ...day, col: c, row: r }); }
  const ox = ((cols - 1) * STEP) / 2;
  const oz = (6 * STEP) / 2;
  const frontZ = oz + 1.7;

  let dirty = true; // something changed since the last drawn frame
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 600);
  const world = new THREE.Group();
  scene.add(world);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x445066, 0.9);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-30, 60, 40);
  const rim = new THREE.DirectionalLight(0x8fa2ff, 0.7);
  rim.position.set(40, 20, -40);
  scene.add(hemi, sun, rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: 0x121316 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  world.add(ground);
  const grid = new THREE.GridHelper(400, 320, 0x24262c, 0x24262c);
  grid.position.y = 0;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  world.add(grid);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  boxGeo.translate(0, 0.5, 0);
  const barMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
  const bars = new THREE.InstancedMesh(boxGeo, barMat, cells.length);
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  world.add(bars);

  // the main branch along the front, a node per day with commits, HEAD at today
  const branchMat = new THREE.MeshBasicMaterial({ color: 0x4a6bff });
  const branch = new THREE.Mesh(new THREE.BoxGeometry(cols * STEP + 1.5, 0.08, 0.08), branchMat);
  branch.position.set(0, 0.05, frontZ);
  world.add(branch);
  const nodeCells = cells.filter((c) => c.n > 0);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x4a6bff });
  const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), nodeMat, nodeCells.length);
  const nd = new THREE.Object3D();
  nodeCells.forEach((c, i) => {
    nd.position.set(c.col * STEP - ox + (c.row - 3) * 0.16, 0.05, frontZ);
    nd.scale.setScalar(0.6 + Math.min(1.4, Math.sqrt(c.n) * 0.3));
    nd.updateMatrix();
    nodes.setMatrixAt(i, nd.matrix);
  });
  world.add(nodes);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  head.position.set(ox + 0.9, 0.05, frontZ);
  world.add(head);

  /* ---------- a tower per project, rising out of the front of the city ---------- */
  const SW = 6.4; // screen size (16:10)
  const SH = 4;
  const TH = 11; // tower height
  const screenY = TH - 1 - SH / 2;
  const towerZ = oz - 0.4;
  const span = Math.min(ox - 6, 30);
  const towerX = items.map((_, i) => (items.length === 1 ? 0 : -span + (2 * span * i) / (items.length - 1)));
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x1a1b20, roughness: 0.35, metalness: 0.4 });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xa9b9ff, transparent: true, opacity: 0.55 });
  const towerGeo = new THREE.BoxGeometry(SW + 0.8, TH, 1.6);
  towerGeo.translate(0, TH / 2, 0);
  const edgeGeo = new THREE.EdgesGeometry(towerGeo);
  const screenGeo = new THREE.PlaneGeometry(SW, SH);
  const mono = monoFamily();
  const videos = [];
  // Screens show a 1px stand-in until their panel is painted, so each big texture uploads once.
  const blank = new THREE.DataTexture(new Uint8Array([13, 14, 17, 255]), 1, 1);
  blank.colorSpace = THREE.SRGBColorSpace;
  blank.needsUpdate = true;
  const screenTexture = (canvas) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const uploads = []; // painted textures waiting for their turn on the GPU, one per frame
  const hasFrameCb = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;

  // what keeps a tower's screen moving: its walkthrough video, its screenshots in turn, or its code typed out.
  // near(dt) runs only while the camera is around that tower and returns true when the picture changed.
  const liveScreen = (it, canvas, tex, mat, g) => {
    const demo = demoFor(it.slug);
    if (demo) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous' });
      v.setAttribute('muted', '');
      const vt = new THREE.VideoTexture(v);
      vt.colorSpace = THREE.SRGBColorSpace;
      // keep the painted panel until the first frame is there
      v.addEventListener('loadeddata', () => { mat.map = vt; mat.needsUpdate = true; dirty = true; }, { once: true });
      videos.push(v);
      let seen = -1;
      return {
        vt,
        load: () => { if (!v.src) v.src = demo.src; },
        near: () => {
          if (v.paused) v.play().catch(() => {});
          if (hasFrameCb && vt.version === seen) return false;
          seen = vt.version;
          return true;
        },
        far: () => { if (!v.paused) v.pause(); },
      };
    }
    if (it.shots?.length > 1) {
      // the next screenshot waits on a second plane and fades in there, so the GPU gets each picture once
      const c2 = document.createElement('canvas');
      c2.width = TEX_W;
      c2.height = TEX_H;
      let front = { canvas: c2, tex: screenTexture(c2) };
      let back = { canvas, tex };
      const fadeMat = new THREE.MeshBasicMaterial({ map: blank, toneMapped: false, fog: false, transparent: true, opacity: 0 });
      const fade = new THREE.Mesh(screenGeo, fadeMat);
      fade.position.set(0, screenY, 0.815);
      fade.visible = false;
      g.add(fade);
      let imgs = null;
      let i = 0;
      let since = 0;
      let fading = -1;
      const HOLD = 3.2;
      const FADE = 0.7;
      return {
        fadeMat,
        extra: front.tex,
        load: () => {
          imgs ??= it.shots.map((src) => {
            const img = Object.assign(new Image(), { decoding: 'async', src });
            img.decode().then(() => { img.ok = true; }, () => {});
            return img;
          });
        },
        near: (dt) => {
          since += dt;
          if (fading < 0) {
            if (since < HOLD) return false;
            const next = imgs?.[(i + 1) % imgs.length];
            if (!next?.ok) return false;
            i = (i + 1) % imgs.length;
            drawShot(front.canvas.getContext('2d'), next, it.note, mono);
            front.tex.needsUpdate = true;
            fadeMat.map = front.tex;
            fadeMat.opacity = 0;
            fade.visible = true;
            fading = 0;
            return true;
          }
          fading = Math.min(1, fading + dt / FADE);
          fadeMat.opacity = smooth(fading);
          if (fading >= 1) {
            mat.map = front.tex;
            fade.visible = false;
            [front, back] = [back, front];
            fading = -1;
            since = 0;
          }
          return true;
        },
      };
    }
    if (it.code) {
      // the whole file is on the texture; a plate in the panel's colour hides the lines not typed yet
      const box = codeLines(it.code, mono);
      const lines = box.ends.length;
      const px = SW / TEX_W;
      const part = (col, z) => {
        const m = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false, fog: false }));
        m.position.z = z;
        m.visible = false;
        g.add(m);
        return m;
      };
      const put = (m, x, y, w, h) => {
        m.scale.set((w * px) / SW, (h * px) / SH, 1);
        m.position.x = (x + w / 2) * px - SW / 2;
        m.position.y = screenY + SH / 2 - (y + h / 2) * px;
        m.visible = w > 0 && h > 0;
      };
      const plate = part('#0d0e11', 0.814);
      const cursor = part('#9fb2ff', 0.818);
      let shown = -1;
      let t = 0;
      return {
        parts: [plate, cursor],
        near: (dt) => {
          t += dt;
          // type a line every 0.16 s, hold the full file for 3 s, start again
          const n = Math.min(lines, Math.floor(t / 0.16) + 1);
          if (t > lines * 0.16 + 3) t = 0;
          if (n === shown) return false;
          shown = n;
          const y = box.top + box.lh * n;
          put(plate, 0, y, TEX_W, box.bottom - y);
          put(cursor, box.ends[n - 1] + box.cursor / 2, y - box.lh * 0.86, box.cursor, y > box.bottom ? 0 : box.lh * 0.72);
          return true;
        },
      };
    }
    return {};
  };
  const towers = items.map((it, i) => {
    const g = new THREE.Group();
    g.position.set(towerX[i], 0, towerZ);
    const body = new THREE.Mesh(towerGeo, towerMat);
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    const screenMat = new THREE.MeshBasicMaterial({ map: blank, toneMapped: false, fog: false });
    // the texture takes the final-size canvas now; a later size change would need a re-upload
    const canvas = paintPanel(it, mono, () => uploads.push(() => {
      renderer.initTexture(tex);
      if (screenMat.map === blank) screenMat.map = tex;
      dirty = true;
    }));
    const tex = screenTexture(canvas);
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, screenY, 0.81);
    g.add(body, edges, screen);
    world.add(g);
    return { g, screenMat, tex, x: towerX[i], live: liveScreen(it, canvas, tex, screenMat, g) };
  });
  // a video texture needs its own shader: build it up front with the others, not when the camera arrives
  const warm = towers.find((tw) => tw.live.vt);
  if (warm) {
    const m = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: warm.live.vt, toneMapped: false, fog: false }));
    m.visible = false;
    world.add(m);
  }
  // clear the bars a tower stands on
  const hidden = new Set();
  cells.forEach((c, i) => {
    const x = c.col * STEP - ox;
    const z = c.row * STEP - oz;
    if (towerX.some((tx) => Math.abs(x - tx) < (SW + 0.8) / 2 + 0.5) && Math.abs(z - towerZ) < 1.6) hidden.add(i);
  });

  /* ---------- labels (HTML, projected) ---------- */
  const tags = [];
  const addTag = (html, cls, pos, kind) => {
    const n = document.createElement('div');
    n.className = `absolute left-0 top-0 whitespace-nowrap will-change-transform ${cls}`;
    n.innerHTML = html;
    labelLayer.appendChild(n);
    tags.push({ n, pos, kind });
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let prevMonth = -1;
  for (let c = 0; c < cols; c++) {
    const first = cells.find((x) => x.col === c);
    if (!first) continue;
    const m = first.d.getMonth();
    if (m !== prevMonth && c < cols - 2) {
      addTag(`${MONTHS[m]} ${String(first.d.getFullYear()).slice(2)}`, 'font-mono text-[11px] text-[var(--dv-muted)]', new THREE.Vector3(c * STEP - ox, 0, frontZ + 1.2), 'month');
      prevMonth = m;
    }
  }
  addTag('<span class="px-2 py-1 bg-[var(--dv-ink)] text-[var(--dv-bg)]">HEAD → main</span>', 'font-mono text-[11px]', head.position.clone().add(new THREE.Vector3(0, 0, 1.4)), 'head');
  items.forEach((it, i) => addTag(`<span class="text-[var(--dv-muted)]">${String(i + 1).padStart(2, '0')}</span> ${it.title}`, 'font-mono text-[11.5px] text-[var(--dv-ink)]', new THREE.Vector3(towerX[i], TH + 0.7, towerZ), 'tower'));

  /* ---------- the camera route: a list of stops, with the travel between them ---------- */
  const fitDistance = () => {
    const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    return (cols * STEP + 6) / 2 / Math.tan(hfov / 2);
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const route = routeOf(items.length);
  const { tl, total } = route;
  const buildStops = () => {
    const d = fitDistance();
    const at = [
      // aimed above the city so it sits in the lower half, under the hero copy
      { pos: V(0, Math.sin(0.55) * d + 4, Math.cos(0.55) * d + 2), look: V(0, 15, 0) },
      { pos: V(-ox - 8, 3.2, frontZ + 24), look: V(-ox + 22, 3.2, frontZ - 4) },
    ];
    towers.forEach((t) => {
      const dist = 11.5;
      at.push({ pos: V(t.x - 4.6, screenY + 0.3, towerZ + 0.8 + dist), look: V(t.x - 2.2, screenY - 0.1, towerZ + 0.8) });
    });
    at.push({ pos: V(ox - 6, 34, frontZ + 34), look: V(ox - 14, 0, frontZ - 2) });
    return at.map((s, i) => ({ ...route.stops[i], ...s }));
  };
  let stops = buildStops();
  let curve = new THREE.CatmullRomCurve3(stops.map((s) => s.pos), false, 'centripetal', 0.4);

  /* ---------- theme ---------- */
  const color = new THREE.Color();
  let pal;
  const paint = () => {
    pal = document.documentElement.classList.contains('dark') ? PALETTE.dark : PALETTE.light;
    cells.forEach((c, i) => bars.setColorAt(i, color.set(pal.levels[level(c.n)])));
    bars.instanceColor.needsUpdate = true;
    scene.background = new THREE.Color(pal.fog);
    scene.fog = new THREE.Fog(pal.fog, 40, 160);
    ground.material.color.set(pal.ground);
    grid.material.color.set(pal.grid);
    hemi.intensity = 0.9 * pal.light;
    branchMat.color.set(pal.levels[3]);
    nodeMat.color.set(pal.levels[3]);
    towerMat.color.set(pal.tower);
    edgeMat.color.set(pal.edge);
    dirty = true;
  };
  paint();
  const themeObs = new MutationObserver(paint);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* ---------- size ---------- */
  let W = 1;
  let H = 1;
  const resize = () => {
    W = host.clientWidth || 1;
    H = host.clientHeight || 1;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    stops = buildStops();
    curve = new THREE.CatmullRomCurve3(stops.map((s) => s.pos), false, 'centripetal', 0.4);
    dirty = true;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  /* ---------- state from the page ---------- */
  const st = { p: 0, k: 0, px: 0, py: 0, tx: 0, ty: 0 };
  let presence = [];
  let stopsFn = null;
  const look = new THREE.Vector3();
  const pos = new THREE.Vector3();

  const place = (i, h) => {
    const c = cells[i];
    nd.position.set(c.col * STEP - ox, 0, c.row * STEP - oz);
    nd.scale.set(0.92, hidden.has(i) ? 0.0001 : Math.max(0.001, h), 0.92);
    nd.updateMatrix();
    bars.setMatrixAt(i, nd.matrix);
  };

  // where the camera is for scroll units u
  const sample = (u) => {
    const n = stops.length;
    let i = tl.findIndex((s) => u < s.leave);
    if (i < 0) i = n - 1;
    const s = tl[i];
    if (u >= s.arrive || i === 0) {
      // dwelling at stop i: hold, with a slow drift so it never freezes
      const k = Math.min(1, Math.max(0, (u - s.arrive) / Math.max(0.001, s.leave - s.arrive)));
      pos.copy(stops[i].pos).add(V(Math.sin(k * Math.PI) * 0.35, 0, -k * 0.6));
      look.copy(stops[i].look);
    } else {
      // travelling from i-1 to i along the curve
      const k = easeIO((u - s.travelStart) / (s.arrive - s.travelStart));
      curve.getPoint((i - 1 + k) / (n - 1), pos);
      look.lerpVectors(stops[i - 1].look, stops[i].look, smooth(k));
    }
    // how present each stop is: 1 while dwelling, fading over the last/first 40% of travel
    presence = tl.map((s, j) => {
      if (u >= s.arrive && u <= s.leave) return 1;
      const fade = 0.4 * (stops[j].travel || 1);
      if (u < s.arrive) return j === 0 ? 1 : Math.max(0, 1 - (s.arrive - u) / fade);
      const next = stops[j + 1];
      return Math.max(0, 1 - (u - s.leave) / (0.4 * (next ? next.travel : 1)));
    });
  };

  const v = new THREE.Vector3();
  const placeTags = () => {
    const camH = camera.position.y;
    tags.forEach(({ n, pos: p, kind }) => {
      v.copy(p).project(camera);
      const behind = v.z > 1 || Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3;
      let o = behind ? 0 : 1;
      if (kind === 'month') o *= camH < 20 ? 1 : 0.6;
      if (kind === 'tower') o *= presence.slice(2, 2 + items.length).some((x) => x > 0.5) ? 0 : 1;
      n.style.opacity = String(o);
      if (!o) return;
      const x = (v.x * 0.5 + 0.5) * W;
      const y = (-v.y * 0.5 + 0.5) * H;
      n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    });
  };

  /* ---------- loop ---------- */
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  let started = false; // shaders are ready
  let raf = 0;
  let last = -1;
  let t = 0;
  let grown = false;
  let slow = 0;
  // move a value toward its target; true while it is still on the way
  const chase = (key, to, k, eps) => {
    const d = to - st[key];
    if (Math.abs(d) < eps) { if (d) st[key] = to; return d !== 0; }
    st[key] += d * k;
    return true;
  };
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const gap = last < 0 ? 0 : now - last;
    last = now;
    const dt = Math.min(0.1, gap / 1000);
    t += dt;
    const ease = (r) => 1 - Math.exp(-dt * r);

    if (uploads.length) uploads.shift()();

    // bars rise in date order, oldest week first
    if (!grown) {
      const end = 0.4 + cols * 0.026 + 1;
      cells.forEach((c, i) => {
        const delay = 0.3 + c.col * 0.026 + c.row * 0.03;
        const k = still ? 1 : Math.min(1, Math.max(0, (t - delay) / 0.9));
        place(i, heightOf(c.n) * (1 - (1 - k) ** 3));
      });
      bars.instanceMatrix.needsUpdate = true;
      towers.forEach((tw, i) => {
        const k = still ? 1 : Math.min(1, Math.max(0, (t - 0.6 - i * 0.12) / 1.2));
        tw.g.scale.y = Math.max(0.001, 1 - (1 - k) ** 3);
      });
      if (still || t > end + 1.2) grown = true;
      dirty = true;
    }

    // smooth the scroll, same feel at any frame rate
    const moving = chase('k', st.p * total, ease(5.5), 0.0005);
    if (moving) dirty = true;
    if (chase('px', st.tx, ease(3), 0.0008)) dirty = true;
    if (chase('py', st.ty, ease(3), 0.0008)) dirty = true;
    towers.forEach(({ live }, i) => {
      const s = tl[2 + i];
      if (st.k > s.travelStart - 1.2) live.load?.();
      if (st.k > s.travelStart + 0.1 && st.k < s.leave + 0.6) { if (live.near?.(dt)) dirty = true; } else live.far?.();
    });

    // a screen too sharp for this GPU: step the resolution down until it keeps up
    if (moving && grown && gap > 0 && gap < 250) {
      slow = slow * 0.95 + gap * 0.05;
      const pr = renderer.getPixelRatio();
      if (slow > 23 && pr > 1) {
        renderer.setPixelRatio(Math.max(1, pr - 0.3));
        slow = 0;
      }
    }

    if (!dirty) return;
    dirty = false;
    sample(st.k);
    const dist = pos.distanceTo(look);
    camera.position.copy(pos);
    camera.position.x += st.px * 0.5;
    camera.position.y += st.py * 0.3;
    camera.lookAt(look);
    scene.fog.near = dist * 0.9;
    scene.fog.far = dist * 2.6 + 30;
    renderer.render(scene, camera);
    placeTags();
    stopsFn?.(presence);
    if (cv.style.opacity !== '1') cv.style.opacity = '1';
  };
  const run = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (started && visible) { last = -1; dirty = true; raf = requestAnimationFrame(loop); }
  };
  // nothing runs while the city is off screen
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) towers.forEach((tw) => tw.live.far?.());
    run();
  });
  io.observe(host);
  let gone = false;
  const begin = () => { if (!gone && !started) { started = true; run(); cityDrawn(); } };
  renderer.compileAsync(scene, camera).then(begin, begin);

  return {
    setProgress: (p) => { st.p = p; },
    setPointer: (x, y) => { st.tx = x; st.ty = y; },
    onStops: (fn) => { stopsFn = fn; },
    dispose: () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      tags.forEach(({ n }) => n.remove());
      towers.forEach((tw) => { tw.tex.dispose(); tw.live.vt?.dispose(); tw.live.extra?.dispose(); tw.live.fadeMat?.dispose(); tw.live.parts?.forEach((m) => m.material.dispose()); tw.screenMat.dispose(); });
      videos.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
      [boxGeo, towerGeo, edgeGeo, screenGeo].forEach((g) => g.dispose());
      blank.dispose();
      renderer.dispose();
      cv.remove();
    },
  };
};

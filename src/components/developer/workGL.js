import * as THREE from 'three';

/*
 * The Work stack drawn in WebGL (desktop only). Same layout as the CSS stack it
 * replaces: panels wait stacked back and up, the shown one flies out toward you.
 * What WebGL adds: the panel that leaves curls like a page, the one arriving
 * settles with a ripple, and fast scrolling sends a wave across every screen.
 *
 * createWorkGL({ host, box, items }) -> { apply(p), setTilt(x, y), setVelocity(v), dispose() } | null
 * items: [{ img?, note?, code?: { file, start, code, commit: { hash, msg, date } } }]
 */

export const TEX_W = 1600;
export const TEX_H = 1000;
const KW = /\b(const|let|return|if|for|of|export|function|true|false|new)\b/g;

export const monoFamily = () => {
  const s = document.createElement('span');
  s.className = 'font-mono';
  s.style.position = 'absolute';
  s.style.visibility = 'hidden';
  document.body.appendChild(s);
  const f = getComputedStyle(s).fontFamily;
  s.remove();
  return f || 'ui-monospace, Menlo, Consolas, monospace';
};

// one line of code as coloured runs, the same rules as paint() on the page
const runs = (line) => {
  const out = [];
  const ci = line.search(/\/\/|\/\*\*/);
  const body = ci >= 0 ? line.slice(0, ci) : line;
  body.split(/("[^"]*"|`[^`]*`)/g).forEach((p, i) => {
    if (i % 2) { out.push([p, '#e8c48a']); return; }
    p.split(KW).forEach((q, j) => out.push([q, j % 2 ? '#9fb2ff' : 'rgba(255,255,255,0.85)']));
  });
  if (ci >= 0) out.push([line.slice(ci), 'rgba(255,255,255,0.35)']);
  return out;
};

// where the typed lines sit on a code panel, in texture pixels
export const codeLines = (c, mono) => {
  const s = TEX_W / 700;
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${11.5 * s}px ${mono}`;
  return {
    top: 48 * s,
    lh: 11.5 * 1.65 * s,
    bottom: TEX_H - 34 * s,
    ends: c.code.split('\n').map((l) => 40 * s + ctx.measureText(l).width),
    cursor: 6.5 * s,
  };
};

export const drawCode = (ctx, c, mono) => {
  const s = TEX_W / 700; // the CSS panel is about 700px wide
  ctx.fillStyle = '#0d0e11';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const head = 36 * s;
  ctx.font = `${11 * s}px ${mono}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillText(c.file, 16 * s, head / 2);
  ctx.textAlign = 'right';
  ctx.fillText('public repo', TEX_W - 16 * s, head / 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(0, head, TEX_W, 2);
  const foot = 34 * s;
  ctx.fillRect(0, TEX_H - foot, TEX_W, 2);

  const lh = 11.5 * 1.65 * s;
  ctx.font = `${11.5 * s}px ${mono}`;
  c.code.split('\n').forEach((l, i) => {
    const y = head + 12 * s + lh * (i + 0.5);
    if (y > TEX_H - foot - lh * 0.3) return;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillText(String(c.start + i), 30 * s, y);
    ctx.textAlign = 'left';
    let x = 40 * s;
    runs(l).forEach(([t, col]) => {
      ctx.fillStyle = col;
      ctx.fillText(t, x, y);
      x += ctx.measureText(t).width;
    });
  });

  ctx.font = `${11 * s}px ${mono}`;
  const fy = TEX_H - foot / 2;
  let x = 16 * s;
  [[c.commit.hash, '#e8c48a'], [` ${c.commit.msg} `, 'rgba(255,255,255,0.5)'], [`· ${c.commit.date}`, 'rgba(255,255,255,0.3)']].forEach(([t, col]) => {
    ctx.fillStyle = col;
    ctx.fillText(t, x, fy);
    x += ctx.measureText(t).width;
  });
};

export const drawShot = (ctx, img, note, mono) => {
  const s = TEX_W / 700;
  ctx.fillStyle = '#e9e5dc';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const k = Math.max(TEX_W / img.naturalWidth, TEX_H / img.naturalHeight);
  const w = img.naturalWidth * k;
  ctx.drawImage(img, (TEX_W - w) / 2, 0, w, img.naturalHeight * k);
  if (note) {
    ctx.font = `${10.5 * s}px ${mono}`;
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(note).width;
    const h = 24 * s;
    const x = 12 * s;
    const y = TEX_H - 12 * s - h;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(x, y, tw + 16 * s, h);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(note, x + 8 * s, y + h / 2);
  }
};

// A panel (screenshot or real code) painted on a canvas; done() runs once it is drawn
export const paintPanel = (it, mono, done) => {
  const c = document.createElement('canvas');
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext('2d');
  const run = () => {
    if (it.code) { drawCode(ctx, it.code, mono); done(c); return; }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { drawShot(ctx, img, it.note, mono); done(c); };
    img.onerror = () => { ctx.fillStyle = '#e9e5dc'; ctx.fillRect(0, 0, TEX_W, TEX_H); done(c); };
    img.src = it.img;
  };
  (document.fonts?.ready || Promise.resolve()).then(run);
  return c;
};

const shadowTexture = () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.filter = 'blur(28px)';
  g.fillStyle = 'rgba(0,0,0,1)';
  g.fillRect(60, 60, 136, 136);
  const t = new THREE.CanvasTexture(c);
  return t;
};

const VERT = /* glsl */ `
uniform float uBend;
uniform float uWave;
uniform float uTime;
uniform float uH;
varying vec2 vUv;
varying float vShade;
void main() {
  vUv = uv;
  vec3 p = position;
  float y = uv.y;
  // the leaving panel curls: its bottom edge lifts toward you like a page
  float curl = uBend * (1.0 - y) * (1.0 - y) * 0.42 * uH;
  // a ripple that runs across the screen
  float ph = uv.x * 8.0 + y * 2.5 - uTime * 4.2;
  float rip = sin(ph) * uWave * 0.03 * uH;
  p.z += curl + rip;
  vShade = cos(ph) * uWave * 0.16 - uBend * (1.0 - y) * 0.22;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */ `
uniform sampler2D uTex;
uniform float uOpacity;
uniform float uWave;
varying vec2 vUv;
varying float vShade;
void main() {
  vec2 off = vec2(uWave * 0.0045, 0.0);
  vec4 c = texture2D(uTex, vUv);
  float r = texture2D(uTex, vUv + off).r;
  float b = texture2D(uTex, vUv - off).b;
  vec3 col = vec3(r, c.g, b) * (1.0 + vShade);
  // hairline edge, like the CSS border
  vec2 e = min(vUv, 1.0 - vUv);
  float edge = step(min(e.x * 1.6, e.y), 0.003);
  col = mix(col, vec3(0.6), edge * 0.65);
  gl_FragColor = vec4(col, uOpacity);
}`;

export const createWorkGL = ({ host, box, items }) => {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 6000);
  const stage = new THREE.Group();
  stage.rotation.order = 'YXZ';
  scene.add(stage);

  const mono = monoFamily();
  const shadowTex = shadowTexture();
  const geo = new THREE.PlaneGeometry(1, 1, 48, 30);
  const sgeo = new THREE.PlaneGeometry(1, 1);
  let ready = 0;
  const onReady = { fn: null };

  const panels = items.map((it) => {
    const c = document.createElement('canvas');
    c.width = TEX_W;
    c.height = TEX_H;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      uniforms: { uTex: { value: tex }, uOpacity: { value: 1 }, uWave: { value: 0 }, uBend: { value: 0 }, uTime: { value: 0 }, uH: { value: 1 } },
    });
    const mesh = new THREE.Mesh(geo, mat);
    const smat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false, depthTest: false });
    const shadow = new THREE.Mesh(sgeo, smat);
    shadow.renderOrder = -1; // every shadow first, so panels behind are not darkened by the ones in front
    const holder = new THREE.Group();
    holder.add(shadow, mesh);
    stage.add(holder);

    const done = () => { tex.needsUpdate = true; ready += 1; if (ready === items.length) onReady.fn?.(); };
    const paint = () => {
      if (it.code) { drawCode(ctx, it.code, mono); done(); return; }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { drawShot(ctx, img, it.note, mono); done(); };
      img.onerror = () => { ctx.fillStyle = '#e9e5dc'; ctx.fillRect(0, 0, TEX_W, TEX_H); done(); };
      img.src = it.img;
    };
    (document.fonts?.ready || Promise.resolve()).then(paint);
    return { holder, mesh, shadow, mat, smat };
  });

  // sizes: world units are CSS pixels at z = 0, like the CSS stack (perspective 1800px)
  let W = 1;
  let H = 1;
  let pw = 1;
  let ph = 1;
  const resize = () => {
    const r = host.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    const D = 1800;
    camera.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI;
    camera.aspect = W / H;
    camera.position.set(0, 0, D);
    // the stack's vanishing point sits at the centre of its box
    const bx = b.left - r.left + b.width / 2;
    const by = b.top - r.top + b.height / 2;
    camera.setViewOffset(W, H, W / 2 - bx, H / 2 - by, W, H);
    camera.updateProjectionMatrix();
    pw = b.width;
    ph = (b.width * 10) / 16;
    panels.forEach(({ mesh, shadow, mat }) => {
      mesh.scale.set(pw, ph, 1);
      mat.uniforms.uH.value = ph;
      shadow.scale.set(pw * 1.55, ph * 1.7, 1);
      shadow.position.set(0, -ph * 0.12, -2);
    });
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // state written by the page
  const st = { p: 0, tx: 0, ty: 0, x: 0, y: 0, vel: 0, wave: 0 };
  const layout = () => {
    panels.forEach(({ holder, mesh, mat, smat }, i) => {
      const d = i - st.p;
      const u = mat.uniforms;
      let o;
      if (d < 0) {
        const k = -d;
        holder.position.set(-k * 0.18 * pw, -k * 0.3 * ph, k * 360);
        holder.rotation.set((k * 10 * Math.PI) / 180, (k * 8 * Math.PI) / 180, 0);
        o = Math.max(0, 1 - k * 2.1);
        u.uBend.value = Math.min(1, k * 1.4);
        u.uWave.value = st.wave + k * 0.6;
      } else {
        holder.position.set(-d * 0.05 * pw, d * 0.07 * ph, -d * 230);
        holder.rotation.set(0, 0, 0);
        o = d > 3.4 ? 0 : 1 - d * 0.2;
        u.uBend.value = 0;
        // the panel coming forward settles with a ripple
        u.uWave.value = st.wave + (d < 1 ? Math.sin(Math.PI * d) * 0.9 : 0);
      }
      u.uOpacity.value = o;
      smat.opacity = 0.42 * o * (d < 0 ? 0.5 : 1);
      holder.visible = o > 0.003;
      mesh.renderOrder = 100 - Math.round(d * 10);
    });
  };

  const clock = new THREE.Clock();
  let raf = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (ready < items.length) return;
    const t = clock.getElapsedTime();
    st.x += (st.tx - st.x) * 0.06;
    st.y += (st.ty - st.y) * 0.06;
    st.wave += (Math.min(1, Math.abs(st.vel) / 2600) - st.wave) * 0.08;
    st.vel *= 0.9;
    stage.rotation.y = ((-18 + st.x) * Math.PI) / 180;
    stage.rotation.x = (-(6 + st.y) * Math.PI) / 180;
    panels.forEach(({ mat }) => { mat.uniforms.uTime.value = t; });
    layout();
    renderer.render(scene, camera);
  };
  // only runs while on screen
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) raf = requestAnimationFrame(loop);
  }, { rootMargin: '200px' });
  io.observe(host);

  return {
    whenReady: (fn) => { if (ready === items.length) fn(); else onReady.fn = fn; },
    apply: (p) => { st.p = p; },
    setTilt: (x, y) => { st.tx = x; st.ty = y; },
    setVelocity: (v) => { st.vel = v; },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      panels.forEach(({ mat, smat }) => { mat.uniforms.uTex.value.dispose(); mat.dispose(); smat.dispose(); });
      geo.dispose();
      sgeo.dispose();
      shadowTex.dispose();
      renderer.dispose();
      cv.remove();
    },
  };
};

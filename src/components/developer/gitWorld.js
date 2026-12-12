import { createSprite } from '../journey/sprite';

/*
 * The developer page's world: a commit graph Ahmed walks along.
 * World units are CSS pixels at zoom 1. The main line is the ground (y = 0);
 * the feature branch runs above it (negative y). Scroll decides where he is;
 * the page passes `x` (world position) and `stand` (0 walking .. 1 stopped).
 */

export const BRANCH_Y = -190;

// Deterministic decorative short hash for a label
export const shortHash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
};

const CODE = [
  'export async function runJob(clientId) {', 'await withLock(`job:${clientId}`, sync);', 'const orders = await db.select().from(orders)',
  "  .where(eq(orders.clientId, id));", 'if (!res.ok) throw new Error(res.statusText);', 'const plan = await agent.plan(spec);',
  'test("checkout works", async ({ page }) => {', "await page.getByRole('button', { name: 'Pay' }).click();", 'type Role = "owner" | "manager" | "sales";',
  'app.post("/api/webhooks/shopify", verify, handler);', 'const { data } = await gemini.generate(prompt);', 'git commit -m "feat: per-client pipeline"',
  'SELECT count(*) FROM jobs WHERE status = \'failed\';', 'npx playwright test --reporter=html', 'useLayoutEffect(() => gsap.context(...), []);',
  'router.get("/health", (_, r) => r.json({ ok: true }));', 'export default defineConfig({ plugins: [react()] });', 'const shadow = await runShadow(job);',
  'await mcp.tool("query_orders", schema, fn);', 'git merge --no-ff feat/ai-tools', 'pnpm drizzle-kit migrate', 'expect(await res.json()).toEqual(fixture);',
];

const rng = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const palette = (dark) => (dark
  ? { bg0: '#07090e', bg1: '#0d1220', dot: 'rgba(255,255,255,0.05)', code: [0.05, 0.08, 0.12], codeRGB: '170,190,255', main: '#4f7cff', branch: '#2fd27a', node: '#0b0f19', label: 'rgba(255,255,255,0.82)', soft: 'rgba(255,255,255,0.42)', shade: 0.05 }
  : { bg0: '#f7f8fb', bg1: '#e9edf6', dot: 'rgba(10,20,40,0.07)', code: [0.07, 0.1, 0.14], codeRGB: '40,60,110', main: '#2f5bea', branch: '#12a35a', node: '#ffffff', label: 'rgba(12,18,32,0.85)', soft: 'rgba(12,18,32,0.45)', shade: 0 });

export const createGitWorld = (canvas, { stops, forkX, mergeX, endX }) => {
  const g = canvas.getContext('2d');
  const sprite = createSprite();
  const flat = () => 0;
  const r = rng(7);
  // Three parallax layers of code, placed once in their own space
  const layers = [0.25, 0.5, 0.8].map((depth, li) => Array.from({ length: 34 }, () => ({
    x: r() * (endX * depth + 3000) - 600, y: r(), text: CODE[Math.floor(r() * CODE.length)], depth, size: 11 + li * 2.5,
  })));
  const pulses = Array.from({ length: 10 }, (_, i) => ({ u: r(), s: 0.04 + r() * 0.05, lane: i % 3 === 0 ? 'branch' : 'main' }));

  let W = 1, H = 1, dpr = 1;
  const resize = () => {
    const b = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = b.width; H = b.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  // Branch y at world x (eases up after the fork and down before the merge)
  const branchY = (x) => {
    const ease = (t) => t * t * (3 - 2 * t);
    if (x <= forkX || x >= mergeX) return null;
    const up = Math.min(1, (x - forkX) / 260);
    const down = Math.min(1, (mergeX - x) / 260);
    return BRANCH_Y * ease(Math.min(up, down));
  };

  const render = ({ x, stand, t, active, look }) => {
    const dark = document.documentElement.classList.contains('dark');
    const P = palette(dark);
    const small = W < 768;
    const z = small ? 0.62 : Math.min(1, H / 900);
    const heroX = W * (small ? 0.26 : 0.3);
    const groundY = H * (small ? 0.8 : 0.74);
    const camX = x - heroX / z;
    const sx = (wx) => (wx - camX) * z;
    const sy = (wy) => groundY + wy * z;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, P.bg0);
    bg.addColorStop(1, P.bg1);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // dot grid, drifting slowly with the camera
    g.fillStyle = P.dot;
    const gap = 28;
    const ox = -((camX * z * 0.15) % gap);
    for (let gx = ox; gx < W; gx += gap) for (let gy = 10; gy < H; gy += gap) g.fillRect(gx, gy, 1.5, 1.5);

    // code layers
    g.textBaseline = 'middle';
    layers.forEach((layer, li) => {
      g.font = `${layer[0].size * (small ? 0.85 : 1)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      g.fillStyle = `rgba(${P.codeRGB},${P.code[li]})`;
      layer.forEach((c) => {
        const px = c.x - camX * c.depth * z;
        if (px < -500 || px > W + 50) return;
        g.fillText(c.text, px, c.y * groundY * 0.92 + 30);
      });
    });

    const line = (color, width, glow) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.shadowColor = color;
      g.shadowBlur = glow;
    };

    // main line
    line(P.main, 3, 14);
    g.beginPath();
    g.moveTo(Math.max(0, sx(-200)), sy(0));
    g.lineTo(Math.min(W, sx(endX + 160)), sy(0));
    g.stroke();
    // dashed future past HEAD
    g.setLineDash([6, 8]);
    line(P.soft, 2, 0);
    g.beginPath();
    g.moveTo(sx(endX + 160), sy(0));
    g.lineTo(W + 40, sy(0));
    g.stroke();
    g.setLineDash([]);

    // branch
    line(P.branch, 3, 14);
    g.beginPath();
    for (let wx = forkX; wx <= mergeX; wx += 12) {
      const by = branchY(wx) ?? 0;
      if (wx === forkX) g.moveTo(sx(wx), sy(by)); else g.lineTo(sx(wx), sy(by));
    }
    g.lineTo(sx(mergeX), sy(0));
    g.stroke();
    g.shadowBlur = 0;

    // pulses travelling along the lines
    pulses.forEach((p) => {
      p.u = (p.u + p.s * 0.016) % 1;
      let wx, wy, col;
      if (p.lane === 'branch') { wx = forkX + (mergeX - forkX) * p.u; wy = branchY(wx) ?? 0; col = P.branch; } else { wx = -200 + (endX + 360) * p.u; wy = 0; col = P.main; }
      const px = sx(wx);
      if (px < -20 || px > W + 20) return;
      const grd = g.createRadialGradient(px, sy(wy), 0, px, sy(wy), 14);
      grd.addColorStop(0, col);
      grd.addColorStop(1, 'transparent');
      g.fillStyle = grd;
      g.fillRect(px - 14, sy(wy) - 14, 28, 28);
    });

    // branch labels near the fork
    g.font = `600 ${small ? 10 : 11.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    const tag = (text, px, py, color) => {
      const w = g.measureText(text).width + 16;
      g.fillStyle = color;
      g.globalAlpha = 0.14;
      g.beginPath();
      g.roundRect(px, py - 11, w, 22, 11);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = color;
      g.fillText(text, px + 8, py + 0.5);
    };
    tag('main', sx(-160), sy(0) - 30, P.main);
    tag('feat/ai-tools', sx(forkX + 120), sy(BRANCH_Y) - 30, P.branch);

    // commits
    stops.forEach((s, i) => {
      const wy = s.lane === 'branch' ? BRANCH_Y : 0;
      const px = sx(s.x), py = sy(wy);
      if (px < -200 || px > W + 200) return;
      const col = s.lane === 'branch' ? P.branch : P.main;
      const on = i === active;
      if (on) {
        const k = (t * 1.2) % 1;
        g.strokeStyle = col;
        g.globalAlpha = 1 - k;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(px, py, 12 + k * 26, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      }
      g.fillStyle = P.node;
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(px, py, on ? 11 : 8, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      if (on) {
        g.fillStyle = col;
        g.beginPath();
        g.arc(px, py, 4.5, 0, Math.PI * 2);
        g.fill();
      }
      // label
      g.font = `${small ? 10 : 11.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      g.fillStyle = P.soft;
      const below = s.lane === 'main';
      g.textAlign = 'center';
      g.fillText(s.hash, px, below ? py + 30 : py - 28);
      g.font = `600 ${small ? 11 : 13}px ui-sans-serif, system-ui, sans-serif`;
      g.fillStyle = on ? P.label : P.soft;
      g.fillText(s.short, px, below ? py + 48 : py - 46);
      if (s.when) {
        g.font = `${small ? 9.5 : 10.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        g.fillStyle = P.soft;
        g.fillText(s.when, px, below ? py + 64 : py - 62);
      }
      g.textAlign = 'left';
      // HEAD pointer
      if (s.head) tag('HEAD → main', px + 18, py - 30, P.main);
      // dashed link from a branch commit down to Ahmed while it is open
      if (on && s.lane === 'branch') {
        g.setLineDash([3, 6]);
        g.strokeStyle = col;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(px, py + 14);
        g.lineTo(sx(x), sy(-150));
        g.stroke();
        g.setLineDash([]);
      }
    });

    // Ahmed, with a soft glow on the floor under him
    const ax = sx(x), ay = sy(0);
    const floor = g.createRadialGradient(ax, ay, 0, ax, ay, 90 * z);
    floor.addColorStop(0, dark ? 'rgba(120,150,255,0.28)' : 'rgba(47,91,234,0.16)');
    floor.addColorStop(1, 'transparent');
    g.fillStyle = floor;
    g.fillRect(ax - 90 * z, ay - 30 * z, 180 * z, 60 * z);
    sprite(g, { dpr, z: z * 0.95, sx: ax, sy: ay, x, face: 1, t, look, stand, ground: flat, shade: P.shade });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    return { ax, ay, z, groundY, small };
  };

  resize();
  return { render, resize };
};

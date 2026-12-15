import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ACTIVITY } from '../../data/devActivity';
import { cityDrawn } from '../../utils/warmUp';

/*
 * The hero's 3D contribution graph: one column per day of real commits.
 * Bars grow in on load, the city drifts with the pointer, and as the hero
 * scrolls away the camera rises until it reads like the flat GitHub graph.
 * onHover(day | null) reports the day under the pointer; onFail() asks for the 2D graph.
 */

const level = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4);
const PALETTE = {
  dark: { zero: '#1f2126', levels: ['#1f2126', '#3a4a8f', '#5068d6', '#7d93ff', '#c3cfff'], fog: '#0f1012', light: 1.0 },
  light: { zero: '#dcd8ce', levels: ['#dcd8ce', '#b7c3f5', '#7f97f7', '#4a6bff', '#2443d6'], fog: '#f3f0e9', light: 1.25 },
};

export const CommitCity = ({ onHover, onFail, weeks = 53, shift = 0 }) => {
  const mount = useRef(null);
  const hoverRef = useRef(onHover);
  useEffect(() => { hoverRef.current = onHover; }, [onHover]);

  useEffect(() => {
    const el = mount.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onFail?.();
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';

    // Days, laid out like the GitHub graph: columns are weeks, rows are weekdays
    const start = new Date(`${ACTIVITY.start}T00:00:00`);
    const lead = start.getDay();
    const all = [...Array(lead).fill(null), ...ACTIVITY.days.map((n, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return { n, d, log: ACTIVITY.log[i] || null };
    })];
    const totalCols = Math.ceil(all.length / 7);
    const firstCol = Math.max(0, totalCols - weeks);
    const cells = [];
    for (let c = firstCol; c < totalCols; c++) {
      for (let r = 0; r < 7; r++) {
        const day = all[c * 7 + r];
        if (day) cells.push({ ...day, col: c - firstCol, row: r });
      }
    }
    const cols = totalCols - firstCol;
    const STEP = 1.25;
    const heightOf = (n) => (n === 0 ? 0.12 : 0.5 + Math.sqrt(n) * 1.05);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 500);
    const group = new THREE.Group();
    scene.add(group);

    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
    const mesh = new THREE.InstancedMesh(geo, mat, cells.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(mesh);

    // The main branch runs along the front of the city: one node per day with commits, HEAD at today
    const frontZ = 6 * STEP / 2 + 1.7;
    const branchMat = new THREE.MeshBasicMaterial({ color: 0x4a6bff });
    const branch = new THREE.Mesh(new THREE.BoxGeometry(cols * STEP + 1.5, 0.08, 0.08), branchMat);
    branch.position.set(0, 0.05, frontZ);
    group.add(branch);
    const nodeCells = cells.filter((c) => c.n > 0);
    const nodeGeo = new THREE.SphereGeometry(0.2, 12, 8);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x4a6bff });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCells.length);
    const nd = new THREE.Object3D();
    nodeCells.forEach((c, i) => {
      nd.position.set(c.col * STEP - ((cols - 1) * STEP) / 2 + (c.row - 3) * 0.16, 0.05, frontZ);
      nd.scale.setScalar(0.6 + Math.min(1.4, Math.sqrt(c.n) * 0.3));
      nd.updateMatrix();
      nodes.setMatrixAt(i, nd.matrix);
    });
    group.add(nodes);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    head.position.set(((cols - 1) * STEP) / 2 + 0.9, 0.05, frontZ);
    group.add(head);

    // HTML labels pinned to points in the city
    const layer = document.createElement('div');
    layer.className = 'absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-700';
    layer.style.opacity = '0';
    el.appendChild(layer);
    const labels = [];
    const addLabel = (html, cls, pos, anchor = 'center') => {
      const n = document.createElement('div');
      n.className = `absolute left-0 top-0 whitespace-nowrap ${cls}`;
      n.innerHTML = html;
      layer.appendChild(n);
      labels.push({ n, pos, anchor, half: 0 });
    };
    const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let prevMonth = -1;
    for (let c = 0; c < cols; c++) {
      const first = cells.find((x) => x.col === c);
      if (!first) continue;
      const m = first.d.getMonth();
      if (m !== prevMonth && c < cols - 2) {
        addLabel(MONTHS[m], 'font-mono text-[10.5px] text-[var(--dv-muted)]', new THREE.Vector3(c * STEP - ((cols - 1) * STEP) / 2, 0, frontZ + 1.1));
        prevMonth = m;
      }
    }
    addLabel('<span class="px-2 py-1 bg-[var(--dv-ink)] text-[var(--dv-bg)]">HEAD → main</span>', 'font-mono text-[10.5px]', head.position.clone().add(new THREE.Vector3(0, 0, 1.3)));
    // the busiest days, kept apart, with that day's real latest commit
    const picks = [];
    [...cells].filter((c) => c.log).sort((a, b) => b.n - a.n).forEach((c) => {
      if (c.col < cols - 3 && picks.length < (cols < 40 ? 1 : 3) && picks.every((p) => Math.abs(p.col - c.col) > (cols < 40 ? 8 : 13))) picks.push(c);
    });
    const fmtDay = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    picks.forEach((c) => {
      const msg = c.log.msg.length > 46 ? `${c.log.msg.slice(0, 45)}…` : c.log.msg;
      addLabel(
        `<div class="border border-[var(--dv-line-strong)] bg-[var(--dv-bg)]/85 backdrop-blur px-2.5 py-1.5 font-mono text-[10.5px] leading-[1.5]"><div class="text-[var(--dv-muted)]">${fmtDay(c.d)} · ${esc(c.log.repos[0])} · ${c.n} commits</div><div class="text-[var(--dv-ink)]"><span class="text-[var(--dv-accent)]">${c.log.hash}</span> ${esc(msg)}</div></div><div class="mx-auto w-px h-5 bg-[var(--dv-line-strong)]"></div>`,
        '',
        new THREE.Vector3(c.col * STEP - ((cols - 1) * STEP) / 2, heightOf(c.n) + 0.2, c.row * STEP - (6 * STEP) / 2),
        'bottom',
      );
    });
    const v = new THREE.Vector3();
    const placeLabels = () => {
      labels.forEach((l) => {
        const { n, pos, anchor } = l;
        v.copy(pos).applyMatrix4(group.matrixWorld).project(camera);
        if (v.z > 1) { n.style.visibility = 'hidden'; return; }
        n.style.visibility = '';
        let x = (v.x * 0.5 + 0.5) * W;
        // keep the commit tags inside the frame
        if (anchor === 'bottom') {
          l.half ||= n.offsetWidth / 2 + 12; // measured once: reading it every frame forces a layout
          x = Math.min(W - l.half, Math.max(l.half, x));
        }
        const y = (-v.y * 0.5 + 0.5) * H;
        n.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${anchor === 'bottom' ? '-100%' : '-50%'})`;
      });
    };

    const hemi = new THREE.HemisphereLight(0xffffff, 0x445066, 0.9);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-30, 60, 40);
    const rim = new THREE.DirectionalLight(0x8fa2ff, 0.7);
    rim.position.set(40, 20, -40);
    scene.add(hemi, sun, rim);

    const dummy = new THREE.Object3D();
    const ox = ((cols - 1) * STEP) / 2;
    const oz = (6 * STEP) / 2;
    const place = (i, h) => {
      const c = cells[i];
      dummy.position.set(c.col * STEP - ox, 0, c.row * STEP - oz);
      dummy.scale.set(0.92, Math.max(0.001, h), 0.92);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    };

    const color = new THREE.Color();
    let pal;
    const paint = () => {
      pal = document.documentElement.classList.contains('dark') ? PALETTE.dark : PALETTE.light;
      cells.forEach((c, i) => mesh.setColorAt(i, color.set(pal.levels[level(c.n)])));
      mesh.instanceColor.needsUpdate = true;
      scene.fog = new THREE.Fog(pal.fog, 60, 150); // near/far follow the camera distance in the loop
      hemi.intensity = 0.9 * pal.light;
      branchMat.color.set(pal.levels[3]);
      nodeMat.color.set(pal.levels[3]);
    };
    paint();
    const themeObs = new MutationObserver(paint);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Size and camera framing
    let W = 1, H = 1;
    const resize = () => {
      labels.forEach((l) => { l.half = 0; });
      W = el.clientWidth || 1;
      H = el.clientHeight || 1;
      renderer.setSize(W, H, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = W / H;
      // push the city down the frame so the hero text has the top
      camera.setViewOffset(W, H, 0, -H * shift, W, H);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // distance that fits the city's width in view
    const fitDistance = () => {
      const width = cols * STEP + 4;
      const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
      return (width / 2) / Math.tan(hfov / 2);
    };

    // Pointer: drift + hover
    const pointer = new THREE.Vector2(0, 0);
    const target = { x: 0, y: 0 };
    const ray = new THREE.Raycaster();
    let hovered = -1;
    let inside = false;
    const onMove = (e) => {
      const b = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      pointer.y = -((e.clientY - b.top) / b.height) * 2 + 1;
      target.x = pointer.x;
      target.y = pointer.y;
      inside = true;
    };
    const onLeave = () => {
      inside = false;
      target.x = 0;
      target.y = 0;
      if (hovered >= 0) {
        mesh.setColorAt(hovered, color.set(pal.levels[level(cells[hovered].n)])); mesh.instanceColor.needsUpdate = true;
        place(hovered, heightOf(cells[hovered].n)); mesh.instanceMatrix.needsUpdate = true;
      }
      hovered = -1;
      hoverRef.current?.(null);
    };
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);

    // Scroll: 0 at the top of the page, 1 once the hero has scrolled away
    let scrollK = 0;
    const onScroll = () => {
      const b = el.getBoundingClientRect();
      scrollK = Math.min(1, Math.max(0, -b.top / (window.innerHeight * 0.9)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let visible = true;
    let ready = false;
    let gone = false;
    let raf = 0;
    let last = -1;
    let t = 0;
    let rx = 0, ry = 0, k = 0;
    let lift = 0, liftV = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (last >= 0) t += Math.min(0.1, (now - last) / 1000);
      last = now;

      // Bars grow in a wave from the oldest week to today
      const growing = !still && t < 0.6 + cols * 0.028 + 1.2;
      if (growing || t < 0.1 || still) {
        cells.forEach((c, i) => {
          const delay = 0.3 + c.col * 0.028 + c.row * 0.03;
          const p = still ? 1 : Math.min(1, Math.max(0, (t - delay) / 0.9));
          const e = 1 - (1 - p) ** 3;
          place(i, heightOf(c.n) * e);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }

      // camera: angled view, rising to top-down as the hero scrolls away
      k += (scrollK - k) * 0.12;
      const d = fitDistance();
      rx += (target.y * 0.12 - rx) * 0.06;
      ry += (target.x * 0.22 - ry) * 0.06;
      const idle = still ? 0 : Math.sin(t * 0.25) * 0.05;
      group.rotation.y = ry + idle;
      const tilt = THREE.MathUtils.lerp(0.62 + rx, 1.5, k); // radians above the horizon
      const dist = d * THREE.MathUtils.lerp(0.95, 0.78, k); // dolly in as it turns top-down
      camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
      scene.fog.near = dist * 0.85;
      scene.fog.far = dist * 2.2;
      camera.lookAt(0, THREE.MathUtils.lerp(1.2, 0, k), 0);

      // hover
      if (inside) {
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObject(mesh)[0];
        const id = hit ? hit.instanceId : -1;
        if (id !== hovered) {
          if (hovered >= 0) {
            mesh.setColorAt(hovered, color.set(pal.levels[level(cells[hovered].n)]));
            if (!growing) { place(hovered, heightOf(cells[hovered].n)); mesh.instanceMatrix.needsUpdate = true; }
          }
          lift = 0; liftV = 0;
          if (id >= 0) mesh.setColorAt(id, color.set('#ffffff'));
          mesh.instanceColor.needsUpdate = true;
          hovered = id;
          hoverRef.current?.(id >= 0 ? cells[id] : null);
        }
      }
      // the hovered bar lifts a little, with a spring
      if (hovered >= 0 && !growing && (Math.abs(1 - lift) > 0.002 || Math.abs(liftV) > 0.002)) {
        liftV += (1 - lift) * 0.16;
        liftV *= 0.72;
        lift += liftV;
        const h = heightOf(cells[hovered].n);
        place(hovered, h + (0.35 + h * 0.12) * lift);
        mesh.instanceMatrix.needsUpdate = true;
      }
      renderer.render(scene, camera);
      group.updateMatrixWorld();
      placeLabels();
      if (layer.style.opacity === '0' && (still || t > 0.6 + cols * 0.028)) layer.style.opacity = '1';
    };
    // Only runs while on screen, and only once the shaders are built (they compile off the main thread)
    const run = () => {
      cancelAnimationFrame(raf);
      if (ready && visible && !gone) { last = -1; raf = requestAnimationFrame(loop); }
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    io.observe(el);
    const begin = () => { ready = true; run(); cityDrawn(); };
    renderer.compileAsync(scene, camera).then(begin, begin);

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      window.removeEventListener('scroll', onScroll);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerleave', onLeave);
      layer.remove();
      nodeGeo.dispose();
      nodeMat.dispose();
      branchMat.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFail, weeks, shift]);

  return <div ref={mount} className="absolute inset-0" />;
};

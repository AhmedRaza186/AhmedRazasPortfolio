import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ACTIVITY } from '../../data/devActivity';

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
      return { n, d };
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
    };
    paint();
    const themeObs = new MutationObserver(paint);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Size and camera framing
    let W = 1, H = 1;
    const resize = () => {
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
      if (hovered >= 0) { mesh.setColorAt(hovered, color.set(pal.levels[level(cells[hovered].n)])); mesh.instanceColor.needsUpdate = true; }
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

    // Only draw while on screen
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    let raf = 0;
    let t0 = -1;
    let rx = 0, ry = 0, k = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (t0 < 0) t0 = now;
      const t = (now - t0) / 1000;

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
      const dist = d * THREE.MathUtils.lerp(0.95, 1.08, k);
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
          if (hovered >= 0) mesh.setColorAt(hovered, color.set(pal.levels[level(cells[hovered].n)]));
          if (id >= 0) mesh.setColorAt(id, color.set('#ffffff'));
          mesh.instanceColor.needsUpdate = true;
          hovered = id;
          hoverRef.current?.(id >= 0 ? cells[id] : null);
        }
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      window.removeEventListener('scroll', onScroll);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerleave', onLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFail, weeks, shift]);

  return <div ref={mount} className="absolute inset-0" />;
};

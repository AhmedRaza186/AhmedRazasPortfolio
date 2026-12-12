import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Hero object: a luminous sphere made of thousands of points that breathe,
 * wrapped in a soft halo, with a few sparks orbiting it. `progress.current`
 * (0..1, set by the page's scroll) grows and dims it as the hero scrolls away.
 * Theme-aware; pauses off screen; one still frame under reduced motion.
 */
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';

const glowTexture = (stops) => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
};

export const DevOrb = ({ progress, className = '' }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 10;
    const orb = new THREE.Group();
    scene.add(orb);
    scene.position.y = 0.75; // sit above the headline

    // Points on a sphere (fibonacci), each with its own phase for the breathing.
    const N = small ? 2200 : 4200;
    const base = new Float32Array(N * 3);
    const phase = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const t = Math.PI * (3 - Math.sqrt(5)) * i;
      base.set([Math.cos(t) * r * 2, y * 2, Math.sin(t) * r * 2], i * 3);
      phase[i] = Math.random() * Math.PI * 2;
    }
    const pos = new Float32Array(base);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dot = glowTexture([[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
    const pmat = new THREE.PointsMaterial({ size: small ? 0.05 : 0.04, map: dot, transparent: true, depthWrite: false });
    orb.add(new THREE.Points(geo, pmat));

    // Inner core and outer halo: camera-facing sprites.
    const coreTex = glowTexture([[0, 'rgba(255,255,255,0.95)'], [0.35, 'rgba(255,255,255,0.55)'], [0.7, 'rgba(255,255,255,0.08)'], [1, 'rgba(255,255,255,0)']]);
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: coreTex, transparent: true, depthWrite: false }));
    core.scale.set(4.6, 4.6, 1);
    scene.add(core);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: coreTex, transparent: true, depthWrite: false, opacity: 0.35 }));
    halo.scale.set(11, 11, 1);
    scene.add(halo);

    // Sparks on tilted orbits.
    const S = 7;
    const sparks = Array.from({ length: S }, (_, i) => ({ r: 2.5 + (i % 3) * 0.35, s: 0.25 + Math.random() * 0.35, a: Math.random() * 6.28, tilt: (i / S) * Math.PI }));
    const spos = new Float32Array(S * 3);
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const smat = new THREE.PointsMaterial({ size: 0.16, map: dot, transparent: true, depthWrite: false });
    scene.add(new THREE.Points(sgeo, smat));

    const paint = () => {
      const dark = document.documentElement.classList.contains('dark');
      const accent = new THREE.Color(css('--color-accent'));
      const blend = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      pmat.color.set(dark ? '#eef2ff' : '#1d2a44');
      pmat.opacity = dark ? 0.85 : 0.75;
      core.material.color.set(dark ? '#dfe7ff' : '#ffffff');
      core.material.opacity = dark ? 0.9 : 0.85;
      halo.material.color.copy(dark ? new THREE.Color('#9fb4ff') : new THREE.Color('#ffffff'));
      smat.color.copy(accent);
      [pmat, core.material, halo.material, smat].forEach((m) => { m.blending = blend; m.needsUpdate = true; });
    };
    paint();
    const themeObs = new MutationObserver(paint);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const resize = () => {
      const w = mount.clientWidth || 1, h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.8 ? 14 : 10;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const target = { x: 0, y: 0 };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.5;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let time = 0;
    const step = (dt) => {
      time += dt;
      for (let i = 0; i < N; i++) {
        const k = 1 + Math.sin(time * 0.9 + phase[i]) * 0.025;
        pos[i * 3] = base[i * 3] * k;
        pos[i * 3 + 1] = base[i * 3 + 1] * k;
        pos[i * 3 + 2] = base[i * 3 + 2] * k;
      }
      geo.attributes.position.needsUpdate = true;
      orb.rotation.y += dt * 0.08;
      orb.rotation.x += (target.y - orb.rotation.x) * 0.04;
      orb.rotation.z += (target.x * 0.4 - orb.rotation.z) * 0.04;
      sparks.forEach((s, i) => {
        s.a += dt * s.s;
        const x = Math.cos(s.a) * s.r, z = Math.sin(s.a) * s.r;
        spos[i * 3] = x;
        spos[i * 3 + 1] = z * Math.sin(s.tilt);
        spos[i * 3 + 2] = z * Math.cos(s.tilt);
      });
      sgeo.attributes.position.needsUpdate = true;
      const p = progress?.current || 0;
      const scale = 1 + p * 0.9;
      orb.scale.setScalar(scale);
      core.scale.setScalar(4.6 * scale);
      halo.scale.setScalar(11 * (1 + p * 0.4));
      halo.material.opacity = 0.35 * (1 - p) + 0.05;
      renderer.domElement.style.opacity = String(1 - p * 0.85);
      core.scale.z = halo.scale.z = 1;
    };

    let raf = 0, visible = true, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      step(dt);
      renderer.render(scene, camera);
    };
    if (reduced) { step(0); renderer.render(scene, camera); } else raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); });
    io.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect(); themeObs.disconnect();
      window.removeEventListener('pointermove', onMove);
      [geo, sgeo].forEach((g) => g.dispose());
      [pmat, smat, core.material, halo.material].forEach((m) => m.dispose());
      [dot, coreTex].forEach((t) => t.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
};

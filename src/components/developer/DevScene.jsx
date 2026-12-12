import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Hero scene: a slowly turning graph of nodes and edges, with pulses running
 * along the edges (a picture of services talking to each other). Colours come
 * from the theme's CSS variables and update when the theme changes. It pauses
 * off screen and when the tab is hidden; under reduced motion it draws one frame.
 */
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';

export const DevScene = ({ className = '' }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return undefined; // no WebGL: the hero still reads without it
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    const group = new THREE.Group();
    scene.add(group);

    // Nodes on a loose sphere, a few pulled inward so it reads as a graph, not a ball.
    const N = small ? 46 : 78;
    const nodes = [];
    for (let i = 0; i < N; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 3.1 * (0.62 + 0.38 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1));
      nodes.push(new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)));
    }

    // Edges: each node to its 2-3 nearest neighbours.
    const edges = [];
    const seen = new Set();
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => [j, a.distanceToSquared(b)]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, i % 3 === 0 ? 3 : 2);
      near.forEach(([j]) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
      });
    });

    const linePos = new Float32Array(edges.length * 6);
    edges.forEach(([i, j], k) => {
      linePos.set([nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z], k * 6);
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.22 });
    group.add(new THREE.LineSegments(lineGeo, lineMat));

    const dot = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.35, 'rgba(255,255,255,0.9)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c);
      return t;
    })();

    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes);
    const nodeMat = new THREE.PointsMaterial({ size: small ? 0.16 : 0.13, map: dot, transparent: true, depthWrite: false, opacity: 0.9 });
    group.add(new THREE.Points(nodeGeo, nodeMat));

    // Hubs: a handful of larger accent nodes.
    const hubIdx = [0, 9, 21, 34, 47, 60].filter((i) => i < N);
    const hubGeo = new THREE.BufferGeometry().setFromPoints(hubIdx.map((i) => nodes[i]));
    const hubMat = new THREE.PointsMaterial({ size: 0.34, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.Points(hubGeo, hubMat));

    // Pulses travelling along edges.
    const P = small ? 14 : 26;
    const pulses = Array.from({ length: P }, () => ({ e: Math.floor(Math.random() * edges.length), t: Math.random(), s: 0.25 + Math.random() * 0.45 }));
    const pulsePos = new Float32Array(P * 3);
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
    const pulseMat = new THREE.PointsMaterial({ size: 0.22, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.Points(pulseGeo, pulseMat));

    const paint = () => {
      const ink = new THREE.Color(css('--color-text-primary'));
      const accent = new THREE.Color(css('--color-accent'));
      lineMat.color.copy(ink);
      nodeMat.color.copy(ink);
      hubMat.color.copy(accent);
      pulseMat.color.copy(accent);
      const dark = document.documentElement.classList.contains('dark');
      lineMat.opacity = dark ? 0.2 : 0.16;
      // additive blending vanishes on a light ground, so use normal blending there
      [hubMat, pulseMat].forEach((m) => { m.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; m.needsUpdate = true; });
    };
    paint();
    const themeObs = new MutationObserver(paint);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 10.5 : 9;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const target = { x: 0, y: 0 };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.6;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const step = (dt) => {
      group.rotation.y += dt * 0.07;
      group.rotation.x += (target.y - group.rotation.x) * 0.04;
      group.position.x += (target.x - group.position.x) * 0.04;
      pulses.forEach((p, k) => {
        p.t += dt * p.s;
        if (p.t >= 1) { p.t = 0; p.e = Math.floor(Math.random() * edges.length); }
        const [i, j] = edges[p.e];
        const a = nodes[i], b = nodes[j];
        pulsePos[k * 3] = a.x + (b.x - a.x) * p.t;
        pulsePos[k * 3 + 1] = a.y + (b.y - a.y) * p.t;
        pulsePos[k * 3 + 2] = a.z + (b.z - a.z) * p.t;
      });
      pulseGeo.attributes.position.needsUpdate = true;
    };

    let raf = 0;
    let visible = true;
    let last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      step(dt);
      renderer.render(scene, camera);
    };

    if (reduced) {
      step(0);
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); });
    io.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themeObs.disconnect();
      window.removeEventListener('pointermove', onMove);
      [lineGeo, nodeGeo, hubGeo, pulseGeo].forEach((g) => g.dispose());
      [lineMat, nodeMat, hubMat, pulseMat].forEach((m) => m.dispose());
      dot.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
};

// three.js textures are updated in place every frame, the way react-three-fiber expects
/* eslint-disable react-hooks/immutability */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canBlink, drawFace } from "./faces.js";
import { poseAt } from "./poses.js";
import { Sprout } from "./Sprout";
const ARU_COLORS = {
  shell: "#F2EBDD",
  shade: "#D9CCB5",
  screen: "#0A0C11",
  eye: "#4D8DFF",
  sprout: "#8BE04E",
  amber: "#FFB547"
};
const W = 1024;
const H = 832;
const PATCH = {
  phiStart: Math.PI / 2 - 0.875,
  phiLength: 1.75,
  thetaStart: Math.PI / 2 + 0.08 - 0.75,
  thetaLength: 1.5
};
const HEAD_R = [0.8, 0.7, 0.7];
const damp = THREE.MathUtils.damp;
function makeCanvas() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  return c;
}
function makeTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function Aru({ face, pose, sprout, eye = ARU_COLORS.eye, onPet }) {
  const screen = useMemo(() => {
    const base = makeCanvas();
    const glow = makeCanvas();
    const bezel = makeCanvas();
    const b = bezel.getContext("2d");
    b.fillStyle = ARU_COLORS.shade;
    b.beginPath();
    b.ellipse(W / 2, H / 2, 470, 392, 0, 0, Math.PI * 2);
    b.fill();
    return {
      base,
      glow,
      baseCtx: base.getContext("2d"),
      glowCtx: glow.getContext("2d"),
      baseTex: makeTexture(base),
      glowTex: makeTexture(glow),
      bezelTex: makeTexture(bezel)
    };
  }, []);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(0.8, 0.68, 0.56, 6, 0.25), []);
  const badgeTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = ARU_COLORS.shade;
    g.beginPath();
    g.arc(64, 64, 64, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#7D6E55";
    g.font = "bold 46px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("AR", 64, 68);
    return makeTexture(c);
  }, []);
  useEffect(
    () => () => {
      screen.baseTex.dispose();
      screen.glowTex.dispose();
      screen.bezelTex.dispose();
      badgeTex.dispose();
    },
    [screen, badgeTex]
  );
  const faceState = useRef({ current: face, prev: face, changedAt: -10, nextBlink: 2, blinkAt: -10 });
  useEffect(() => {
    const s = faceState.current;
    if (s.current !== face) {
      s.prev = s.current;
      s.current = face;
      s.changedAt = -1;
    }
  }, [face]);
  const root = useRef(null);
  const squash = useRef(null);
  const headPivot = useRef(null);
  const armL = useRef(null);
  const armR = useRef(null);
  const legL = useRef(null);
  const legR = useRef(null);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const fs = faceState.current;
    if (fs.changedAt < 0) fs.changedAt = t;
    const mix = Math.min(1, (t - fs.changedAt) / 0.18);
    if (t > fs.nextBlink) {
      fs.blinkAt = t;
      fs.nextBlink = t + 2.5 + Math.random() * 2.5;
    }
    const bp = (t - fs.blinkAt) / 0.16;
    const blink = bp >= 0 && bp <= 1 ? 1 - Math.sin(bp * Math.PI) * 0.92 : 1;
    const cols = { eye, bloom: ARU_COLORS.sprout, accent: ARU_COLORS.amber };
    for (const [ctx, emissive] of [
      [screen.baseCtx, false],
      [screen.glowCtx, true]
    ]) {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(W / 2, H / 2, 428, 356, 0, 0, Math.PI * 2);
      if (!emissive) {
        ctx.fillStyle = ARU_COLORS.screen;
        ctx.fill();
      }
      ctx.clip();
      ctx.translate(W / 2, H / 2);
      ctx.scale(7.2, 7.2);
      ctx.translate(-100, -90);
      if (emissive) {
        ctx.shadowColor = eye;
        ctx.shadowBlur = 40;
      }
      if (mix < 1) drawFace(ctx, fs.prev, t, canBlink(fs.prev) ? blink : 1, cols, 1 - mix);
      drawFace(ctx, fs.current, t, canBlink(fs.current) ? blink : 1, cols, mix);
      ctx.restore();
    }
    screen.baseTex.needsUpdate = true;
    screen.glowTex.needsUpdate = true;
    const p = poseAt(pose, t);
    const k = 9;
    if (root.current) {
      root.current.position.y = damp(root.current.position.y, p.bodyY, k, dt);
      root.current.rotation.x = damp(root.current.rotation.x, p.tiltX, k, dt);
      root.current.rotation.z = damp(root.current.rotation.z, p.tiltZ, k, dt);
    }
    if (squash.current) {
      const sy = damp(squash.current.scale.y, p.squash, 14, dt);
      squash.current.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    }
    const limb = (g, x, z) => {
      if (!g) return;
      g.rotation.x = damp(g.rotation.x, x, k, dt);
      g.rotation.z = damp(g.rotation.z, z, k, dt);
    };
    limb(armL.current, p.armL[0], p.armL[1]);
    limb(armR.current, p.armR[0], p.armR[1]);
    limb(legL.current, p.legL, 0);
    limb(legR.current, p.legR, 0);
    if (headPivot.current) {
      const yaw = p.headYaw ?? state.pointer.x * 0.45;
      const pitch = p.headYaw === null ? -state.pointer.y * 0.18 : 0;
      headPivot.current.rotation.y = damp(headPivot.current.rotation.y, yaw, 6, dt);
      headPivot.current.rotation.x = damp(headPivot.current.rotation.x, pitch, 6, dt);
      headPivot.current.rotation.z = damp(headPivot.current.rotation.z, p.headRoll, 8, dt);
    }
  });
  const shell = <meshPhysicalMaterial color={ARU_COLORS.shell} roughness={0.5} clearcoat={0.25} clearcoatRoughness={0.6} />;
  const shade = <meshPhysicalMaterial color={ARU_COLORS.shade} roughness={0.55} />;
  const petHandlers = {
    onClick: (e) => {
      e.stopPropagation();
      onPet?.();
    },
    onPointerOver: () => document.body.style.cursor = "pointer",
    onPointerOut: () => document.body.style.cursor = ""
  };
  return <group ref={root}>
      <group ref={squash}>
        {
    /* body */
  }
        <mesh geometry={bodyGeo} position={[0, 0.62, 0]} castShadow receiveShadow>
          {shell}
        </mesh>
        <mesh position={[0, 0.6, 0.283]}>
          <circleGeometry args={[0.1, 32]} />
          <meshStandardMaterial map={badgeTex} roughness={0.6} />
        </mesh>

        {
    /* arms: pivot at shoulder */
  }
        <group ref={armL} position={[-0.4, 0.86, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.3, 8, 16]} />
            {shell}
          </mesh>
        </group>
        <group ref={armR} position={[0.4, 0.86, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.3, 8, 16]} />
            {shell}
          </mesh>
        </group>

        {
    /* legs: pivot at hip */
  }
        <group ref={legL} position={[-0.16, 0.42, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.115, 0.2, 8, 16]} />
            {shell}
          </mesh>
        </group>
        <group ref={legR} position={[0.16, 0.42, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.115, 0.2, 8, 16]} />
            {shell}
          </mesh>
        </group>

        {
    /* head: pivot at neck */
  }
        <group ref={headPivot} position={[0, 0.95, 0]}>
          <group position={[0, 0.61, 0]}>
            <mesh scale={HEAD_R} castShadow {...petHandlers}>
              <sphereGeometry args={[1, 64, 48]} />
              {shell}
            </mesh>
            {
    /* ear pods */
  }
            {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.79, -0.04, 0]} scale={[0.07, 0.13, 0.13]} castShadow>
                <sphereGeometry args={[1, 32, 24]} />
                {shade}
              </mesh>)}
            {
    /* bezel */
  }
            <mesh scale={HEAD_R.map((r) => r * 1.003)}>
              <sphereGeometry args={[1, 64, 48, PATCH.phiStart, PATCH.phiLength, PATCH.thetaStart, PATCH.thetaLength]} />
              <meshStandardMaterial map={screen.bezelTex} alphaTest={0.5} roughness={0.55} />
            </mesh>
            {
    /* screen */
  }
            <mesh scale={HEAD_R.map((r) => r * 1.007)} {...petHandlers}>
              <sphereGeometry args={[1, 64, 48, PATCH.phiStart, PATCH.phiLength, PATCH.thetaStart, PATCH.thetaLength]} />
              <meshPhysicalMaterial
    map={screen.baseTex}
    emissiveMap={screen.glowTex}
    emissive="#ffffff"
    emissiveIntensity={1.5}
    alphaTest={0.5}
    roughness={0.15}
    clearcoat={1}
    clearcoatRoughness={0.05}
    toneMapped={false}
  />
            </mesh>
            {
    /* the eyes light up whatever is in front of him */
  }
            <pointLight position={[0, -0.75, 0.7]} color={eye} intensity={0.25} distance={1.6} />
            {
    /* sprout */
  }
            <group position={[0, 0.68, 0]}>
              <Sprout stage={sprout} leaf="#7ED957" bloom={ARU_COLORS.amber} />
            </group>
          </group>
        </group>
      </group>
    </group>;
}
export {
  ARU_COLORS,
  Aru
};

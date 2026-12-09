import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
const STEM = [0, 0.13, 0.22, 0.34, 0.44];
const TOP = [0, 0.45, 1, 1.05, 1.05];
const LOW = [0, 0, 0, 0.75, 0.8];
const FLOWER = [0, 0, 0, 0, 1];
const SEED = [1, 0.8, 0, 0, 0];
const damp = THREE.MathUtils.damp;
function Sprout({ stage, leaf = "#7ED957", bloom = "#FFB547" }) {
  const s = Math.max(0, Math.min(4, Math.round(stage)));
  const leafGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.08, 0.11, 0.22, 0.11, 0.3, 0.02);
    shape.bezierCurveTo(0.22, -0.05, 0.08, -0.05, 0, 0);
    return new THREE.ShapeGeometry(shape, 16);
  }, []);
  const stem = useRef(null);
  const top = useRef(null);
  const low = useRef(null);
  const flower = useRef(null);
  const seed = useRef(null);
  const v = useRef({ h: 0, top: 0, low: 0, flower: 0, seed: 1 });
  useFrame((state, dt) => {
    const k = 5;
    const o = v.current;
    o.h = damp(o.h, STEM[s], k, dt);
    o.top = damp(o.top, TOP[s], k, dt);
    o.low = damp(o.low, LOW[s], k, dt);
    o.flower = damp(o.flower, FLOWER[s], k, dt);
    o.seed = damp(o.seed, SEED[s], k, dt);
    const sway = Math.sin(state.clock.elapsedTime * 1.6) * 0.06;
    if (stem.current) {
      stem.current.scale.y = Math.max(o.h, 1e-4);
      stem.current.position.y = o.h / 2;
      stem.current.visible = o.h > 2e-3;
    }
    if (top.current) {
      top.current.position.y = o.h;
      top.current.scale.setScalar(Math.max(o.top, 1e-4));
      top.current.rotation.z = sway;
    }
    if (low.current) {
      low.current.position.y = o.h * 0.45;
      low.current.scale.setScalar(Math.max(o.low, 1e-4));
    }
    if (flower.current) {
      flower.current.position.y = o.h + 0.02;
      flower.current.scale.setScalar(Math.max(o.flower, 1e-4));
      flower.current.rotation.z = sway * 1.5;
    }
    if (seed.current) seed.current.scale.setScalar(Math.max(o.seed, 1e-4));
  });
  const leafMat = <meshStandardMaterial color={leaf} roughness={0.55} side={THREE.DoubleSide} />;
  return <group>
      <group ref={seed}>
        <mesh scale={[0.07, 0.05, 0.06]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#8A6A45" roughness={0.8} />
        </mesh>
      </group>

      <mesh ref={stem} castShadow>
        <cylinderGeometry args={[0.018, 0.024, 1, 10]} />
        <meshStandardMaterial color="#4E9A43" roughness={0.6} />
      </mesh>

      <group ref={low} rotation={[0, -0.6, 0]}>
        <mesh geometry={leafGeo} rotation={[0, 0, 0.3]} scale={0.7} castShadow>
          {leafMat}
        </mesh>
        <mesh geometry={leafGeo} rotation={[0, Math.PI, 0.3]} scale={0.7} castShadow>
          {leafMat}
        </mesh>
      </group>

      <group ref={top} rotation={[0, 0.5, 0]}>
        <mesh geometry={leafGeo} rotation={[0, 0, 0.35]} castShadow>
          {leafMat}
        </mesh>
        <mesh geometry={leafGeo} rotation={[0, Math.PI, 0.35]} castShadow>
          {leafMat}
        </mesh>
      </group>

      <group ref={flower}>
        {[0, 1, 2, 3, 4].map((i) => {
    const a = i / 5 * Math.PI * 2 + Math.PI / 2;
    return <mesh key={i} position={[Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0]} castShadow>
              <sphereGeometry args={[0.045, 16, 12]} />
              <meshStandardMaterial color={bloom} roughness={0.5} />
            </mesh>;
  })}
        <mesh position={[0, 0, 0.02]}>
          <sphereGeometry args={[0.035, 16, 12]} />
          <meshStandardMaterial color="#FFE08A" emissive="#FFB547" emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>;
}
export {
  Sprout
};

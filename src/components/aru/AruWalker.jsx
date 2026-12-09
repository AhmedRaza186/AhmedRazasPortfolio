import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Aru } from './Aru';

/*
  Full-body 3D Aru for the roaming companion (lazy-loaded by RoamingAru).
  facing: front | left | right turns the whole body; action maps to a pose.
  The canvas ignores pointer events so taps and drags reach the button around it.
*/

const POSE = { idle: 'idle', walk: 'walk', run: 'run', wave: 'wave', hang: 'swing', knock: 'knock' };
const YAW = { front: 0, right: 1.15, left: -1.15 };

function Turn({ facing, children }) {
  const g = useRef(null);
  useFrame((_, dt) => {
    if (!g.current) return;
    const target = YAW[facing] ?? 0;
    g.current.rotation.y += (target - g.current.rotation.y) * (1 - Math.exp(-10 * dt));
  });
  return <group ref={g}>{children}</group>;
}

export default function AruWalker({ action = 'idle', facing = 'front', face = 'idle', still = false, width, height }) {
  return (
    <Canvas
      dpr={[1, 2]}
      style={{ width, height, pointerEvents: 'none' }}
      camera={{ position: [0, 1.5, 6.2], fov: 30 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ camera }) => camera.lookAt(0, 1.45, 0)}
    >
      <ambientLight intensity={0.9} />
      <spotLight position={[-2.5, 5, 3.5]} angle={0.6} penumbra={1} intensity={60} color="#FFE2B8" />
      <directionalLight position={[3, 2.5, -3]} intensity={1.6} color="#7AA6FF" />
      <pointLight position={[2.2, 1.8, 2.8]} intensity={5} />
      <Turn facing={facing}>
        <Aru face={face} pose={still ? 'idle' : POSE[action] ?? 'idle'} sprout={2} />
      </Turn>
    </Canvas>
  );
}

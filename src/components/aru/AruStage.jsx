import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Aru } from './Aru';

/*
  3D Aru for the chat window, loaded only when the chat opens.
  mood: idle | listening | thinking | speaking | happy. Tapping his head makes him happy.
*/
export default function AruStage({ mood = 'idle', className = '' }) {
  const [petted, setPetted] = useState(false);
  const timer = useRef(0);
  const pet = useCallback(() => {
    clearTimeout(timer.current);
    setPetted(true);
    timer.current = setTimeout(() => setPetted(false), 1600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const face = petted ? 'love' : mood;
  const pose = petted ? 'petted' : mood === 'happy' ? 'wave' : 'idle';

  return (
    <div className={className}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 1.9, 4.6], fov: 30 }} gl={{ alpha: true, antialias: true }} onCreated={({ camera }) => camera.lookAt(0, 1.55, 0)}>
        <ambientLight intensity={0.9} />
        <spotLight position={[-2.5, 5, 3.5]} angle={0.6} penumbra={1} intensity={60} color="#FFE2B8" />
        <directionalLight position={[3, 2.5, -3]} intensity={1.6} color="#7AA6FF" />
        <pointLight position={[2.2, 1.8, 2.8]} intensity={5} />
        <Aru face={face} pose={pose} sprout={2} onPet={pet} />
      </Canvas>
    </div>
  );
}

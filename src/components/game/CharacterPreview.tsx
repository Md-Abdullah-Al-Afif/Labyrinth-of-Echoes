import { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { CharacterDefinition } from '../../data/characters';
import {
  MAZE_THEMES,
  getOuterGrassTexture,
  getSkyDomeTexture,
  isSoftwareWebGL,
} from '../../lib/mazeThemes';
import { StylizedCharacter } from './StylizedCharacter';
import { StudioEnvironment } from './StudioEnvironment';

interface CharacterPreviewProps {
  character: CharacterDefinition;
}

const PREVIEW_TREES = [
  { x: -3.6, z: -2.8, scale: 1.05, color: '#2e6f40' },
  { x: 3.8, z: -3.1, scale: 1.15, color: '#3b824d' },
  { x: -5.4, z: -5.2, scale: 1.3, color: '#4c9458' },
  { x: 5.1, z: -5.6, scale: 1.25, color: '#2e6f40' },
  { x: -1.6, z: -6.8, scale: 1.4, color: '#3b824d' },
  { x: 1.9, z: -6.4, scale: 1.2, color: '#4c9458' },
  { x: -6.8, z: -1.4, scale: 1.1, color: '#2e6f40' },
  { x: 6.9, z: -1.2, scale: 1.15, color: '#3b824d' },
];

const PREVIEW_HILLS = [
  { x: -18, z: -26, rx: 14, ry: 7.5, rz: 10 },
  { x: 2, z: -32, rx: 18, ry: 9.5, rz: 12 },
  { x: 22, z: -25, rx: 15, ry: 8.0, rz: 10 },
];

function ScenicSanctuaryBackdrop({ accentColor }: { accentColor: string }) {
  const theme = MAZE_THEMES['sunlit-courtyard'];
  const skyTex = useMemo(() => getSkyDomeTexture(theme), [theme]);
  const grassTex = useMemo(() => getOuterGrassTexture(theme), [theme]);

  return (
    <group position={[0, -0.82, 0]}>
      {/* Open Sky Dome */}
      <mesh>
        <sphereGeometry args={[70, 28, 20]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} />
      </mesh>

      {/* Warm Sun Disc */}
      <mesh position={[16, 18, -32]}>
        <sphereGeometry args={[2.6, 18, 18]} />
        <meshBasicMaterial color="#fff7d6" fog={false} />
      </mesh>

      {/* Lush Natural Meadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} receiveShadow>
        <circleGeometry args={[55, 48]} />
        <meshStandardMaterial map={grassTex} roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Distant Rolling Mountains */}
      {PREVIEW_HILLS.map((h, i) => (
        <mesh key={i} position={[h.x, -0.5, h.z]} scale={[h.rx, h.ry, h.rz]}>
          <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color="#4a6d7c" roughness={0.94} />
        </mesh>
      ))}

      {/* Surrounding Sanctuary Trees */}
      {PREVIEW_TREES.map((t, i) => (
        <group key={i} position={[t.x, -0.18, t.z]} scale={t.scale}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.25, 2.2, 8]} />
            <meshStandardMaterial color="#593f2b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.5, 0]} castShadow>
            <dodecahedronGeometry args={[1.15, 1]} />
            <meshStandardMaterial color={t.color} roughness={0.86} />
          </mesh>
          <mesh position={[0, 3.35, 0]} castShadow>
            <dodecahedronGeometry args={[0.8, 1]} />
            <meshStandardMaterial color={t.color} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Architectural Stone Columns & Glowing Lanterns Framing the Avatar */}
      {[-1.75, 1.75].map((px, idx) => (
        <group key={idx} position={[px, -0.18, -1.65]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.38, 0.4, 12]} />
            <meshStandardMaterial color="#c9baa0" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.24, 2.1, 14]} />
            <meshStandardMaterial color="#dfd3be" roughness={0.72} />
          </mesh>
          <mesh position={[0, 2.58, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.26, 0.22, 14]} />
            <meshStandardMaterial color="#c9baa0" roughness={0.68} />
          </mesh>
          {/* Warm glowing crystal lantern */}
          <mesh position={[0, 2.86, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#f59e0b"
              emissiveIntensity={1.1}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Sculpted Carved Stone Dais */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <cylinderGeometry args={[1.22, 1.38, 0.18, 36]} />
        <meshStandardMaterial color="#d8cbb5" roughness={0.72} metalness={0.06} />
      </mesh>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[0.98, 1.04, 0.05, 36]} />
        <meshStandardMaterial color="#b9a98e" roughness={0.55} metalness={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.038, 0]}>
        <ringGeometry args={[0.88, 0.93, 48]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.45}
          roughness={0.25}
          metalness={0.6}
        />
      </mesh>
    </group>
  );
}

export function CharacterPreview({ character }: CharacterPreviewProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#121822] p-6 text-center">
        <p className="font-display text-lg font-semibold text-slate-100">
          {character.gender === 'female' ? 'নারী অ্যাভাতার' : 'পুরুষ অ্যাভাতার'}
        </p>
        <p className="mt-1 text-sm text-slate-400">
          ৩ডি প্রিভিউ সাময়িকভাবে বিরত (3D preview paused)
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Canvas
        shadows={!isSoftwareWebGL}
        dpr={isSoftwareWebGL ? 1 : [1, 2]}
        camera={{ position: [0.35, 1.48, 3.35], fov: 40 }}
        gl={{
          antialias: !isSoftwareWebGL,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <color attach="background" args={['#b8daf2']} />
        <fogExp2 attach="fog" args={['#cfe6f5', 0.018]} />
        <StudioEnvironment />

        {/* Warm Sunlit Sky + Meadow Bounce Fill */}
        <hemisphereLight args={['#a9d6ff', '#4b6b3b', 0.85]} />
        <directionalLight
          position={[4.5, 6.5, 5.0]}
          intensity={1.75}
          color="#fff4db"
          castShadow={!isSoftwareWebGL}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />
        <directionalLight position={[-3.5, 2.8, -3.5]} intensity={0.65} color="#7ea8d8" />

        <ScenicSanctuaryBackdrop accentColor={character.palette.accent} />

        <Suspense fallback={null}>
          <group position={[0, -0.785, 0]}>
            <StylizedCharacter character={character} turntable />
          </group>
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={2.3}
          maxDistance={5.2}
          minPolarAngle={Math.PI * 0.24}
          maxPolarAngle={Math.PI * 0.5}
          target={[0, 0.08, 0]}
          enableDamping={!isSoftwareWebGL}
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
}

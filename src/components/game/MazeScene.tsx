import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterDefinition } from '../../data/characters';
import {
  CELL_SIZE,
  TALL_WALL_HEIGHT,
  clipCameraToMaze,
  resolveCircleMazeCollision,
  type MazeLayout,
} from '../../lib/mazeGenerator';
import {
  MAZE_THEMES,
  getClueBoardCanvasTexture,
  getFloorTexture,
  getOuterGrassTexture,
  getSkyDomeTexture,
  getWallTexture,
  isSoftwareWebGL,
  type ThemeVisuals,
} from '../../lib/mazeThemes';
import { soundEngine } from '../../lib/soundEngine';
import { StylizedCharacter } from './StylizedCharacter';
import { StudioEnvironment } from './StudioEnvironment';

export type NearbyTarget =
  | { kind: 'clue'; clueIndex: number; label: string }
  | { kind: 'portal'; unlocked: boolean }
  | null;

export type CameraViewMode = 'chase' | 'pov';

export interface TouchInputState {
  moveX: number;
  moveY: number;
  lookX: number;
  lookY: number;
  sprint: boolean;
}

interface MazeSceneProps {
  maze: MazeLayout;
  character: CharacterDefinition;
  clueTexts: string[];
  viewedClueIndices: number[];
  gateUnlocked: boolean;
  isModalOpen: boolean;
  isRotatedLandscape?: boolean;
  viewMode: CameraViewMode;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onNearbyChange: (target: NearbyTarget) => void;
  onInteractClue: (clueIndex: number) => void;
  onInteractPortal: () => void;
  onEnterUnlockedPortal: () => void;
  onPlayerMoveReport?: (x: number, z: number, yaw: number) => void;
  onToggleViewMode: () => void;
  triggerJumpNonce: number;
  triggerInteractNonce: number;
}

const _camTarget = new THREE.Vector3();
const _desiredCam = new THREE.Vector3();

function MazeWorldGeometry({
  maze,
  theme,
  clueTexts,
  viewedClueIndices,
  gateUnlocked,
  onClickClue,
  onClickPortal,
}: {
  maze: MazeLayout;
  theme: ThemeVisuals;
  clueTexts: string[];
  viewedClueIndices: number[];
  gateUnlocked: boolean;
  onClickClue: (clueIndex: number) => void;
  onClickPortal: () => void;
}) {
  const tallWallRef = useRef<THREE.InstancedMesh>(null);
  const tallCapRef = useRef<THREE.InstancedMesh>(null);
  const lowWallRef = useRef<THREE.InstancedMesh>(null);
  const lowCapRef = useRef<THREE.InstancedMesh>(null);
  const hedgeBaseRef = useRef<THREE.InstancedMesh>(null);
  const hedgeTopRef = useRef<THREE.InstancedMesh>(null);
  const boulderRef = useRef<THREE.InstancedMesh>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeCrown1Ref = useRef<THREE.InstancedMesh>(null);
  const treeCrown2Ref = useRef<THREE.InstancedMesh>(null);

  const portalRingRef = useRef<THREE.Mesh>(null);

  const skyTexture = useMemo(() => getSkyDomeTexture(theme), [theme]);
  const outerGrassTexture = useMemo(() => getOuterGrassTexture(theme), [theme]);
  const wallTexture = useMemo(() => getWallTexture(theme), [theme]);

  const floorTexture = useMemo(() => {
    const tex = getFloorTexture(theme).clone();
    tex.repeat.set(maze.cols, maze.rows);
    tex.needsUpdate = true;
    return tex;
  }, [theme, maze.cols, maze.rows]);

  const groupedWalls = useMemo(() => {
    return {
      tall: maze.walls.filter((w) => w.kind === 'tall-ruin'),
      low: maze.walls.filter((w) => w.kind === 'low-parapet'),
      hedge: maze.walls.filter((w) => w.kind === 'hedge'),
      boulder: maze.walls.filter((w) => w.kind === 'boulder'),
    };
  }, [maze.walls]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (tallWallRef.current && tallCapRef.current) {
      groupedWalls.tall.forEach((w, i) => {
        dummy.position.set(w.x, TALL_WALL_HEIGHT / 2, w.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tallWallRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(w.x, TALL_WALL_HEIGHT + 0.08, w.z);
        dummy.updateMatrix();
        tallCapRef.current!.setMatrixAt(i, dummy.matrix);
      });
      tallWallRef.current.instanceMatrix.needsUpdate = true;
      tallCapRef.current.instanceMatrix.needsUpdate = true;
      tallWallRef.current.computeBoundingSphere();
      tallCapRef.current.computeBoundingSphere();
    }

    if (lowWallRef.current && lowCapRef.current) {
      groupedWalls.low.forEach((w, i) => {
        dummy.position.set(w.x, w.height / 2, w.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lowWallRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(w.x, w.height + 0.07, w.z);
        dummy.updateMatrix();
        lowCapRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lowWallRef.current.instanceMatrix.needsUpdate = true;
      lowCapRef.current.instanceMatrix.needsUpdate = true;
      lowWallRef.current.computeBoundingSphere();
      lowCapRef.current.computeBoundingSphere();
    }

    if (hedgeBaseRef.current && hedgeTopRef.current) {
      groupedWalls.hedge.forEach((w, i) => {
        dummy.position.set(w.x, 0.55, w.z);
        dummy.rotation.set(0, ((w.r * 3 + w.c) % 4) * 0.2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        hedgeBaseRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(w.x, 1.15, w.z);
        dummy.scale.set(0.95, 0.85, 0.95);
        dummy.updateMatrix();
        hedgeTopRef.current!.setMatrixAt(i, dummy.matrix);
      });
      hedgeBaseRef.current.instanceMatrix.needsUpdate = true;
      hedgeTopRef.current.instanceMatrix.needsUpdate = true;
      hedgeBaseRef.current.computeBoundingSphere();
      hedgeTopRef.current.computeBoundingSphere();
    }

    if (boulderRef.current) {
      groupedWalls.boulder.forEach((w, i) => {
        dummy.position.set(w.x, 0.65, w.z);
        dummy.rotation.set((w.r % 3) * 0.3, (w.c % 5) * 0.7, 0);
        dummy.scale.set(1.55, 1.05, 1.45);
        dummy.updateMatrix();
        boulderRef.current!.setMatrixAt(i, dummy.matrix);
      });
      boulderRef.current.instanceMatrix.needsUpdate = true;
      boulderRef.current.computeBoundingSphere();
    }

    if (treeTrunkRef.current && treeCrown1Ref.current && treeCrown2Ref.current) {
      const tintColor = new THREE.Color();
      maze.outerTrees.forEach((t, i) => {
        dummy.position.set(t.x, 1.4 * t.scale, t.z);
        dummy.rotation.set(0, i * 0.6, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        treeTrunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 3.2 * t.scale, t.z);
        dummy.updateMatrix();
        treeCrown1Ref.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 4.4 * t.scale, t.z);
        dummy.scale.set(t.scale * 0.72, t.scale * 0.85, t.scale * 0.72);
        dummy.updateMatrix();
        treeCrown2Ref.current!.setMatrixAt(i, dummy.matrix);

        tintColor.set(theme.foliageColors[t.tintIdx % 3]);
        treeCrown1Ref.current!.setColorAt(i, tintColor);
        treeCrown2Ref.current!.setColorAt(i, tintColor);
      });
      treeTrunkRef.current.instanceMatrix.needsUpdate = true;
      treeCrown1Ref.current.instanceMatrix.needsUpdate = true;
      treeCrown2Ref.current.instanceMatrix.needsUpdate = true;
      if (treeCrown1Ref.current.instanceColor) {
        treeCrown1Ref.current.instanceColor.needsUpdate = true;
      }
      if (treeCrown2Ref.current.instanceColor) {
        treeCrown2Ref.current.instanceColor.needsUpdate = true;
      }
      treeTrunkRef.current.computeBoundingSphere();
      treeCrown1Ref.current.computeBoundingSphere();
      treeCrown2Ref.current.computeBoundingSphere();
    }
  }, [groupedWalls, maze.outerTrees, theme.foliageColors]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (portalRingRef.current) {
      portalRingRef.current.rotation.z += dt * (gateUnlocked ? 1.15 : 0.35);
    }
  });

  const floorW = maze.cols * CELL_SIZE;
  const floorD = maze.rows * CELL_SIZE;

  return (
    <group>
      {/* OPEN SKY DOME WITH CLOUDS / STARS */}
      <mesh>
        <sphereGeometry args={[125, 32, 24]} />
        <meshBasicMaterial map={skyTexture} side={THREE.BackSide} fog={false} />
      </mesh>

      {/* SUN / MOON DISC IN THE SKY */}
      <mesh position={[42, 46, -58]}>
        <sphereGeometry args={[4.2, 20, 20]} />
        <meshBasicMaterial color={theme.sunColor} fog={false} />
      </mesh>

      {/* NATURAL MEADOW / TERRAIN BEYOND COURTYARD */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial map={outerGrassTexture} roughness={0.95} metalness={0.02} />
      </mesh>

      {/* DISTANT ROLLING MOUNTAINS / HILLS */}
      {maze.distantHills.map((h, i) => (
        <mesh key={`hill-${i}`} position={[h.x, -0.5, h.z]} scale={[h.rx, h.ry, h.rz]}>
          <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color={theme.hillColor} roughness={0.94} />
        </mesh>
      ))}

      {/* MAIN PAVED COURTYARD FLOOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[floorW, floorD]} />
        <meshStandardMaterial map={floorTexture} roughness={0.82} metalness={0.04} />
      </mesh>

      {/* SURROUNDING FOREST TREES */}
      {maze.outerTrees.length > 0 && (
        <>
          <instancedMesh
            ref={treeTrunkRef}
            args={[undefined, undefined, maze.outerTrees.length]}
            castShadow
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.24, 0.38, 2.8, 8]} />
            <meshStandardMaterial color="#593f2b" roughness={0.9} />
          </instancedMesh>
          <instancedMesh
            ref={treeCrown1Ref}
            args={[undefined, undefined, maze.outerTrees.length]}
            castShadow
            frustumCulled={false}
          >
            <dodecahedronGeometry args={[1.65, 1]} />
            <meshStandardMaterial roughness={0.88} />
          </instancedMesh>
          <instancedMesh
            ref={treeCrown2Ref}
            args={[undefined, undefined, maze.outerTrees.length]}
            castShadow
            frustumCulled={false}
          >
            <dodecahedronGeometry args={[1.25, 1]} />
            <meshStandardMaterial roughness={0.88} />
          </instancedMesh>
        </>
      )}

      {/* TALL RUIN WALLS */}
      {groupedWalls.tall.length > 0 && (
        <>
          <instancedMesh
            ref={tallWallRef}
            args={[undefined, undefined, groupedWalls.tall.length]}
            castShadow
            receiveShadow
            frustumCulled={false}
          >
            <boxGeometry args={[CELL_SIZE, TALL_WALL_HEIGHT, CELL_SIZE]} />
            <meshStandardMaterial map={wallTexture} roughness={0.84} metalness={0.04} />
          </instancedMesh>
          <instancedMesh
            ref={tallCapRef}
            args={[undefined, undefined, groupedWalls.tall.length]}
            castShadow
            receiveShadow
            frustumCulled={false}
          >
            <boxGeometry args={[CELL_SIZE + 0.14, 0.16, CELL_SIZE + 0.14]} />
            <meshStandardMaterial color={theme.trimColor} roughness={0.68} metalness={0.12} />
          </instancedMesh>
        </>
      )}

      {/* LOW SCENIC STONE PARAPETS (OPEN SIGHTLINES OVER NATURE) */}
      {groupedWalls.low.length > 0 && (
        <>
          <instancedMesh
            ref={lowWallRef}
            args={[undefined, undefined, groupedWalls.low.length]}
            castShadow
            receiveShadow
            frustumCulled={false}
          >
            <boxGeometry args={[CELL_SIZE, 1.25, CELL_SIZE]} />
            <meshStandardMaterial map={wallTexture} roughness={0.82} />
          </instancedMesh>
          <instancedMesh
            ref={lowCapRef}
            args={[undefined, undefined, groupedWalls.low.length]}
            castShadow
            receiveShadow
            frustumCulled={false}
          >
            <boxGeometry args={[CELL_SIZE + 0.12, 0.14, CELL_SIZE + 0.12]} />
            <meshStandardMaterial color={theme.trimColor} roughness={0.65} />
          </instancedMesh>
        </>
      )}

      {/* NATURAL GARDEN HEDGES */}
      {groupedWalls.hedge.length > 0 && (
        <>
          <instancedMesh
            ref={hedgeBaseRef}
            args={[undefined, undefined, groupedWalls.hedge.length]}
            castShadow
            receiveShadow
            frustumCulled={false}
          >
            <boxGeometry args={[CELL_SIZE * 0.92, 1.1, CELL_SIZE * 0.92]} />
            <meshStandardMaterial color={theme.foliageColors[0]} roughness={0.92} />
          </instancedMesh>
          <instancedMesh
            ref={hedgeTopRef}
            args={[undefined, undefined, groupedWalls.hedge.length]}
            castShadow
            frustumCulled={false}
          >
            <dodecahedronGeometry args={[1.55, 1]} />
            <meshStandardMaterial color={theme.foliageColors[1]} roughness={0.9} />
          </instancedMesh>
        </>
      )}

      {/* NATURAL BOULDER OUTCROPS */}
      {groupedWalls.boulder.length > 0 && (
        <instancedMesh
          ref={boulderRef}
          args={[undefined, undefined, groupedWalls.boulder.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
        >
          <dodecahedronGeometry args={[1.25, 0]} />
          <meshStandardMaterial color={theme.hillColor} roughness={0.9} />
        </instancedMesh>
      )}

      {/* ARCHITECTURAL & LANTERN DECORS */}
      {maze.decors.map((d, idx) => (
        <group key={idx} position={[d.x, d.y, d.z]} scale={d.scale}>
          {d.kind === 'lantern' && (
            <group>
              <mesh position={[0, 0.2, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.18, 0.4, 8]} />
                <meshStandardMaterial color={theme.trimColor} roughness={0.6} metalness={0.25} />
              </mesh>
              <mesh position={[0, 0.48, 0]}>
                <octahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial
                  color={theme.lanternGlow}
                  emissive={theme.lanternGlow}
                  emissiveIntensity={0.95}
                  roughness={0.2}
                />
              </mesh>
            </group>
          )}
          {d.kind === 'planter' && (
            <group>
              <mesh position={[0, 0.18, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.32, 0.36, 12]} />
                <meshStandardMaterial color={theme.wallAccentColor} roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.56, 0]} castShadow>
                <dodecahedronGeometry args={[0.45, 1]} />
                <meshStandardMaterial color={theme.foliageColors[2]} roughness={0.88} />
              </mesh>
            </group>
          )}
          {d.kind === 'pillar' && (
            <group>
              <mesh position={[0, 0.45, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.26, 0.9, 12]} />
                <meshStandardMaterial color={theme.wallColor} roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.94, 0]} castShadow>
                <boxGeometry args={[0.58, 0.1, 0.58]} />
                <meshStandardMaterial color={theme.trimColor} roughness={0.65} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* START COURTYARD MARKER */}
      <group position={[maze.startPos[0], 0.02, maze.startPos[2]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.75, 1.05, 32]} />
          <meshStandardMaterial color={theme.trimColor} roughness={0.5} metalness={0.35} />
        </mesh>
      </group>

      {/* CLUE BOARDS */}
      {maze.clueBoards.map((board) => {
        const isViewed = viewedClueIndices.includes(board.clueIndex);
        const clueText = clueTexts[board.clueIndex] ?? clueTexts[0] ?? '';
        const boardTex = getClueBoardCanvasTexture(board.label, clueText, isViewed);
        return (
          <group
            key={board.id}
            position={[board.worldX, 0, board.worldZ]}
            rotation={[0, board.facingYaw, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onClickClue(board.clueIndex);
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <ringGeometry args={[0.78, 0.92, 28]} />
              <meshStandardMaterial
                color={isViewed ? '#34d399' : '#f59e0b'}
                emissive={isViewed ? '#10b981' : '#d97706'}
                emissiveIntensity={0.45}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.28, 0.28, 0.44]} />
              <meshStandardMaterial color={theme.trimColor} roughness={0.75} />
            </mesh>
            <mesh position={[-0.5, 0.95, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 1.45, 10]} />
              <meshStandardMaterial color="#3d2c20" roughness={0.75} />
            </mesh>
            <mesh position={[0.5, 0.95, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 1.45, 10]} />
              <meshStandardMaterial color="#3d2c20" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.25, 0]} castShadow>
              <boxGeometry args={[1.22, 0.82, 0.1]} />
              <meshStandardMaterial color="#2f2218" roughness={0.68} />
            </mesh>
            <mesh position={[0, 1.25, 0.056]}>
              <planeGeometry args={[1.12, 0.7]} />
              <meshStandardMaterial map={boardTex} roughness={0.45} />
            </mesh>
            <mesh position={[0, 1.25, -0.056]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.12, 0.7]} />
              <meshStandardMaterial map={boardTex} roughness={0.45} />
            </mesh>
            <mesh position={[0, 1.76, 0]}>
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshStandardMaterial
                color={isViewed ? '#6ee7b7' : '#fbbf24'}
                emissive={isViewed ? '#10b981' : '#f59e0b'}
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* EXIT PORTAL GATE */}
      <group
        position={[maze.exitPortal.worldX, 0, maze.exitPortal.worldZ]}
        rotation={[0, maze.exitPortal.facingYaw, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClickPortal();
        }}
      >
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[1.45, 1.6, 0.12, 24]} />
          <meshStandardMaterial color={theme.trimColor} roughness={0.65} />
        </mesh>
        <mesh position={[-1.02, 1.45, 0]} castShadow>
          <boxGeometry args={[0.38, 2.7, 0.48]} />
          <meshStandardMaterial color={theme.wallColor} roughness={0.72} />
        </mesh>
        <mesh position={[1.02, 1.45, 0]} castShadow>
          <boxGeometry args={[0.38, 2.7, 0.48]} />
          <meshStandardMaterial color={theme.wallColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.86, 0]} castShadow>
          <boxGeometry args={[2.56, 0.36, 0.56]} />
          <meshStandardMaterial color={theme.trimColor} roughness={0.6} metalness={0.18} />
        </mesh>
        <mesh ref={portalRingRef} position={[0, 1.48, 0]}>
          <torusGeometry args={[0.88, 0.055, 12, 36]} />
          <meshStandardMaterial
            color={gateUnlocked ? '#34d399' : '#f59e0b'}
            emissive={gateUnlocked ? '#10b981' : '#d97706'}
            emissiveIntensity={gateUnlocked ? 1.1 : 0.55}
            roughness={0.25}
            metalness={0.75}
          />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <circleGeometry args={[0.82, 32]} />
          <meshStandardMaterial
            color={gateUnlocked ? '#6ee7b7' : '#fcd34d'}
            emissive={gateUnlocked ? '#059669' : '#b45309'}
            emissiveIntensity={gateUnlocked ? 1.25 : 0.35}
            transparent
            opacity={gateUnlocked ? 0.65 : 0.25}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <pointLight
          position={[0, 1.8, 0.4]}
          color={gateUnlocked ? '#34d399' : '#fbbf24'}
          intensity={gateUnlocked ? 2.8 : 1.5}
          distance={8}
          decay={2}
        />
      </group>
    </group>
  );
}

function PlayerAndCameraController({
  maze,
  character,
  gateUnlocked,
  isModalOpen,
  isRotatedLandscape = false,
  viewMode,
  touchInputRef,
  onNearbyChange,
  onInteractClue,
  onInteractPortal,
  onEnterUnlockedPortal,
  onPlayerMoveReport,
  onToggleViewMode,
  triggerJumpNonce,
  triggerInteractNonce,
}: {
  maze: MazeLayout;
  character: CharacterDefinition;
  gateUnlocked: boolean;
  isModalOpen: boolean;
  isRotatedLandscape?: boolean;
  viewMode: CameraViewMode;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onNearbyChange: (target: NearbyTarget) => void;
  onInteractClue: (clueIndex: number) => void;
  onInteractPortal: () => void;
  onEnterUnlockedPortal: () => void;
  onPlayerMoveReport?: (x: number, z: number, yaw: number) => void;
  onToggleViewMode: () => void;
  triggerJumpNonce: number;
  triggerInteractNonce: number;
}) {
  const { camera, gl } = useThree();
  const playerGroupRef = useRef<THREE.Group>(null);

  const posRef = useRef({
    x: maze.startPos[0],
    y: 0,
    z: maze.startPos[2],
    vy: 0,
    yaw: maze.startYaw, // +Z when 0; turning left increases yaw, turning right decreases yaw
  });
  const pitchRef = useRef(0.18);
  const distRef = useRef(4.1);

  const [animState, setAnimState] = useState({
    moving: false,
    sprinting: false,
    airborne: false,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, pointerId: -1 });
  const lastNearbyKeyRef = useRef<string>('none');
  const enteredPortalRef = useRef<boolean>(false);
  const lastReportRef = useRef<number>(0);

  useEffect(() => {
    posRef.current = {
      x: maze.startPos[0],
      y: 0,
      z: maze.startPos[2],
      vy: 0,
      yaw: maze.startYaw,
    };
    pitchRef.current = 0.18;
    enteredPortalRef.current = false;
    lastNearbyKeyRef.current = 'none';
    onNearbyChange(null);

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(maze.startPos[0], 0, maze.startPos[2]);
      playerGroupRef.current.rotation.y = maze.startYaw;
    }
  }, [maze, onNearbyChange]);

  const performInteract = () => {
    const p = posRef.current;
    for (const board of maze.clueBoards) {
      const dx = p.x - board.worldX;
      const dz = p.z - board.worldZ;
      if (dx * dx + dz * dz < 2.85 * 2.85) {
        onInteractClue(board.clueIndex);
        return;
      }
    }
    const pdx = p.x - maze.exitPortal.worldX;
    const pdz = p.z - maze.exitPortal.worldZ;
    if (pdx * pdx + pdz * pdz < 3.1 * 3.1) {
      if (gateUnlocked) onEnterUnlockedPortal();
      else onInteractPortal();
    }
  };

  useEffect(() => {
    if (triggerJumpNonce > 0 && !isModalOpen && posRef.current.y <= 0.02) {
      posRef.current.vy = 8.4;
      soundEngine.playJump();
    }
  }, [triggerJumpNonce, isModalOpen]);

  useEffect(() => {
    if (triggerInteractNonce > 0 && !isModalOpen) {
      performInteract();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerInteractNonce]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      const code = e.code;
      keysRef.current[code] = true;

      if (code === 'Space') {
        e.preventDefault();
        if (posRef.current.y <= 0.02) {
          posRef.current.vy = 8.4;
          soundEngine.playJump();
        }
      } else if (code === 'KeyE') {
        e.preventDefault();
        performInteract();
      } else if (code === 'KeyV') {
        e.preventDefault();
        onToggleViewMode();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalOpen, maze, gateUnlocked, onToggleViewMode]);

  // Dragging mouse steers the character's front heading + camera view together!
  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (isModalOpen) return;
      dragRef.current = {
        active: true,
        lastX: e.clientX,
        lastY: e.clientY,
        pointerId: e.pointerId,
      };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) return;
      const screenDx = e.clientX - dragRef.current.lastX;
      const screenDy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;

      const dx = isRotatedLandscape ? screenDy : screenDx;
      const dy = isRotatedLandscape ? -screenDx : screenDy;

      // Turn character & camera view smoothly together
      posRef.current.yaw -= dx * 0.006;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + dy * 0.0045,
        -0.18,
        0.78
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId === dragRef.current.pointerId) {
        dragRef.current.active = false;
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (isModalOpen) return;
      distRef.current = THREE.MathUtils.clamp(
        distRef.current + e.deltaY * 0.003,
        2.8,
        6.5
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, isModalOpen, isRotatedLandscape]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = posRef.current;
    const keys = keysRef.current;
    const touch = touchInputRef.current;

    let forwardInput = 0;
    let turnInput = 0;

    if (!isModalOpen) {
      if (keys['KeyW'] || keys['ArrowUp']) forwardInput += 1;
      if (keys['KeyS'] || keys['ArrowDown']) forwardInput -= 0.75;
      if (keys['KeyA'] || keys['ArrowLeft']) turnInput += 1;
      if (keys['KeyD'] || keys['ArrowRight']) turnInput -= 1;

      if (Math.abs(touch.moveY) > 0.08) forwardInput += touch.moveY;
      if (Math.abs(touch.moveX) > 0.08) turnInput -= touch.moveX;
      if (Math.abs(touch.lookX) > 0.06) turnInput -= touch.lookX * 1.15;
      if (Math.abs(touch.lookY) > 0.06) {
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current + touch.lookY * 1.45 * dt,
          -0.18,
          0.78
        );
      }
    }

    // Turning smoothly rotates both the character AND the camera view!
    if (Math.abs(turnInput) > 0.02) {
      const turnSpeed = 2.45;
      p.yaw += turnInput * turnSpeed * dt;
    }

    const isMoving = Math.abs(forwardInput) > 0.05;
    const isSprinting =
      isMoving &&
      forwardInput > 0 &&
      (Boolean(keys['ShiftLeft'] || keys['ShiftRight']) || touch.sprint);

    if (isMoving) {
      const dirX = Math.sin(p.yaw);
      const dirZ = Math.cos(p.yaw);
      const speed = isSprinting ? 7.4 : 4.7;

      const nextX = p.x + dirX * forwardInput * speed * dt;
      const nextZ = p.z + dirZ * forwardInput * speed * dt;

      const resolved = resolveCircleMazeCollision(nextX, nextZ, 0.38, maze);
      p.x = resolved.x;
      p.z = resolved.z;
    }

    if (p.y > 0 || p.vy > 0) {
      p.vy -= 22 * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
      }
    }

    const isAirborne = p.y > 0.04;
    if (
      animState.moving !== isMoving ||
      animState.sprinting !== isSprinting ||
      animState.airborne !== isAirborne
    ) {
      setAnimState({
        moving: isMoving,
        sprinting: isSprinting,
        airborne: isAirborne,
      });
    }

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(p.x, p.y, p.z);
      playerGroupRef.current.rotation.y = p.yaw;
    }

    // CHARACTER-ALIGNED CAMERA (moves strictly with character facing direction!)
    const forwardX = Math.sin(p.yaw);
    const forwardZ = Math.cos(p.yaw);

    if (viewMode === 'pov') {
      // First-person POV right from hero's eye line looking straight ahead
      const eyeY = p.y + 1.62;
      _desiredCam.set(p.x + forwardX * 0.12, eyeY, p.z + forwardZ * 0.12);
      _camTarget.set(
        p.x + forwardX * 10,
        eyeY - Math.sin(pitchRef.current) * 6,
        p.z + forwardZ * 10
      );
      camera.position.lerp(_desiredCam, Math.min(1, dt * 22));
      camera.lookAt(_camTarget);
    } else {
      // Action / Battle-game Over-the-Shoulder Chase View aligned to character heading
      const rightX = -Math.cos(p.yaw);
      const rightZ = Math.sin(p.yaw);
      const dist = distRef.current;
      const pitch = Math.max(0.06, pitchRef.current);

      const shoulderOffset = 0.32;
      const lookAheadDist = 4.5;

      _camTarget.set(
        p.x + forwardX * lookAheadDist + rightX * shoulderOffset * 0.4,
        p.y + 1.5 - Math.sin(pitch) * 1.2,
        p.z + forwardZ * lookAheadDist + rightZ * shoulderOffset * 0.4
      );

      const rawCamX =
        p.x - forwardX * Math.cos(pitch) * dist + rightX * shoulderOffset;
      const rawCamY = p.y + 1.68 + Math.sin(pitch) * dist * 0.65;
      const rawCamZ =
        p.z - forwardZ * Math.cos(pitch) * dist + rightZ * shoulderOffset;

      const safeCam = clipCameraToMaze(
        p.x,
        p.y + 1.5,
        p.z,
        rawCamX,
        rawCamY,
        rawCamZ,
        maze
      );
      _desiredCam.set(safeCam.x, safeCam.y, safeCam.z);

      camera.position.lerp(_desiredCam, Math.min(1, dt * 16));
      camera.lookAt(_camTarget);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isSprinting ? 60 : viewMode === 'pov' ? 62 : 55;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8, dt);
        camera.updateProjectionMatrix();
      }
    }

    let nextTarget: NearbyTarget = null;
    let nextKey = 'none';

    for (const board of maze.clueBoards) {
      const dx = p.x - board.worldX;
      const dz = p.z - board.worldZ;
      if (dx * dx + dz * dz < 2.85 * 2.85) {
        nextTarget = { kind: 'clue', clueIndex: board.clueIndex, label: board.label };
        nextKey = `clue-${board.clueIndex}`;
        break;
      }
    }

    if (!nextTarget) {
      const pdx = p.x - maze.exitPortal.worldX;
      const pdz = p.z - maze.exitPortal.worldZ;
      const distSq = pdx * pdx + pdz * pdz;
      if (distSq < 3.1 * 3.1) {
        nextTarget = { kind: 'portal', unlocked: gateUnlocked };
        nextKey = `portal-${gateUnlocked ? 'open' : 'locked'}`;
      }
      if (gateUnlocked && distSq < 1.2 * 1.2 && !enteredPortalRef.current && !isModalOpen) {
        enteredPortalRef.current = true;
        onEnterUnlockedPortal();
      }
    }

    if (nextKey !== lastNearbyKeyRef.current) {
      lastNearbyKeyRef.current = nextKey;
      onNearbyChange(nextTarget);
    }

    if (onPlayerMoveReport && state.clock.elapsedTime - lastReportRef.current > 0.08) {
      lastReportRef.current = state.clock.elapsedTime;
      onPlayerMoveReport(p.x, p.z, p.yaw);
    }
  });

  return (
    <group ref={playerGroupRef}>
      <StylizedCharacter
        character={character}
        isMoving={animState.moving}
        isSprinting={animState.sprinting}
        isAirborne={animState.airborne}
        hidden={viewMode === 'pov'}
      />
    </group>
  );
}

export function MazeScene({
  maze,
  character,
  clueTexts,
  viewedClueIndices,
  gateUnlocked,
  isModalOpen,
  isRotatedLandscape = false,
  viewMode,
  touchInputRef,
  onNearbyChange,
  onInteractClue,
  onInteractPortal,
  onEnterUnlockedPortal,
  onPlayerMoveReport,
  onToggleViewMode,
  triggerJumpNonce,
  triggerInteractNonce,
}: MazeSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const theme = MAZE_THEMES[maze.theme];

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#0e131a] p-6 text-center">
        <p className="font-display text-xl font-semibold text-slate-100">
          ৩ডি দৃশ্য সাময়িকভাবে বিরতিতে রয়েছে
        </p>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          ব্রাউজার গ্রাফিক্স কনটেক্সট সাময়িকভাবে স্থগিত করেছে। নিচের বোতামে ক্লিক করে পুনরায় চালু করুন।
        </p>
        <button
          onClick={() => setContextLost(false)}
          className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-amber-400"
        >
          পুনরায় চালু করুন
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Canvas
        shadows={!isSoftwareWebGL}
        dpr={isSoftwareWebGL ? 1 : [1, 2]}
        resize={{ offsetSize: true }}
        camera={{ position: [0, 3, -5], fov: 55, near: 0.15, far: 220 }}
        gl={{
          antialias: !isSoftwareWebGL,
          powerPreference: 'high-performance',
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
        <color attach="background" args={[theme.skyHorizonColor]} />
        <fogExp2 attach="fog" args={[theme.fogColor, theme.fogDensity]} />
        <StudioEnvironment />

        <hemisphereLight
          args={[theme.hemiSkyColor, theme.hemiGroundColor, theme.hemiIntensity]}
        />
        <directionalLight
          position={[22, 32, 18]}
          intensity={theme.keyLightIntensity}
          color={theme.keyLightColor}
          castShadow={!isSoftwareWebGL}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-34}
          shadow-camera-right={34}
          shadow-camera-top={34}
          shadow-camera-bottom={-34}
          shadow-camera-near={2}
          shadow-camera-far={85}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />

        <MazeWorldGeometry
          maze={maze}
          theme={theme}
          clueTexts={clueTexts}
          viewedClueIndices={viewedClueIndices}
          gateUnlocked={gateUnlocked}
          onClickClue={onInteractClue}
          onClickPortal={() => {
            if (gateUnlocked) onEnterUnlockedPortal();
            else onInteractPortal();
          }}
        />

        <PlayerAndCameraController
          maze={maze}
          character={character}
          gateUnlocked={gateUnlocked}
          isModalOpen={isModalOpen}
          isRotatedLandscape={isRotatedLandscape}
          viewMode={viewMode}
          touchInputRef={touchInputRef}
          onNearbyChange={onNearbyChange}
          onInteractClue={onInteractClue}
          onInteractPortal={onInteractPortal}
          onEnterUnlockedPortal={onEnterUnlockedPortal}
          onPlayerMoveReport={onPlayerMoveReport}
          onToggleViewMode={onToggleViewMode}
          triggerJumpNonce={triggerJumpNonce}
          triggerInteractNonce={triggerInteractNonce}
        />
      </Canvas>
    </div>
  );
}

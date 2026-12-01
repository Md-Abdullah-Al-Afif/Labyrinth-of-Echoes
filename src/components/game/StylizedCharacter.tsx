import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterDefinition } from '../../data/characters';
import { buildStylizedCharacter } from '../../lib/characterMesh';

interface StylizedCharacterProps {
  character: CharacterDefinition;
  isMoving?: boolean;
  isSprinting?: boolean;
  isAirborne?: boolean;
  turntable?: boolean;
  hidden?: boolean;
}

export function StylizedCharacter({
  character,
  isMoving = false,
  isSprinting = false,
  isAirborne = false,
  turntable = false,
  hidden = false,
}: StylizedCharacterProps) {
  const rig = useMemo(() => buildStylizedCharacter(character), [character]);
  const phaseRef = useRef(0);

  useFrame((_, rawDelta) => {
    if (hidden) return;
    const dt = Math.min(rawDelta, 0.05);
    const speed = isSprinting ? 13.0 : isMoving ? 8.5 : 2.2;
    phaseRef.current += dt * speed;
    const t = phaseRef.current;

    if (turntable) {
      rig.root.rotation.y += dt * 0.42;
    }

    const moveAmp = isAirborne
      ? 0.22
      : isMoving
      ? isSprinting
        ? 0.78
        : 0.52
      : 0.025;

    const targetL = isAirborne ? 0.36 : Math.sin(t) * moveAmp;
    const targetR = isAirborne ? -0.28 : -Math.sin(t) * moveAmp;
    rig.leftLeg.rotation.x = THREE.MathUtils.damp(
      rig.leftLeg.rotation.x,
      targetL,
      13,
      dt
    );
    rig.rightLeg.rotation.x = THREE.MathUtils.damp(
      rig.rightLeg.rotation.x,
      targetR,
      13,
      dt
    );

    const targetLA = isAirborne ? -0.7 : -Math.sin(t) * moveAmp * 0.9;
    const targetRA = isAirborne ? -0.7 : Math.sin(t) * moveAmp * 0.9;
    rig.leftArm.rotation.x = THREE.MathUtils.damp(
      rig.leftArm.rotation.x,
      targetLA,
      13,
      dt
    );
    rig.rightArm.rotation.x = THREE.MathUtils.damp(
      rig.rightArm.rotation.x,
      targetRA,
      13,
      dt
    );
    rig.leftArm.rotation.z = THREE.MathUtils.damp(
      rig.leftArm.rotation.z,
      isMoving ? 0.12 : 0.08,
      8,
      dt
    );
    rig.rightArm.rotation.z = THREE.MathUtils.damp(
      rig.rightArm.rotation.z,
      isMoving ? -0.12 : -0.08,
      8,
      dt
    );

    const bobY = isAirborne
      ? 0
      : isMoving
      ? Math.abs(Math.sin(t)) * (isSprinting ? 0.075 : 0.04)
      : Math.sin(t) * 0.012;
    const targetLean = isAirborne
      ? -0.06
      : isMoving
      ? isSprinting
        ? 0.16
        : 0.07
      : 0;
    rig.body.position.y = THREE.MathUtils.damp(
      rig.body.position.y,
      bobY,
      14,
      dt
    );
    rig.body.rotation.x = THREE.MathUtils.damp(
      rig.body.rotation.x,
      targetLean,
      11,
      dt
    );

    if (rig.cape) {
      const wave = isMoving ? (isSprinting ? 0.38 : 0.22) : 0.06;
      rig.cape.rotation.x = THREE.MathUtils.damp(
        rig.cape.rotation.x,
        wave + Math.sin(t * 1.4) * 0.05,
        8,
        dt
      );
    }

    const sway = isMoving ? 0 : Math.sin(t * 0.6) * 0.045;
    rig.head.rotation.y = THREE.MathUtils.damp(
      rig.head.rotation.y,
      sway,
      6,
      dt
    );
  });

  if (hidden) return null;

  return <primitive object={rig.root} />;
}

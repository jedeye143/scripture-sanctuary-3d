import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BOOK_BY_OSIS } from '../data/bibleBooks';
import {
  getBookCoverTexture,
  getPaperEdgesTexture,
} from './proceduralTextures';
import { useBibleStore } from '../stores/useBibleStore';
import { useGameStore, type ReachingBookTarget } from '../stores/useGameStore';

const REACH_DURATION = 0.62;
const OVERLAP_HOLD_SEC = 0.24;
const UP_AXIS = new THREE.Vector3(0, 1, 0);

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface ReachFlightProps {
  target: ReachingBookTarget;
}

const ReachFlightMesh: React.FC<ReachFlightProps> = ({ target }) => {
  const { camera } = useThree();
  const clearBookReach = useGameStore((s) => s.clearBookReach);
  const openBookReader = useBibleStore((s) => s.openBookReader);

  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);
  const readerOpenedRef = useRef(false);
  const clearedRef = useRef(false);
  const activeTranslation = useBibleStore((s) => s.translation);

  // Reusable scratch vectors/quaternions to keep useFrame allocation-free
  const scratch = useMemo(
    () => ({
      startPos: new THREE.Vector3(),
      pulledPos: new THREE.Vector3(),
      midPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      pos: new THREE.Vector3(),
      outDir: new THREE.Vector3(),
      camFwd: new THREE.Vector3(),
      camRight: new THREE.Vector3(),
      camUp: new THREE.Vector3(),
      startQuat: new THREE.Quaternion(),
      pulledQuat: new THREE.Quaternion(),
      endQuat: new THREE.Quaternion(),
      tiltQuat: new THREE.Quaternion(),
      euler: new THREE.Euler(0, 0, 0, 'YXZ'),
      curScale: new THREE.Vector3(),
      startScale: new THREE.Vector3(1, 1, 1),
      endScale: new THREE.Vector3(1, 1, 1),
    }),
    [],
  );

  const bookMeta = BOOK_BY_OSIS[target.osis];
  const translationShort = (target.translation ?? activeTranslation).toUpperCase();

  const coverTexture = useMemo(
    () =>
      getBookCoverTexture(
        bookMeta?.name ?? target.bookName,
        target.osis,
        target.color,
        true,
        {
          testament: bookMeta?.testament,
          category: bookMeta?.category,
          chapters: bookMeta?.chapters,
          selectedChapter: target.chapter,
          description: bookMeta?.description,
          translationShort:
            translationShort === 'GENEVA1599' ? 'GEN' : translationShort,
        },
      ),
    [bookMeta, target, translationShort],
  );
  const paperEdgesTex = useMemo(() => getPaperEdgesTexture(), []);

  useEffect(() => {
    elapsedRef.current = 0;
    readerOpenedRef.current = false;
    clearedRef.current = false;

    const { outDir, startPos, pulledPos, startQuat, pulledQuat, euler, startScale } =
      scratch;
    startPos.set(target.worldPos[0], target.worldPos[1], target.worldPos[2]);
    outDir.set(0, 0, 1).applyAxisAngle(UP_AXIS, target.rotationY).normalize();

    if (target.kind === 'upright') {
      // Spine faces out along outDir; rotate +90deg around Y so canonical -X spine points along +Z local
      euler.set(0, target.rotationY + Math.PI / 2, 0, 'YXZ');
      startQuat.setFromEuler(euler);
      // Slight backward tip as hand hooks the headband from the shelf
      scratch.tiltQuat.setFromEuler(new THREE.Euler(0.16, 0, -0.14, 'YXZ'));
      pulledQuat.copy(startQuat).multiply(scratch.tiltQuat);
      pulledPos
        .copy(startPos)
        .addScaledVector(outDir, 0.28)
        .addScaledVector(UP_AXIS, 0.035);
      startScale.set(0.76, 0.78, 0.85);
    } else if (target.kind === 'pedestal' || target.kind === 'lectern') {
      const pitchTilt = target.kind === 'pedestal' ? 0.36 : 0.28;
      euler.set(-Math.PI / 2 + pitchTilt, target.rotationY, 0, 'YXZ');
      startQuat.setFromEuler(euler);
      scratch.tiltQuat.setFromEuler(new THREE.Euler(0.24, 0, 0, 'YXZ'));
      pulledQuat.copy(startQuat).multiply(scratch.tiltQuat);
      pulledPos
        .copy(startPos)
        .addScaledVector(UP_AXIS, 0.22)
        .addScaledVector(outDir, 0.14);
      startScale.set(1.18, 1.18, 1.05);
    } else {
      euler.set(-0.22, target.rotationY, 0, 'YXZ');
      startQuat.setFromEuler(euler);
      scratch.tiltQuat.setFromEuler(new THREE.Euler(0.16, 0.12, 0, 'YXZ'));
      pulledQuat.copy(startQuat).multiply(scratch.tiltQuat);
      pulledPos
        .copy(startPos)
        .addScaledVector(outDir, 0.24)
        .addScaledVector(UP_AXIS, 0.045);
      startScale.set(0.95, 0.95, 0.98);
    }

    if (groupRef.current) {
      groupRef.current.position.copy(startPos);
      groupRef.current.quaternion.copy(startQuat);
      groupRef.current.scale.copy(startScale);
    }
  }, [target, scratch]);

  useFrame((_, rawDelta) => {
    const group = groupRef.current;
    if (!group || clearedRef.current) return;

    const dt = Math.min(rawDelta, 0.05);
    elapsedRef.current += dt;
    const t = Math.min(1, elapsedRef.current / REACH_DURATION);

    const {
      startPos,
      pulledPos,
      midPos,
      endPos,
      pos,
      camFwd,
      camRight,
      camUp,
      startQuat,
      pulledQuat,
      endQuat,
      tiltQuat,
      curScale,
      startScale,
      endScale,
    } = scratch;

    // Match 3D book height cleanly to ~71% of viewport height where InteractiveClosedBookCover sits
    const fovDeg =
      camera instanceof THREE.PerspectiveCamera ? camera.fov : 60;
    const halfTan = Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));
    const endDist = 0.37 / (2 * halfTan * 0.71);

    camFwd.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    camRight.set(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
    camUp.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();

    endPos
      .copy(camera.position)
      .addScaledVector(camFwd, endDist)
      .addScaledVector(camUp, -endDist * 0.015);

    // Match initial subtle resting pose of InteractiveClosedBookCover (rx ~ +1.5deg, ry ~ -3deg)
    tiltQuat.setFromEuler(
      new THREE.Euler(
        THREE.MathUtils.degToRad(1.5),
        THREE.MathUtils.degToRad(-3),
        0,
        'YXZ',
      ),
    );
    endQuat.copy(camera.quaternion).multiply(tiltQuat);

    if (t < 0.28) {
      // Phase 1: Physical draw from shelf / cradle
      const u = easeOutCubic(t / 0.28);
      pos.lerpVectors(startPos, pulledPos, u);
      group.quaternion.slerpQuaternions(startQuat, pulledQuat, u);
      curScale.lerpVectors(startScale, endScale, u * 0.22);
    } else {
      // Phase 2: Quadratic arc sweep into reader's hands, turning front cover toward eyes
      const u = easeInOutCubic((t - 0.28) / 0.72);
      midPos
        .lerpVectors(pulledPos, endPos, 0.45)
        .addScaledVector(camUp, 0.085)
        .addScaledVector(camRight, 0.055);

      const inv = 1 - u;
      pos.set(
        inv * inv * pulledPos.x + 2 * inv * u * midPos.x + u * u * endPos.x,
        inv * inv * pulledPos.y + 2 * inv * u * midPos.y + u * u * endPos.y,
        inv * inv * pulledPos.z + 2 * inv * u * midPos.z + u * u * endPos.z,
      );

      group.quaternion.slerpQuaternions(pulledQuat, endQuat, u);
      curScale.lerpVectors(startScale, endScale, 0.22 + u * 0.78);
    }

    group.position.copy(pos);
    group.scale.copy(curScale);

    if (t >= 1 && !readerOpenedRef.current) {
      readerOpenedRef.current = true;
      openBookReader(
        target.osis,
        target.chapter,
        target.verse,
        target.translation,
        { showCoverFirst: true },
      );
      window.setTimeout(() => {
        if (!clearedRef.current) {
          clearedRef.current = true;
          clearBookReach();
        }
      }, OVERLAP_HOLD_SEC * 1000);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Leather cover board (+Z front cover, -Z back board) */}
      <mesh castShadow>
        <boxGeometry args={[0.29, 0.37, 0.068]} />
        <meshStandardMaterial
          map={coverTexture}
          emissive="#8a6529"
          emissiveIntensity={0.09}
          roughness={0.4}
          metalness={0.18}
        />
      </mesh>
      {/* Rounded leather spine with raised cords along -X */}
      <mesh position={[-0.142, 0, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 0.368, 12]} />
        <meshStandardMaterial color={target.color} roughness={0.44} metalness={0.12} />
      </mesh>
      {[-0.12, -0.06, 0, 0.06, 0.12].map((ry) => (
        <mesh key={ry} position={[-0.142, ry, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.014, 12]} />
          <meshStandardMaterial color="#b99043" metalness={0.62} roughness={0.32} />
        </mesh>
      ))}
      {/* Gilt-edged cream page block */}
      <mesh position={[0.014, 0, 0]}>
        <boxGeometry args={[0.264, 0.344, 0.052]} />
        <meshStandardMaterial map={paperEdgesTex} roughness={0.7} />
      </mesh>
      {/* Brass fore-edge corner clasps */}
      {[1, -1].map((sy) => (
        <mesh key={sy} position={[0.136, sy * 0.172, 0]}>
          <boxGeometry args={[0.022, 0.024, 0.072]} />
          <meshStandardMaterial color="#d4af5c" metalness={0.82} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
};

export const ReachingBookRig: React.FC = () => {
  const reachingBook = useGameStore((s) => s.reachingBook);

  if (!reachingBook) return null;

  return <ReachFlightMesh key={reachingBook.id} target={reachingBook} />;
};

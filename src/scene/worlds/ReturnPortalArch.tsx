import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../stores/useGameStore';
import { Interactable } from '../InteractableContext';
import { getSignageTexture } from '../proceduralTextures';

interface ReturnPortalArchProps {
  id: string;
  position: [number, number, number];
}

export const ReturnPortalArch: React.FC<ReturnPortalArchProps> = ({
  id,
  position,
}) => {
  const enterWorld = useGameStore((s) => s.enterWorld);
  const portalRingRef = useRef<THREE.Mesh>(null);

  const returnSign = useMemo(
    () => getSignageTexture('RETURN TO GRAND LIBRARY', 'Press E at Gateway'),
    [],
  );

  const archDoorGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, 0.12);
    shape.lineTo(-1.12, 2.25);
    shape.absarc(0, 2.25, 1.12, Math.PI, 0, true);
    shape.lineTo(1.12, 0.12);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 28);
  }, []);

  useFrame(({ clock }) => {
    if (portalRingRef.current) {
      portalRingRef.current.rotation.z = clock.getElapsedTime() * 0.3;
    }
  });

  return (
    <group position={position}>
      <CuboidCollider args={[0.35, 1.9, 0.35]} position={[-1.44, 1.9, 0]} />
      <CuboidCollider args={[0.35, 1.9, 0.35]} position={[1.44, 1.9, 0]} />

      {/* Marble Threshold */}
      <mesh position={[0, 0.06, -0.06]} receiveShadow castShadow>
        <boxGeometry args={[3.5, 0.12, 0.92]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.42} />
      </mesh>

      {/* Piers & Fluted Columns */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 1.44, 1.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 3.55, 0.56]} />
            <meshStandardMaterial color="#a6957b" roughness={0.66} />
          </mesh>
          <mesh position={[side * 1.24, 0.24, -0.18]} castShadow>
            <boxGeometry args={[0.44, 0.24, 0.44]} />
            <meshStandardMaterial color="#b8a78c" roughness={0.55} />
          </mesh>
          <mesh position={[side * 1.24, 1.32, -0.18]} castShadow>
            <cylinderGeometry args={[0.15, 0.18, 1.95, 16]} />
            <meshStandardMaterial color="#cbb99e" roughness={0.56} />
          </mesh>
          <mesh position={[side * 1.24, 2.34, -0.18]}>
            <cylinderGeometry args={[0.21, 0.16, 0.14, 16]} />
            <meshStandardMaterial color="#b38a42" metalness={0.68} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Stone & Gold Archivolts */}
      <mesh position={[0, 2.25, 0]}>
        <torusGeometry args={[1.34, 0.21, 14, 34, Math.PI]} />
        <meshStandardMaterial color="#b5a48a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.25, -0.08]}>
        <torusGeometry args={[1.15, 0.075, 12, 34, Math.PI]} />
        <meshStandardMaterial color="#b88f44" metalness={0.72} roughness={0.28} />
      </mesh>

      {/* Entablature Cornice Beam & Recessed Return Plaque (facing North -Z toward player) */}
      <mesh position={[0, 3.84, -0.02]} castShadow>
        <boxGeometry args={[3.42, 0.56, 0.62]} />
        <meshStandardMaterial color="#342318" roughness={0.54} />
      </mesh>
      <mesh position={[0, 4.16, -0.02]} castShadow>
        <boxGeometry args={[3.62, 0.12, 0.74]} />
        <meshStandardMaterial color="#9e763e" metalness={0.58} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.84, -0.34]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.76, 0.44]} />
        <meshStandardMaterial map={returnSign} roughness={0.38} />
      </mesh>

      <Interactable
        target={{
          id,
          type: 'portal',
          title: 'Grand Scripture Library',
          prompt: 'Press E to Return to the Grand Library',
          subtitle: 'Return to the North Apse',
          priority: 5,
          worldId: 'library',
        }}
        onInteract={() => enterWorld('library', false)}
      >
        <mesh geometry={archDoorGeometry}>
          <meshStandardMaterial
            color="#c9a252"
            emissive="#c9a252"
            emissiveIntensity={0.6}
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh ref={portalRingRef} position={[0, 1.75, -0.04]}>
          <ringGeometry args={[0.56, 0.68, 28]} />
          <meshBasicMaterial color="#fbf2d6" side={THREE.DoubleSide} />
        </mesh>
      </Interactable>
    </group>
  );
};

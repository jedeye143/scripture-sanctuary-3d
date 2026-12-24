import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { audioService } from '../services/audioService';
import { useGameStore } from '../stores/useGameStore';
import type { InteractableTarget } from '../types';
import { Interactable } from './InteractableContext';
import { getSignageTexture, getSoftParticleTexture } from './proceduralTextures';

interface CatalogPortalProps {
  id: string;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

const STAR_COUNT = 42;

/**
 * Grand "Archive of Worlds" portal — a celestial doorway that opens the
 * interactive catalog of all 66 biblical book worlds (plus Eden & Galilee).
 */
export const CatalogPortal: React.FC<CatalogPortalProps> = ({
  id,
  position,
  rotationY = 0,
  scale = 1,
}) => {
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const bookGroupRef = useRef<THREE.Group>(null);

  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const pushNotification = useGameStore((s) => s.pushNotification);

  const signTex = useMemo(
    () => getSignageTexture('ARCHIVE OF WORLDS', 'BROWSE ALL 66 BOOK WORLDS'),
    [],
  );

  // True arched doorway geometry matching the semicircular arch top (radius 1.12)
  const archDoorGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, 0.12);
    shape.lineTo(-1.12, 2.25);
    shape.absarc(0, 2.25, 1.12, Math.PI, 0, true);
    shape.lineTo(1.12, 0.12);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 28);
  }, []);

  // Twinkling starfield inside the doorway
  const starGeo = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.95;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.35 + Math.random() * 2.6;
      positions[i * 3 + 2] = -0.15 - Math.random() * 0.25;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.4;
      ringARef.current.rotation.x = Math.sin(t * 0.3) * 0.25;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.28;
      ringBRef.current.rotation.y = Math.cos(t * 0.22) * 0.3;
    }
    if (bookGroupRef.current) {
      bookGroupRef.current.position.y = 1.72 + Math.sin(t * 1.1) * 0.05;
      bookGroupRef.current.rotation.y = Math.sin(t * 0.5) * 0.35;
    }
  });

  const target: InteractableTarget = useMemo(
    () => ({
      id,
      type: 'worlds_catalog',
      title: 'Archive of the Sixty-Six Worlds',
      prompt: 'Press E to Browse All Biblical Worlds',
      subtitle: 'Eden · Galilee · A Living World for Every Book',
      priority: 4,
    }),
    [id],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Solid side pier colliders */}
      <CuboidCollider args={[0.35, 1.9, 0.35]} position={[-1.44, 1.9, 0]} />
      <CuboidCollider args={[0.35, 1.9, 0.35]} position={[1.44, 1.9, 0]} />

      {/* Stepped Marble Threshold */}
      <mesh position={[0, 0.06, 0.06]} receiveShadow castShadow>
        <boxGeometry args={[3.5, 0.12, 0.92]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.42} />
      </mesh>

      {/* Outer Limestone Piers & Fluted Flanking Columns */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 1.44, 1.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 3.55, 0.56]} />
            <meshStandardMaterial color="#a6957b" roughness={0.66} />
          </mesh>
          <mesh position={[side * 1.24, 0.24, 0.18]} castShadow>
            <boxGeometry args={[0.44, 0.24, 0.44]} />
            <meshStandardMaterial color="#b8a78c" roughness={0.55} />
          </mesh>
          <mesh position={[side * 1.24, 1.32, 0.18]} castShadow>
            <cylinderGeometry args={[0.15, 0.18, 1.95, 16]} />
            <meshStandardMaterial color="#cbb99e" roughness={0.56} />
          </mesh>
          <mesh position={[side * 1.24, 2.34, 0.18]}>
            <cylinderGeometry args={[0.21, 0.16, 0.14, 16]} />
            <meshStandardMaterial color="#b38a42" metalness={0.68} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Celestial Archivolt Arches */}
      <mesh position={[0, 2.25, 0]}>
        <torusGeometry args={[1.34, 0.21, 14, 34, Math.PI]} />
        <meshStandardMaterial color="#8d7bb0" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.25, 0.08]}>
        <torusGeometry args={[1.15, 0.075, 12, 34, Math.PI]} />
        <meshStandardMaterial color="#e0be6c" metalness={0.78} roughness={0.26} />
      </mesh>
      <mesh position={[0, 3.52, 0.14]}>
        <boxGeometry args={[0.32, 0.36, 0.26]} />
        <meshStandardMaterial color="#e0be6c" metalness={0.74} roughness={0.26} />
      </mesh>

      {/* Classical Entablature Cornice & Brass Nameplate */}
      <mesh position={[0, 3.84, 0.02]} castShadow>
        <boxGeometry args={[3.42, 0.56, 0.62]} />
        <meshStandardMaterial color="#2c2033" roughness={0.5} />
      </mesh>
      <mesh position={[0, 4.16, 0.02]} castShadow>
        <boxGeometry args={[3.62, 0.12, 0.74]} />
        <meshStandardMaterial color="#9e763e" metalness={0.58} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.84, 0.34]}>
        <planeGeometry args={[2.76, 0.44]} />
        <meshStandardMaterial map={signTex} roughness={0.38} />
      </mesh>

      {/* Interactive Celestial Doorway */}
      <Interactable
        target={target}
        onInteract={() => {
          audioService.unlockAndStartAmbient();
          audioService.playInteract();
          setActivePanel('worlds');
          pushNotification({
            kind: 'world',
            title: 'Archive of Worlds Unsealed',
            subtitle: 'Browse all 66 biblical book worlds',
          });
        }}
      >
        {/* Starfield veil */}
        <mesh geometry={archDoorGeometry} position={[0, 0, -0.02]}>
          <meshStandardMaterial
            color="#141b3d"
            emissive="#3d4f9e"
            emissiveIntensity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
        <points geometry={starGeo}>
          <pointsMaterial
            map={getSoftParticleTexture()}
            color="#ffe9b0"
            size={0.09}
            sizeAttenuation
            transparent
            opacity={0.95}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Rotating golden astrolabe rings */}
        <mesh ref={ringARef} position={[0, 1.7, 0.06]}>
          <torusGeometry args={[0.72, 0.028, 10, 40]} />
          <meshStandardMaterial
            color="#e0be6c"
            emissive="#c9a252"
            emissiveIntensity={0.7}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>
        <mesh ref={ringBRef} position={[0, 1.7, 0.09]} rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[0.52, 0.022, 10, 36]} />
          <meshStandardMaterial
            color="#d4af5c"
            emissive="#e0be6c"
            emissiveIntensity={0.55}
            metalness={0.8}
            roughness={0.24}
          />
        </mesh>

        {/* Floating open-book glyph */}
        <group ref={bookGroupRef} position={[0, 1.72, 0.12]}>
          <mesh rotation={[0.15, 0.5, 0]}>
            <boxGeometry args={[0.34, 0.05, 0.24]} />
            <meshStandardMaterial
              color="#8c5a2e"
              emissive="#c9a252"
              emissiveIntensity={0.5}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[-0.085, 0.045, 0]} rotation={[0, 0.28, 0]}>
            <boxGeometry args={[0.15, 0.02, 0.2]} />
            <meshStandardMaterial color="#f5e6bd" roughness={0.7} />
          </mesh>
          <mesh position={[0.085, 0.045, 0]} rotation={[0, -0.28, 0]}>
            <boxGeometry args={[0.15, 0.02, 0.2]} />
            <meshStandardMaterial color="#f5e6bd" roughness={0.7} />
          </mesh>
        </group>

        {/* Generous invisible hit volume */}
        <mesh position={[0, 1.75, 0.05]}>
          <boxGeometry args={[2.5, 3.6, 0.5]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </Interactable>
    </group>
  );
};

import React, { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useInteractableRegistry } from './InteractableContext';
import { getSignageTexture, getWalnutWoodTexture } from './proceduralTextures';

interface BookshelfStackProps {
  id: string;
  position: [number, number, number];
  southSign?: { title: string; subtitle: string };
  northSign?: { title: string; subtitle: string };
}

export const BookshelfStack: React.FC<BookshelfStackProps> = ({
  id,
  position,
  southSign,
  northSign,
}) => {
  const walnutTexture = useMemo(() => getWalnutWoodTexture(), []);
  const occluderRef = useRef<THREE.Mesh>(null);
  const { registerOccluder, unregisterOccluder } = useInteractableRegistry();

  const southTex = useMemo(
    () => (southSign ? getSignageTexture(southSign.title, southSign.subtitle) : null),
    [southSign],
  );
  const northTex = useMemo(
    () => (northSign ? getSignageTexture(northSign.title, northSign.subtitle) : null),
    [northSign],
  );

  useEffect(() => {
    const mesh = occluderRef.current;
    if (!mesh) return;
    registerOccluder(`shelf:${id}`, mesh);
    return () => unregisterOccluder(`shelf:${id}`);
  }, [id, registerOccluder, unregisterOccluder]);

  return (
    <group position={position}>
      {/* Solid collision volume */}
      <CuboidCollider args={[3.95, 2.25, 0.56]} position={[0, 2.25, 0]} />

      {/* Center walnut spine partition (also raycast occluder) */}
      <mesh ref={occluderRef} position={[0, 2.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.7, 4.45, 0.22]} />
        <meshStandardMaterial map={walnutTexture} color="#281a12" roughness={0.62} />
      </mesh>

      {/* Stepped Base Plinth with Brass Foot Trim */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.92, 0.44, 1.08]} />
        <meshStandardMaterial map={walnutTexture} color="#22160f" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[7.98, 0.08, 1.12]} />
        <meshStandardMaterial color="#8f6b3e" metalness={0.58} roughness={0.35} />
      </mesh>

      {/* Ornate Crown Cornice & Stepped Pediment */}
      <mesh position={[0, 4.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.04, 0.22, 1.18]} />
        <meshStandardMaterial map={walnutTexture} color="#342217" roughness={0.52} />
      </mesh>
      <mesh position={[0, 4.56, 0]} castShadow>
        <boxGeometry args={[8.2, 0.12, 1.28]} />
        <meshStandardMaterial color="#8c683a" metalness={0.55} roughness={0.36} />
      </mesh>
      {/* Top Arch Crest Medallion */}
      <mesh position={[0, 4.8, 0]}>
        <cylinderGeometry args={[0.38, 0.48, 0.36, 12]} />
        <meshStandardMaterial color="#b48c44" metalness={0.68} roughness={0.3} />
      </mesh>

      {/* Protruding Waist Display Ledge (Y=1.04) with Brass Lip */}
      <mesh position={[0, 1.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.88, 0.09, 1.24]} />
        <meshStandardMaterial map={walnutTexture} color="#3a271a" roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.04, 0.625]}>
        <boxGeometry args={[7.88, 0.035, 0.02]} />
        <meshStandardMaterial color="#c49a4c" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.04, -0.625]}>
        <boxGeometry args={[7.88, 0.035, 0.02]} />
        <meshStandardMaterial color="#c49a4c" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Upper Shelves (Y=2.02, 2.84, 3.64) */}
      {[2.02, 2.84, 3.64].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.76, 0.08, 0.94]} />
          <meshStandardMaterial map={walnutTexture} color="#362418" roughness={0.55} />
        </mesh>
      ))}

      {/* Warm Integrated Museum Gallery Light Strips under Top Cornice & Mid Shelf */}
      {[1.96, 3.58].map((ly) => (
        <React.Fragment key={`light-${ly}`}>
          <mesh position={[0, ly, 0.41]}>
            <boxGeometry args={[7.3, 0.022, 0.03]} />
            <meshStandardMaterial
              color="#ffe9b5"
              emissive="#ffc46b"
              emissiveIntensity={1.55}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, ly, -0.41]}>
            <boxGeometry args={[7.3, 0.022, 0.03]} />
            <meshStandardMaterial
              color="#ffe9b5"
              emissive="#ffc46b"
              emissiveIntensity={1.55}
              roughness={0.2}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Fluted Vertical Pilasters with Brass Capitals dividing the 4 sub-bays */}
      {[-3.82, -1.92, 0, 1.92, 3.82].map((x) => (
        <group key={x} position={[x, 2.3, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.16, 4.15, 0.92]} />
            <meshStandardMaterial map={walnutTexture} color="#2e1e14" roughness={0.56} />
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <boxGeometry args={[0.19, 0.08, 0.95]} />
            <meshStandardMaterial color="#aa8244" metalness={0.62} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Carved Brass Section Plaques */}
      {southTex && (
        <mesh position={[0, 4.02, 0.54]}>
          <planeGeometry args={[2.95, 0.6]} />
          <meshStandardMaterial map={southTex} roughness={0.36} metalness={0.25} />
        </mesh>
      )}
      {northTex && (
        <mesh position={[0, 4.02, -0.54]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.95, 0.6]} />
          <meshStandardMaterial map={northTex} roughness={0.36} metalness={0.25} />
        </mesh>
      )}
    </group>
  );
};

interface BookendsInstancedProps {
  stacks: Array<{ x: number; z: number }>;
}

/**
 * Renders carved bronze bookends flanking every sub-bay's interactive book cluster
 * in one InstancedMesh draw call.
 */
export const BookendsInstanced: React.FC<BookendsInstancedProps> = ({ stacks }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const positions = useMemo(() => {
    const out: Array<[number, number, number]> = [];
    const tierBases = [0.46, 2.06, 2.88];
    const faces = [0.25, -0.25];
    const subBays = [-2.87, -0.96, 0.96, 2.87];
    const sideOffsets = [-0.57, 0.57];

    for (const stack of stacks) {
      for (const yBase of tierBases) {
        for (const zFace of faces) {
          for (const bx of subBays) {
            for (const sx of sideOffsets) {
              out.push([stack.x + bx + sx, yBase + 0.11, stack.z + zFace]);
            }
          }
        }
      }
    }
    return out;
  }, [stacks]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    positions.forEach(([x, y, z], idx) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(0.045, 0.22, 0.24);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, positions.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#9c753d" metalness={0.68} roughness={0.32} />
    </instancedMesh>
  );
};

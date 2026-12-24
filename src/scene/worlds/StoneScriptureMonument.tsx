import React, { useMemo } from 'react';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { Interactable } from '../InteractableContext';
import { getSignageTexture } from '../proceduralTextures';

interface StoneScriptureMonumentProps {
  id: string;
  position: [number, number, number];
  rotationY?: number;
  title: string;
  prompt: string;
  subtitle: string;
  signLine1: string;
  signLine2: string;
  priority?: number;
  stoneColor?: string;
  baseColor?: string;
  onInteract: () => void;
}

/**
 * Refined carved stone Scripture stele — stepped plinth, fluted side pilasters,
 * pedimented crown with antique bronze molding, sculpted open stone scroll crest,
 * and a softly illuminated recessed bronze Scripture plaque.
 */
export const StoneScriptureMonument: React.FC<StoneScriptureMonumentProps> = ({
  id,
  position,
  rotationY = 0,
  title,
  prompt,
  subtitle,
  signLine1,
  signLine2,
  priority = 4,
  stoneColor = '#d8cab0',
  baseColor = '#afa088',
  onInteract,
}) => {
  const signTex = useMemo(
    () => getSignageTexture(signLine1, signLine2),
    [signLine1, signLine2],
  );

  // Carved arched stone stele top (tablet silhouette)
  const archGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.56, 0);
    s.lineTo(-0.56, 0.04);
    s.quadraticCurveTo(-0.56, 0.34, 0, 0.38);
    s.quadraticCurveTo(0.56, 0.34, 0.56, 0.04);
    s.lineTo(0.56, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 16,
    });
    g.translate(0, 0, -0.18);
    g.computeVertexNormals();
    return g;
  }, []);

  const bronze = '#b58d46';
  const darkBronze = '#5a4326';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <CuboidCollider args={[0.62, 0.9, 0.38]} position={[0, 0.9, 0]} />

      {/* Tier 1 — Wide Stepped Foundation Plinth */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.16, 0.78]} />
        <meshStandardMaterial color={baseColor} roughness={0.86} />
      </mesh>
      {/* Tier 2 — Molded Upper Plinth */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 0.12, 0.62]} />
        <meshStandardMaterial color={stoneColor} roughness={0.78} />
      </mesh>
      {/* Thin Antique Bronze Collar */}
      <mesh position={[0, 0.295, 0]}>
        <boxGeometry args={[1.14, 0.03, 0.52]} />
        <meshStandardMaterial color={bronze} metalness={0.68} roughness={0.32} />
      </mesh>

      {/* Main Carved Stone Stele Shaft */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 1.18, 0.36]} />
        <meshStandardMaterial color={stoneColor} roughness={0.72} />
      </mesh>

      {/* Flanking Fluted Stone Pilasters */}
      {[-0.5, 0.5].map((px) => (
        <group key={px} position={[px, 0.9, 0.02]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.14, 1.18, 0.42]} />
            <meshStandardMaterial color={baseColor} roughness={0.74} />
          </mesh>
          {/* Brass Pilaster Cap & Base Rings */}
          <mesh position={[0, 0.54, 0]}>
            <boxGeometry args={[0.17, 0.04, 0.45]} />
            <meshStandardMaterial color={bronze} metalness={0.68} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <boxGeometry args={[0.17, 0.04, 0.45]} />
            <meshStandardMaterial color={bronze} metalness={0.68} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Decorative Engraved Stone Dado Lines */}
      <mesh position={[0, 0.52, 0.19]}>
        <boxGeometry args={[0.78, 0.022, 0.02]} />
        <meshStandardMaterial color={bronze} metalness={0.6} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.42, 0.19]}>
        <boxGeometry args={[0.56, 0.016, 0.02]} />
        <meshStandardMaterial color={darkBronze} roughness={0.6} />
      </mesh>

      {/* Cornice Ledge */}
      <mesh position={[0, 1.52, 0]} castShadow>
        <boxGeometry args={[1.26, 0.09, 0.48]} />
        <meshStandardMaterial color={baseColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.575, 0]}>
        <boxGeometry args={[1.18, 0.03, 0.44]} />
        <meshStandardMaterial color={bronze} metalness={0.72} roughness={0.28} />
      </mesh>

      {/* Arched Carved Stone Tablet Crown */}
      <mesh geometry={archGeo} position={[0, 1.58, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={stoneColor} roughness={0.7} />
      </mesh>

      {/* Small Sculpted Open Scripture Crest inside the Arch */}
      <group position={[0, 1.74, 0.215]}>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.16, 0.11, 0.028]} />
          <meshStandardMaterial color="#f2e8d4" roughness={0.65} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.16, 0.11, 0.028]} />
          <meshStandardMaterial color="#f2e8d4" roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.02, 0.012]}>
          <cylinderGeometry args={[0.018, 0.018, 0.13, 8]} />
          <meshStandardMaterial color={bronze} metalness={0.75} roughness={0.28} />
        </mesh>
      </group>

      {/* Bronze Apex Finial */}
      <mesh position={[0, 2.02, 0]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color={bronze} metalness={0.8} roughness={0.24} />
      </mesh>

      {/* Recessed Framed Scripture Plaque (Interactable!) */}
      <Interactable
        position={[0, 1.0, 0.21]}
        target={{ id, type: 'world_plaque', title, prompt, subtitle, priority }}
        onInteract={onInteract}
      >
        {/* Outer Antique Brass Frame */}
        <mesh position={[0, 0, -0.012]}>
          <boxGeometry args={[0.92, 0.5, 0.036]} />
          <meshStandardMaterial color={bronze} metalness={0.72} roughness={0.3} />
        </mesh>
        {/* Crisp Illuminated Engraved Scripture Face */}
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.86, 0.44]} />
          <meshStandardMaterial
            map={signTex}
            emissive="#ffecc4"
            emissiveMap={signTex}
            emissiveIntensity={0.38}
            roughness={0.34}
          />
        </mesh>
        {/* Generous Invisible Hit Volume so E works comfortably on the whole stele */}
        <mesh position={[0, 0.05, 0.06]}>
          <boxGeometry args={[1.25, 1.6, 0.5]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </Interactable>
    </group>
  );
};

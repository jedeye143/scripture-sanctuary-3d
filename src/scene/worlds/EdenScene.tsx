import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CuboidCollider, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { BOOK_BY_OSIS } from '../../data/bibleBooks';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { interactWithWorldBook } from '../../utils/bookInteraction';
import { Interactable } from '../InteractableContext';
import {
  getBookCoverTexture,
  getEdenBarkTexture,
  getEdenFlagstoneTexture,
  getEdenLeafTexture,
  getEdenMeadowTexture,
  getEdenWaterTexture,
  getMarbleCompassTexture,
  getPaperEdgesTexture,
  getSignageTexture,
  getWalnutWoodTexture,
} from '../proceduralTextures';
import { ReturnPortalArch } from './ReturnPortalArch';

// =========================================================================
// SHARED SKY DOME (Warm Golden Dawn Gradient — zero external downloads)
// =========================================================================

const EDEN_SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const EDEN_SKY_FRAGMENT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 horizon = vec3(0.98, 0.87, 0.67);
    vec3 midSky = vec3(0.76, 0.86, 0.88);
    vec3 zenith = vec3(0.41, 0.62, 0.78);

    vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, h));
    col = mix(col, zenith, smoothstep(0.24, 0.88, h));

    // Soft golden sun glow behind the Tree of Life (NW dawn sun)
    vec3 sunDir = normalize(vec3(0.32, 0.34, -0.88));
    float sunDot = max(dot(dir, sunDir), 0.0);
    col += vec3(1.0, 0.90, 0.62) * pow(sunDot, 12.0) * 0.42;
    col += vec3(1.0, 0.97, 0.86) * pow(sunDot, 220.0) * 0.95;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const EdenSkyDome: React.FC = () => (
  <mesh scale={[95, 95, 95]}>
    <sphereGeometry args={[1, 32, 20]} />
    <shaderMaterial
      side={THREE.BackSide}
      depthWrite={false}
      vertexShader={EDEN_SKY_VERTEX}
      fragmentShader={EDEN_SKY_FRAGMENT}
    />
  </mesh>
);

// =========================================================================
// MONUMENTAL ANCIENT TREE OF LIFE (Curved TubeGeometry roots, trunk & limbs)
// =========================================================================

const TreeOfLife: React.FC<{
  barkTex: THREE.CanvasTexture;
  leafTex: THREE.CanvasTexture;
}> = ({ barkTex, leafTex }) => {
  const blossomGroupRef = useRef<THREE.Group>(null);
  const raysRef = useRef<THREE.Group>(null);

  const { rootsGeo, limbsGeo, twigsGeo, canopyClusters, blossoms } = useMemo(() => {
    const roots: THREE.TubeGeometry[] = [];
    const limbs: THREE.TubeGeometry[] = [];
    const twigs: THREE.TubeGeometry[] = [];

    // 7 flared buttress roots gripping the mossy sanctuary mound
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.18;
      const len = 2.45 + (i % 3) * 0.45;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.38, 1.55, Math.sin(a) * 0.38),
        new THREE.Vector3(Math.cos(a) * 0.95, 0.72, Math.sin(a) * 0.95),
        new THREE.Vector3(Math.cos(a + 0.12) * 1.65, 0.25, Math.sin(a + 0.12) * 1.65),
        new THREE.Vector3(Math.cos(a + 0.2) * len, -0.05, Math.sin(a + 0.2) * len),
      ]);
      roots.push(new THREE.TubeGeometry(curve, 12, 0.23 - (i % 2) * 0.03, 7, false));
    }

    // 6 majestic sweeping primary boughs rising and arching outward
    const canopyList: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }> = [];
    const blossomList: Array<[number, number, number]> = [];
    const foliagePalette = [
      '#3a6830',
      '#4a7a37',
      '#588c40',
      '#679b47',
      '#78a851',
      '#467335',
    ];

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.28;
      const reach = 3.55 + (i % 2) * 0.55;
      const midR = reach * 0.52;
      const topY = 5.45 + (i % 3) * 0.42;

      const mainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.28, 2.7, Math.sin(a) * 0.28),
        new THREE.Vector3(Math.cos(a + 0.16) * 0.95, 3.85, Math.sin(a + 0.16) * 0.95),
        new THREE.Vector3(Math.cos(a + 0.08) * midR, 4.75, Math.sin(a + 0.08) * midR),
        new THREE.Vector3(Math.cos(a) * reach, topY, Math.sin(a) * reach),
      ]);
      limbs.push(new THREE.TubeGeometry(mainCurve, 14, 0.24 - (i % 2) * 0.02, 8, false));

      // Two secondary sub-branches for rich natural silhouette
      [-0.45, 0.45].forEach((spread, sIdx) => {
        const sa = a + spread;
        const startPt = mainCurve.getPoint(0.55);
        const endX = startPt.x + Math.cos(sa) * (1.85 + sIdx * 0.28);
        const endZ = startPt.z + Math.sin(sa) * (1.85 + sIdx * 0.28);
        const endY = startPt.y + 1.05 + (sIdx % 2) * 0.45;
        const subCurve = new THREE.CatmullRomCurve3([
          startPt,
          new THREE.Vector3(
            (startPt.x + endX) * 0.5,
            startPt.y + 0.72,
            (startPt.z + endZ) * 0.5,
          ),
          new THREE.Vector3(endX, endY, endZ),
        ]);
        twigs.push(new THREE.TubeGeometry(subCurve, 8, 0.11, 6, false));

        // Foliage clusters anchored directly at branch tips
        canopyList.push({
          pos: [endX, endY + 0.32, endZ],
          scale: [1.55 + (i % 2) * 0.28, 0.92, 1.48 + (sIdx % 2) * 0.22],
          color: foliagePalette[(i * 2 + sIdx) % foliagePalette.length],
        });
        blossomList.push([endX * 0.94, endY - 0.18, endZ * 0.94]);
      });

      // Outer bough crown cluster
      const tip = mainCurve.getPoint(1);
      canopyList.push({
        pos: [tip.x, tip.y + 0.42, tip.z],
        scale: [1.85, 1.05, 1.75],
        color: foliagePalette[(i + 2) % foliagePalette.length],
      });
      blossomList.push([tip.x * 0.88, tip.y - 0.2, tip.z * 0.88]);
    }

    // Lush high sunlit crown dome clusters capping the Tree of Life
    const crownOffsets: Array<[number, number, number, number, number, string]> = [
      [0, 6.75, 0, 2.55, 1.25, '#6da049'],
      [-1.55, 6.35, 1.15, 2.05, 1.12, '#5c9140'],
      [1.65, 6.42, 1.0, 1.95, 1.05, '#78a851'],
      [0.1, 6.5, -1.75, 2.1, 1.08, '#53863b'],
      [-1.3, 6.18, -1.25, 1.85, 0.98, '#4a7a37'],
      [1.35, 6.25, -1.1, 1.9, 1.02, '#629544'],
      [0, 7.45, 0.2, 1.7, 0.95, '#86b559'],
    ];
    for (const [cx, cy, cz, sx, sy, color] of crownOffsets) {
      canopyList.push({ pos: [cx, cy, cz], scale: [sx, sy, sx * 0.95], color });
    }

    return {
      rootsGeo: roots,
      limbsGeo: limbs,
      twigsGeo: twigs,
      canopyClusters: canopyList,
      blossoms: blossomList,
    };
  }, []);

  useEffect(() => {
    return () => {
      rootsGeo.forEach((g) => g.dispose());
      limbsGeo.forEach((g) => g.dispose());
      twigsGeo.forEach((g) => g.dispose());
    };
  }, [rootsGeo, limbsGeo, twigsGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (blossomGroupRef.current) {
      blossomGroupRef.current.position.y = Math.sin(t * 1.15) * 0.035;
    }
    if (raysRef.current) {
      raysRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <group position={[0, 0, -4.6]}>
      <CylinderCollider args={[2.0, 0.95]} position={[0, 2.0, 0]} />

      {/* Warm radiant sanctuary light filtering beneath the canopy */}
      <pointLight
        position={[0, 5.2, 0.6]}
        intensity={2.4}
        distance={18}
        decay={1.6}
        color="#ffe6a8"
      />

      {/* Soft translucent golden dawn sunbeam cones */}
      <group ref={raysRef} position={[0, 3.6, 0]}>
        {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 1.8, 0.6, Math.sin(ang) * 1.8]}
            rotation={[0.2, ang, -0.18]}
          >
            <cylinderGeometry args={[0.18, 1.35, 9.2, 10, 1, true]} />
            <meshBasicMaterial
              color="#fff0bd"
              transparent
              opacity={0.055}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Mossy raised earth mound cradling the ancient roots */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 3.1, 0.34, 24]} />
        <meshStandardMaterial color="#4c6b36" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.32, 0]} receiveShadow>
        <cylinderGeometry args={[1.3, 2.05, 0.24, 20]} />
        <meshStandardMaterial color="#3f5d2d" roughness={0.95} />
      </mesh>

      {/* Sculpted Fluted Main Trunk (tapered organic bark) */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.96, 3.6, 16]} />
        <meshStandardMaterial map={barkTex} color="#7c5b40" roughness={0.92} />
      </mesh>
      {/* Secondary intertwined trunk ribs for ancient olive majesty */}
      {[0, 2.09, 4.18].map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * 0.36, 1.85, Math.sin(a) * 0.36]}
          rotation={[Math.sin(a) * 0.08, a, Math.cos(a) * 0.08]}
          castShadow
        >
          <cylinderGeometry args={[0.28, 0.44, 3.4, 10]} />
          <meshStandardMaterial map={barkTex} color="#6b4d35" roughness={0.94} />
        </mesh>
      ))}

      {/* Spreading Buttress Roots */}
      {rootsGeo.map((g, i) => (
        <mesh key={`root-${i}`} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial map={barkTex} color="#6b4c34" roughness={0.94} />
        </mesh>
      ))}

      {/* Primary Sweeping Boughs */}
      {limbsGeo.map((g, i) => (
        <mesh key={`limb-${i}`} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial map={barkTex} color="#725339" roughness={0.92} />
        </mesh>
      ))}

      {/* Secondary Twigs */}
      {twigsGeo.map((g, i) => (
        <mesh key={`twig-${i}`} geometry={g} castShadow>
          <meshStandardMaterial map={barkTex} color="#684a33" roughness={0.92} />
        </mesh>
      ))}

      {/* Lush Multi-Cluster Botanical Canopy */}
      {canopyClusters.map((c, i) => (
        <mesh
          key={`can-${i}`}
          position={c.pos}
          scale={c.scale}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial
            map={leafTex}
            color={c.color}
            roughness={0.78}
            metalness={0.02}
          />
        </mesh>
      ))}

      {/* Luminous Golden Fruits & Blossoms Hanging Under the Boughs */}
      <group ref={blossomGroupRef}>
        {blossoms.map((bp, i) => (
          <mesh key={`blos-${i}`} position={bp}>
            <sphereGeometry args={[0.13 + (i % 3) * 0.02, 12, 12]} />
            <meshStandardMaterial
              color="#ffe599"
              emissive="#f0b643"
              emissiveIntensity={0.85}
              roughness={0.28}
              metalness={0.2}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// =========================================================================
// SCULPTED SURROUNDING GROVE TREES (Olive, Cypress & Flowering Almond)
// =========================================================================

interface GroveTreeProps {
  position: [number, number, number];
  scale: number;
  variant: 'olive' | 'cypress' | 'blossom';
  barkTex: THREE.CanvasTexture;
  leafTex: THREE.CanvasTexture;
}

const GroveTree: React.FC<GroveTreeProps> = ({
  position,
  scale,
  variant,
  barkTex,
  leafTex,
}) => {
  if (variant === 'cypress') {
    return (
      <group position={position} scale={scale}>
        <CylinderCollider args={[1.6, 0.32]} position={[0, 1.6, 0]} />
        <mesh position={[0, 1.2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.28, 2.4, 8]} />
          <meshStandardMaterial map={barkTex} color="#5e432e" roughness={0.94} />
        </mesh>
        {[
          [0, 3.0, 0, 1.15, 2.3, '#2f582b'],
          [0, 4.6, 0, 0.92, 2.1, '#396832'],
          [0, 6.0, 0, 0.64, 1.75, '#46783b'],
          [0, 7.1, 0, 0.35, 1.1, '#548745'],
        ].map(([x, y, z, r, h, c], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
            <coneGeometry args={[r as number, h as number, 10]} />
            <meshStandardMaterial map={leafTex} color={c as string} roughness={0.82} />
          </mesh>
        ))}
      </group>
    );
  }

  const foliageColors =
    variant === 'blossom'
      ? ['#e8c6cc', '#f2dce0', '#d9b2ba', '#7ca159']
      : ['#466f34', '#55803d', '#3a602b', '#669148'];

  return (
    <group position={position} scale={scale}>
      <CylinderCollider args={[1.5, 0.36]} position={[0, 1.5, 0]} />
      {/* Tapered Trunk & Root Flares */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.38, 2.9, 10]} />
        <meshStandardMaterial map={barkTex} color="#6c4d34" roughness={0.93} />
      </mesh>
      {[0, 2.1, 4.2].map((a, i) => (
        <mesh
          key={`b-${i}`}
          position={[Math.cos(a) * 0.55, 2.75, Math.sin(a) * 0.55]}
          rotation={[Math.sin(a) * 0.62, a, -Math.cos(a) * 0.62]}
          castShadow
        >
          <cylinderGeometry args={[0.08, 0.14, 1.45, 7]} />
          <meshStandardMaterial map={barkTex} color="#664830" roughness={0.92} />
        </mesh>
      ))}
      {/* Layered Natural Canopy */}
      {[
        [0, 3.85, 0, 1.65, 1.05, foliageColors[0]],
        [-1.05, 3.35, 0.65, 1.25, 0.85, foliageColors[1]],
        [1.1, 3.45, -0.55, 1.3, 0.88, foliageColors[2]],
        [0.2, 4.45, 0.35, 1.2, 0.78, foliageColors[3]],
        [-0.35, 3.6, -0.95, 1.15, 0.8, foliageColors[1]],
      ].map(([x, y, z, sx, sy, c], i) => (
        <mesh
          key={`f-${i}`}
          position={[x as number, y as number, z as number]}
          scale={[sx as number, sy as number, sx as number]}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            map={variant === 'blossom' && i < 3 ? undefined : leafTex}
            color={c as string}
            roughness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
};

// =========================================================================
// REUSABLE INTERACTIVE EDEN PEDESTAL BOOK (Full 3D Reach -> Cover -> Reader)
// =========================================================================

interface EdenBookPedestalProps {
  id: string;
  osis: string;
  position: [number, number, number];
  rotationY: number;
  walnutTex: THREE.CanvasTexture;
  paperTex: THREE.CanvasTexture;
  subtitle: string;
}

const EdenBookPedestal: React.FC<EdenBookPedestalProps> = ({
  id,
  osis,
  position,
  rotationY,
  walnutTex,
  paperTex,
  subtitle,
}) => {
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const interactTargetId = useGameStore((s) => s.interactTarget?.id);
  const isPickedUp = reachingId === id;
  const isTargeted = interactTargetId === id;
  const bookGroupRef = useRef<THREE.Group>(null);

  const meta = BOOK_BY_OSIS[osis];
  const coverTex = useMemo(
    () =>
      getBookCoverTexture(
        meta?.name ?? osis,
        osis,
        meta?.color ?? '#6a3822',
        true,
        {
          testament: meta?.testament,
          category: meta?.category,
          chapters: meta?.chapters,
          selectedChapter: 1,
          description: meta?.description,
        },
      ),
    [meta, osis],
  );
  const plaqueTex = useMemo(
    () => getSignageTexture((meta?.name ?? osis).toUpperCase(), subtitle),
    [meta, osis, subtitle],
  );

  useFrame(({ clock }) => {
    if (bookGroupRef.current) {
      const hoverLift = isTargeted ? 0.08 : 0.025;
      bookGroupRef.current.position.y = THREE.MathUtils.lerp(
        bookGroupRef.current.position.y,
        hoverLift + Math.sin(clock.getElapsedTime() * 1.5 + position[0]) * 0.012,
        0.16,
      );
    }
  });

  const bookWorldPos: [number, number, number] = [
    position[0],
    1.25,
    position[2],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <CuboidCollider args={[0.42, 0.55, 0.42]} position={[0, 0.55, 0]} />

      {/* Stepped Marble & Antique Bronze Pedestal */}
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.14, 0.88]} />
        <meshStandardMaterial color="#d8cbb2" roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.17, 0]} castShadow>
        <boxGeometry args={[0.74, 0.08, 0.74]} />
        <meshStandardMaterial color="#a67e3e" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.84, 0.52]} />
        <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.07, 0]} castShadow>
        <boxGeometry args={[0.78, 0.09, 0.7]} />
        <meshStandardMaterial color="#b38b43" metalness={0.68} roughness={0.28} />
      </mesh>

      {/* Front Brass Nameplate */}
      <mesh position={[0, 0.68, 0.268]}>
        <planeGeometry args={[0.46, 0.16]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.38} metalness={0.2} />
      </mesh>

      {/* Interactive Leather-Bound Scripture Book */}
      <Interactable
        position={[0, 1.25, 0]}
        target={{
          id,
          type: 'book',
          title: meta?.name ?? osis,
          prompt: `Press E to Reach ${meta?.name ?? osis}`,
          subtitle: `${meta?.testament === 'NT' ? 'New' : 'Old'} Testament · ${subtitle}`,
          priority: 4,
          osis,
          chapter: 1,
          worldPos: bookWorldPos,
          worldRotationY: rotationY,
          bookColor: meta?.color ?? '#6a3822',
          bookKind: 'pedestal',
        }}
        onInteract={() =>
          interactWithWorldBook({
            id,
            osis,
            bookName: meta?.name ?? osis,
            color: meta?.color ?? '#6a3822',
            chapter: 1,
            worldPos: bookWorldPos,
            rotationY,
            kind: 'pedestal',
          })
        }
      >
        {/* Angled brass reading rest the book lies upon */}
        <mesh position={[0, -0.04, 0.005]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[0.46, 0.025, 0.52]} />
          <meshStandardMaterial color="#8a6529" metalness={0.6} roughness={0.35} />
        </mesh>
        <group ref={bookGroupRef} rotation={[0.22, 0, 0]} visible={!isPickedUp}>
          {/* Leather cover binding body */}
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.085, 0.54]} />
            <meshStandardMaterial
              color={meta?.color ?? '#6a3822'}
              emissive={isTargeted ? '#efc66e' : '#4a2b12'}
              emissiveIntensity={isTargeted ? 0.3 : 0.06}
              roughness={0.48}
            />
          </mesh>
          {/* Dedicated right-side-up embossed cover artwork plane on top (+Y) face */}
          <mesh position={[0, 0.044, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.415, 0.535]} />
            <meshStandardMaterial
              map={coverTex}
              emissive={isTargeted ? '#efc66e' : '#8a6529'}
              emissiveIntensity={isTargeted ? 0.25 : 0.06}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[-0.208, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.535, 10]} />
            <meshStandardMaterial color={meta?.color ?? '#6a3822'} roughness={0.44} />
          </mesh>
          <mesh position={[0.016, 0, 0]}>
            <boxGeometry args={[0.385, 0.064, 0.5]} />
            <meshStandardMaterial map={paperTex} roughness={0.7} />
          </mesh>
          {isTargeted && (
            <mesh>
              <boxGeometry args={[0.46, 0.11, 0.58]} />
              <meshBasicMaterial color="#f0d27a" wireframe transparent opacity={0.62} />
            </mesh>
          )}
          <mesh>
            <boxGeometry args={[0.66, 0.38, 0.72]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </Interactable>
    </group>
  );
};

// =========================================================================
// GARDEN SCRIPTURE PAVILION (Covered Walnut & Limestone Book Alcove)
// =========================================================================

const PAVILION_BOOKS: Array<{ osis: string; label: string; color: string }> = [
  { osis: 'Exod', label: 'Exodus', color: '#6b3b24' },
  { osis: 'Song', label: 'Song of Solomon', color: '#6e2d3b' },
  { osis: 'Isa', label: 'Isaiah', color: '#423659' },
  { osis: 'John', label: 'John', color: '#27445d' },
];

const GardenBookPavilion: React.FC<{
  walnutTex: THREE.CanvasTexture;
  paperTex: THREE.CanvasTexture;
}> = ({ walnutTex, paperTex }) => {
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const signTex = useMemo(
    () => getSignageTexture('GARDEN SCRIPTORIUM', 'SACRED BOOKS OF CREATION'),
    [],
  );

  return (
    <group position={[-7.6, 0, 2.2]} rotation={[0, Math.PI / 2, 0]}>
      <CuboidCollider args={[3.1, 1.4, 0.48]} position={[0, 1.4, -0.45]} />

      {/* Travertine Deck */}
      <mesh position={[0, 0.08, 0.15]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.16, 2.1]} />
        <meshStandardMaterial color="#d8cbb2" roughness={0.5} />
      </mesh>

      {/* Four Fluted Pavilion Columns */}
      {[-2.8, 2.8].map((px) => (
        <React.Fragment key={px}>
          <mesh position={[px, 1.55, 0.72]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 2.8, 12]} />
            <meshStandardMaterial color="#ddd1ba" roughness={0.55} />
          </mesh>
          <mesh position={[px, 1.55, -0.68]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 2.8, 12]} />
            <meshStandardMaterial color="#ddd1ba" roughness={0.55} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Back Walnut Bookcase Wall */}
      <mesh position={[0, 1.45, -0.58]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 2.6, 0.18]} />
        <meshStandardMaterial map={walnutTex} color="#3b2518" roughness={0.58} />
      </mesh>
      {/* Display Shelf Ledge */}
      <mesh position={[0, 1.08, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.1, 0.65]} />
        <meshStandardMaterial map={walnutTex} color="#4d311f" roughness={0.48} />
      </mesh>
      <mesh position={[0, 2.12, -0.35]} castShadow>
        <boxGeometry args={[5.4, 0.09, 0.36]} />
        <meshStandardMaterial map={walnutTex} color="#4d311f" roughness={0.5} />
      </mesh>

      {/* Classical Timber & Brass Roof Canopy */}
      <mesh position={[0, 3.04, 0.02]} castShadow>
        <boxGeometry args={[6.5, 0.22, 2.25]} />
        <meshStandardMaterial color="#362216" roughness={0.55} />
      </mesh>
      <mesh position={[0, 3.24, 0.02]} castShadow>
        <boxGeometry args={[6.0, 0.18, 1.75]} />
        <meshStandardMaterial color="#a67e3e" metalness={0.58} roughness={0.34} />
      </mesh>
      <mesh position={[0, 2.86, 1.15]}>
        <planeGeometry args={[3.4, 0.44]} />
        <meshStandardMaterial map={signTex} roughness={0.4} />
      </mesh>

      {/* 4 Interactive Volumes on the Pavilion Shelf */}
      {PAVILION_BOOKS.map((item, idx) => {
        const localX = -1.95 + idx * 1.3;
        const meta = BOOK_BY_OSIS[item.osis];
        const bookId = `eden-pavilion:${item.osis}`;
        // World coordinates for pavilion rotated +90deg around Y at [-7.6, 0, 2.2]
        const worldPos: [number, number, number] = [-7.78, 1.35, 2.2 - localX];
        const coverTex = getBookCoverTexture(
          meta?.name ?? item.label,
          item.osis,
          meta?.color ?? item.color,
          true,
          {
            testament: meta?.testament,
            category: meta?.category,
            chapters: meta?.chapters,
            selectedChapter: 1,
            description: meta?.description,
          },
        );
        return (
          <Interactable
            key={bookId}
            position={[localX, 1.35, -0.18]}
            target={{
              id: bookId,
              type: 'book',
              title: meta?.name ?? item.label,
              prompt: `Press E to Reach ${meta?.name ?? item.label}`,
              subtitle: `Garden Scriptorium · ${meta?.category ?? 'Scripture'}`,
              priority: 4,
              osis: item.osis,
              chapter: 1,
              worldPos,
              worldRotationY: Math.PI / 2,
              bookColor: meta?.color ?? item.color,
              bookKind: 'shelf',
            }}
            onInteract={() =>
              interactWithWorldBook({
                id: bookId,
                osis: item.osis,
                bookName: meta?.name ?? item.label,
                color: meta?.color ?? item.color,
                chapter: 1,
                worldPos,
                rotationY: Math.PI / 2,
                kind: 'shelf',
              })
            }
          >
            <group visible={reachingId !== bookId}>
              <mesh position={[0, -0.19, 0.04]} rotation={[0.26, 0, 0]}>
                <boxGeometry args={[0.42, 0.025, 0.28]} />
                <meshStandardMaterial color="#9c763e" metalness={0.62} roughness={0.34} />
              </mesh>
              <mesh position={[0, 0, 0.05]} rotation={[-0.22, 0, 0]} castShadow>
                <boxGeometry args={[0.31, 0.4, 0.095]} />
                <meshStandardMaterial map={coverTex} roughness={0.42} />
              </mesh>
              <mesh position={[0.015, 0, 0.04]} rotation={[-0.22, 0, 0]}>
                <boxGeometry args={[0.275, 0.365, 0.072]} />
                <meshStandardMaterial map={paperTex} roughness={0.72} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.52, 0.54, 0.38]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          </Interactable>
        );
      })}
    </group>
  );
};

// =========================================================================
// MAIN GARDEN OF EDEN SCENE
// =========================================================================

const GROVE_TREES: Array<{ pos: [number, number, number]; sc: number; v: 'olive' | 'cypress' | 'blossom' }> = [
  { pos: [-11.5, 0, 9.5], sc: 1.08, v: 'blossom' },
  { pos: [11.5, 0, 9.2], sc: 1.05, v: 'olive' },
  { pos: [-13.8, 0, -1.8], sc: 1.25, v: 'olive' },
  { pos: [12.4, 0, -2.8], sc: 1.18, v: 'blossom' },
  { pos: [-9.2, 0, -12.6], sc: 1.15, v: 'olive' },
  { pos: [9.4, 0, -12.2], sc: 1.22, v: 'olive' },
  { pos: [-5.8, 0, -14.2], sc: 1.25, v: 'cypress' },
  { pos: [5.6, 0, -14.0], sc: 1.2, v: 'cypress' },
  { pos: [-15.2, 0, 14.5], sc: 1.1, v: 'cypress' },
  { pos: [14.6, 0, 13.8], sc: 1.15, v: 'cypress' },
  { pos: [-14.2, 0, -9.5], sc: 1.08, v: 'blossom' },
  { pos: [14.4, 0, -9.2], sc: 1.1, v: 'blossom' },
];

const LANTERN_POSITIONS: Array<[number, number]> = [
  [-2.2, 6.4],
  [2.2, 6.4],
  [-2.2, 2.4],
  [2.2, 2.4],
];

const FLOWER_CLUSTERS = Array.from({ length: 46 }, (_, i) => {
  const angle = (i * 2.39996) % (Math.PI * 2);
  const rad = 6.2 + ((i * 7) % 11) * 1.15;
  return {
    x: Math.cos(angle) * rad,
    z: Math.sin(angle) * rad - 1.5,
    color: ['#fbf3d6', '#f2cf6c', '#e6b8c0', '#b7d4f0'][i % 4],
  };
});

export const EdenScene: React.FC = () => {
  const openPlaque = useGameStore((s) => s.openPlaque);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const waterTexRef = useRef<THREE.CanvasTexture | null>(null);
  const pollenRef = useRef<THREE.Points>(null);

  const meadowTex = useMemo(() => getEdenMeadowTexture(), []);
  const barkTex = useMemo(() => getEdenBarkTexture(), []);
  const leafTex = useMemo(() => getEdenLeafTexture(), []);
  const flagstoneTex = useMemo(() => getEdenFlagstoneTexture(), []);
  const waterTex = useMemo(() => {
    const t = getEdenWaterTexture();
    waterTexRef.current = t;
    return t;
  }, []);
  const compassTex = useMemo(() => getMarbleCompassTexture(), []);
  const walnutTex = useMemo(() => getWalnutWoodTexture(), []);
  const paperTex = useMemo(() => getPaperEdgesTexture(), []);
  const gardenSignTex = useMemo(
    () => getSignageTexture('GARDEN OF EDEN', 'GENESIS 2 · THE TREE OF LIFE'),
    [],
  );
  const knowledgeSignTex = useMemo(
    () => getSignageTexture('GENESIS 2:16–17', 'The Tree of Knowledge'),
    [],
  );
  const riversSignTex = useMemo(
    () => getSignageTexture('GENESIS 2:10–14', 'The Four Rivers of Eden'),
    [],
  );

  // Floating golden dawn pollen motes
  const pollenPositions = useMemo(() => {
    const count = 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = ((i * 19.7) % 34) - 17;
      arr[i * 3 + 1] = 0.8 + ((i * 7.3) % 7.5);
      arr[i * 3 + 2] = ((i * 23.1) % 34) - 17;
    }
    return arr;
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (waterTexRef.current) {
      waterTexRef.current.offset.y -= dt * 0.28;
    }
    if (pollenRef.current) {
      pollenRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.06) * 0.08;
      pollenRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.14;
    }
  });

  return (
    <>
      <color attach="background" args={['#b8d0cb']} />
      <fog attach="fog" args={['#e5dec2', 26, 78]} />

      {/* Warm Procedural Dawn Sky Dome & Subtle Offline IBL */}
      <EdenSkyDome />
      <Environment resolution={128} frames={1} environmentIntensity={0.62}>
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#fff1cb"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#ffe0a6"
          position={[10, 6, -12]}
          scale={[16, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#7aa262"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
      </Environment>

      <hemisphereLight args={['#fff3d4', '#38572d', 1.05]} />
      <directionalLight
        position={[12, 18, -14]}
        intensity={1.85}
        color="#ffe6b2"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-10, 8, 12]} intensity={0.48} color="#c7ddf0" />
      {/* Warm canopy glow around the Tree of Life */}
      <pointLight
        position={[0, 4.2, -4.6]}
        intensity={11}
        distance={20}
        decay={2}
        color="#ffe6b2"
      />

      {/* Distant Rolling Horizon Hills (eliminates flat empty horizon) */}
      <group>
        {[
          [-26, -34, 18, 11, '#587849'],
          [0, -42, 24, 14, '#628252'],
          [28, -32, 20, 12, '#547345'],
          [-38, -8, 17, 10, '#5a794c'],
          [38, -6, 19, 10.5, '#527043'],
          [-32, 26, 20, 9.5, '#4c6a3f'],
          [32, 28, 22, 10, '#4e6d41'],
        ].map(([hx, hz, rx, h, col], i) => (
          <mesh
            key={i}
            position={[hx as number, -1.2, hz as number]}
            scale={[rx as number, h as number, rx as number]}
          >
            <sphereGeometry args={[1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={col as string} roughness={0.96} />
          </mesh>
        ))}
      </group>

      {/* Ground Terrain & Invisible Boundary Perimeter */}
      <CuboidCollider args={[24, 0.25, 24]} position={[0, -0.25, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[-22, 4, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[22, 4, 0]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, -22]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, 22]} />

      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[92, 92]} />
        <meshStandardMaterial map={meadowTex} roughness={0.94} />
      </mesh>

      {/* Travertine Flagstone Promenade with Curb Trim */}
      <mesh position={[0, 0.015, 6.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.2, 21]} />
        <meshStandardMaterial map={flagstoneTex} roughness={0.82} />
      </mesh>
      {[-1.68, 1.68].map((kx) => (
        <mesh key={kx} position={[kx, 0.04, 6.2]} receiveShadow>
          <boxGeometry args={[0.16, 0.08, 21]} />
          <meshStandardMaterial color="#cbbda2" roughness={0.68} />
        </mesh>
      ))}

      {/* Circular Sanctuary Plaza Around the Tree of Life */}
      <mesh position={[0, 0.025, -4.6]} receiveShadow>
        <cylinderGeometry args={[6.4, 6.6, 0.05, 40]} />
        <meshStandardMaterial map={flagstoneTex} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.055, -4.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.95, 6.18, 48]} />
        <meshStandardMaterial color="#c9a252" metalness={0.7} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.056, -4.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.4, 36]} />
        <meshStandardMaterial map={compassTex} transparent opacity={0.42} roughness={0.35} />
      </mesh>

      {/* Classical Triumphal Garden Entry Archway */}
      <group position={[0, 0, 9.6]}>
        {[-2.35, 2.35].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <CylinderCollider args={[1.6, 0.42]} position={[0, 1.6, 0]} />
            {/* Stepped Square Plinth */}
            <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.92, 0.28, 0.92]} />
              <meshStandardMaterial color="#cfc1a5" roughness={0.64} />
            </mesh>
            <mesh position={[0, 0.34, 0]} castShadow>
              <boxGeometry args={[0.74, 0.14, 0.74]} />
              <meshStandardMaterial color="#e0d3ba" roughness={0.58} />
            </mesh>
            {/* Fluted Column Shaft */}
            <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.29, 2.65, 16]} />
              <meshStandardMaterial color="#dfd3bc" roughness={0.55} />
            </mesh>
            {/* Gilded Bronze Necking Collar & Carved Capital */}
            <mesh position={[0, 3.04, 0]}>
              <torusGeometry args={[0.27, 0.035, 8, 20]} />
              <meshStandardMaterial color="#c9a252" metalness={0.78} roughness={0.26} />
            </mesh>
            <mesh position={[0, 3.2, 0]} castShadow>
              <boxGeometry args={[0.78, 0.2, 0.78]} />
              <meshStandardMaterial color="#ddd0b8" roughness={0.52} />
            </mesh>
            {/* Glowing Hanging Brass Lantern Inside Pier */}
            <mesh position={[px < 0 ? 0.48 : -0.48, 2.62, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.24, 8]} />
              <meshStandardMaterial
                color="#fff0c6"
                emissive="#f5be5b"
                emissiveIntensity={1.6}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}

        {/* Curved Molded Arch Span + Cornice + Sign Entablature */}
        <mesh position={[0, 3.45, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[2.12, 0.16, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#dfd3bc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 3.45, 0]} castShadow>
          <torusGeometry args={[2.12, 0.055, 10, 32, Math.PI]} />
          <meshStandardMaterial color="#c9a252" metalness={0.76} roughness={0.28} />
        </mesh>
        <mesh position={[0, 3.64, 0]} castShadow>
          <boxGeometry args={[5.8, 0.72, 0.56]} />
          <meshStandardMaterial color="#d9ccb3" roughness={0.54} />
        </mesh>
        <mesh position={[0, 4.06, 0]} castShadow>
          <boxGeometry args={[6.12, 0.14, 0.72]} />
          <meshStandardMaterial color="#b38a42" metalness={0.62} roughness={0.32} />
        </mesh>
        {/* Front & Back Classical Signboards */}
        <mesh position={[0, 3.64, 0.295]}>
          <planeGeometry args={[4.6, 0.58]} />
          <meshStandardMaterial map={gardenSignTex} roughness={0.38} />
        </mesh>
        <mesh position={[0, 3.64, -0.295]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[4.6, 0.58]} />
          <meshStandardMaterial map={gardenSignTex} roughness={0.38} />
        </mesh>
      </group>

      {/* Warm Brass Pathway Pedestal Lanterns */}
      {LANTERN_POSITIONS.map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 0.24, 8]} />
            <meshStandardMaterial color="#d0c2a7" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.055, 1.0, 8]} />
            <meshStandardMaterial color="#8f6c3a" metalness={0.74} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.28, 0]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial
              color="#fff3ce"
              emissive="#f5bd58"
              emissiveIntensity={1.65}
            />
          </mesh>
        </group>
      ))}

      {/* Crystal Flowing River of Eden (Genesis 2:10) */}
      <mesh position={[5.6, 0.032, -3]} rotation={[-Math.PI / 2, 0, 0.14]} receiveShadow>
        <planeGeometry args={[3.9, 44]} />
        <meshStandardMaterial
          map={waterTex}
          color="#559fa3"
          roughness={0.14}
          metalness={0.28}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Sandy Mossy Riverbank Borders & Boulders */}
      {[-6.5, -2.5, 2.2, 6.4, 10.5].map((rz, i) => (
        <React.Fragment key={rz}>
          <mesh position={[3.6 + (i % 2) * 0.35, 0.12, rz]} scale={[0.65, 0.34, 0.55]} castShadow>
            <dodecahedronGeometry args={[0.8, 1]} />
            <meshStandardMaterial color="#7d7a69" roughness={0.86} />
          </mesh>
          <mesh position={[7.4 - (i % 2) * 0.3, 0.15, rz + 1.2]} scale={[0.8, 0.42, 0.65]} castShadow>
            <dodecahedronGeometry args={[0.75, 1]} />
            <meshStandardMaterial color="#6f735e" roughness={0.88} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Arched Stone Footbridge with Balustrade Posts */}
      <group position={[5.6, 0, -1.6]}>
        <CuboidCollider args={[2.9, 0.25, 1.4]} position={[0, 0.35, 0]} />
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 0.26, 2.7]} />
          <meshStandardMaterial map={flagstoneTex} color="#cbbba0" roughness={0.7} />
        </mesh>
        {[-1.25, 1.25].map((pz) => (
          <React.Fragment key={pz}>
            <mesh position={[0, 0.88, pz]} castShadow>
              <boxGeometry args={[5.2, 0.12, 0.18]} />
              <meshStandardMaterial color="#b38a42" metalness={0.5} roughness={0.38} />
            </mesh>
            {[-2.4, -1.2, 0, 1.2, 2.4].map((px) => (
              <mesh key={px} position={[px, 0.6, pz]} castShadow>
                <boxGeometry args={[0.24, 0.58, 0.24]} />
                <meshStandardMaterial color="#d8cbb2" roughness={0.62} />
              </mesh>
            ))}
          </React.Fragment>
        ))}
      </group>

      {/* MONUMENTAL TREE OF LIFE */}
      <TreeOfLife barkTex={barkTex} leafTex={leafTex} />

      {/* Interactive Genesis 2 Scripture Plaque at Base of Tree */}
      <Interactable
        position={[0, 1.05, -2.15]}
        target={{
          id: 'eden-genesis-marker',
          type: 'world_plaque',
          title: 'The Garden Eastward in Eden',
          prompt: 'Press E to Read Genesis 2',
          subtitle: 'Genesis 2:8–15 · The River & Tree of Life',
          priority: 4,
        }}
        onInteract={() => openBookReader('Gen', 2, 8)}
      >
        <CuboidCollider args={[0.5, 0.55, 0.3]} />
        <mesh castShadow>
          <boxGeometry args={[0.92, 1.2, 0.38]} />
          <meshStandardMaterial color="#d6c8ad" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.24, 0.205]}>
          <planeGeometry args={[0.78, 0.38]} />
          <meshStandardMaterial
            map={getSignageTexture('GENESIS 2:8–9', 'The Tree of Life')}
            roughness={0.38}
          />
        </mesh>
      </Interactable>

      {/* Second Marker — The Tree of Knowledge (Gen 2:16–17) behind the trunk */}
      <group position={[0.95, 0, -7.0]} rotation={[0, -0.35, 0]}>
        <CuboidCollider args={[0.5, 0.55, 0.3]} position={[0, 0.55, 0]} />
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.2, 0.7]} />
          <meshStandardMaterial color="#b8a78c" roughness={0.64} />
        </mesh>
        <Interactable
          position={[0, 0.95, 0.2]}
          target={{
            id: 'eden-knowledge-marker',
            type: 'world_plaque',
            title: 'The Tree of Knowledge — Command & Consequence',
            prompt: 'Press E to Read Genesis 2:16–17',
            subtitle: 'The First Divine Boundary',
            priority: 3,
          }}
          onInteract={() => openBookReader('Gen', 2, 16)}
        >
          <mesh castShadow>
            <boxGeometry args={[0.92, 1.2, 0.38]} />
            <meshStandardMaterial color="#d6c8ad" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.24, 0.205]}>
            <planeGeometry args={[0.78, 0.38]} />
            <meshStandardMaterial map={knowledgeSignTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* Third Marker — The Four Rivers of Eden (Gen 2:10–14) on the east bank */}
      <group position={[8.7, 0, -9.8]} rotation={[0, -0.85, 0]}>
        <CuboidCollider args={[0.5, 0.55, 0.3]} position={[0, 0.55, 0]} />
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.2, 0.7]} />
          <meshStandardMaterial color="#b8a78c" roughness={0.64} />
        </mesh>
        <Interactable
          position={[0, 0.95, 0.2]}
          target={{
            id: 'eden-rivers-marker',
            type: 'world_plaque',
            title: 'The Four Rivers — Pishon, Gihon, Tigris & Euphrates',
            prompt: 'Press E to Read Genesis 2:10–14',
            subtitle: 'The River That Watered Paradise',
            priority: 3,
          }}
          onInteract={() => openBookReader('Gen', 2, 10)}
        >
          <mesh castShadow>
            <boxGeometry args={[0.92, 1.2, 0.38]} />
            <meshStandardMaterial color="#d6c8ad" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.24, 0.205]}>
            <planeGeometry args={[0.78, 0.38]} />
            <meshStandardMaterial map={riversSignTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* 4 PROMINENT SANCTUARY BOOK PEDESTALS AROUND THE TREE OF LIFE */}
      <EdenBookPedestal
        id="eden-pedestal-gen"
        osis="Gen"
        position={[-2.9, 0, -0.4]}
        rotationY={0.55}
        walnutTex={walnutTex}
        paperTex={paperTex}
        subtitle="Creation & Eden"
      />
      <EdenBookPedestal
        id="eden-pedestal-ps"
        osis="Ps"
        position={[2.9, 0, -0.4]}
        rotationY={-0.55}
        walnutTex={walnutTex}
        paperTex={paperTex}
        subtitle="Songs of Creation"
      />
      <EdenBookPedestal
        id="eden-pedestal-prov"
        osis="Prov"
        position={[-4.6, 0, -4.4]}
        rotationY={1.3}
        walnutTex={walnutTex}
        paperTex={paperTex}
        subtitle="Tree of Wisdom"
      />
      <EdenBookPedestal
        id="eden-pedestal-rev"
        osis="Rev"
        position={[4.6, 0, -4.4]}
        rotationY={-1.3}
        walnutTex={walnutTex}
        paperTex={paperTex}
        subtitle="The New Eden"
      />

      {/* COVERED GARDEN BOOK PAVILION (4 MORE INTERACTIVE BOOKS) */}
      <GardenBookPavilion walnutTex={walnutTex} paperTex={paperTex} />

      {/* River & Creation Plaque */}
      <group position={[9.4, 0, -1.6]}>
        <Interactable
          position={[0, 0.9, 0]}
          rotation={[0, -0.7, 0]}
          target={{
            id: 'eden-river-plaque',
            type: 'world_plaque',
            title: 'A River Went Out of Eden',
            prompt: 'Press E to Inspect Scripture Context',
            subtitle: 'Genesis 2:10',
            priority: 3,
          }}
          onInteract={() =>
            openPlaque({
              title: 'The River of Eden',
              reference: 'Genesis 2:10',
              body: 'And a river went out of Eden to water the garden; and from thence it was parted, and became into four heads.',
            })
          }
        >
          <CuboidCollider args={[0.45, 0.8, 0.35]} />
          <mesh castShadow>
            <boxGeometry args={[0.85, 1.4, 0.42]} />
            <meshStandardMaterial color="#b3a388" roughness={0.72} />
          </mesh>
        </Interactable>
      </group>

      {/* Surrounding Sculpted Grove Trees (Olive, Cypress & Flowering Almond) */}
      {GROVE_TREES.map((t, idx) => (
        <GroveTree
          key={idx}
          position={t.pos}
          scale={t.sc}
          variant={t.v}
          barkTex={barkTex}
          leafTex={leafTex}
        />
      ))}

      {/* Scattered Meadow Wildflowers */}
      {FLOWER_CLUSTERS.map((fl, i) => (
        <mesh key={i} position={[fl.x, 0.08, fl.z]}>
          <dodecahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color={fl.color} roughness={0.7} />
        </mesh>
      ))}

      {/* Drifting Golden Dawn Pollen Motes */}
      <points ref={pollenRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[pollenPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#fff1be"
          size={0.075}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </points>

      {/* Return Portal to Grand Library */}
      <ReturnPortalArch id="eden-return-portal" position={[0, 0, 16.5]} />
    </>
  );
};

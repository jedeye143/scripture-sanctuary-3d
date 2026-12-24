import React, { useMemo } from 'react';
import { CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import type { BookWorldTreeStyle } from '../../data/bookWorlds';

interface RealisticTreeProps {
  position: [number, number, number];
  scale?: number;
  style: BookWorldTreeStyle;
  barkTex: THREE.CanvasTexture;
  leafTex: THREE.CanvasTexture;
  rotationY?: number;
}

/**
 * Shared drooping arched palm frond geometry — curves outward and down
 * gracefully with a natural tapered feather profile (never spiky cones!).
 */
function buildPalmFrondGeometry(): THREE.BufferGeometry {
  const segs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const reach = t * 2.45;
    // Arch rises slightly then droops smoothly downward like a real date palm
    const y = Math.sin(t * Math.PI * 0.72) * 0.68 - Math.pow(t, 2.05) * 1.18;
    // Taper width organically from base -> wide mid-frond -> pointed tip
    const halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.34;
    // Gentle V-fold along center rib for 3D depth catching sunlight
    const ribDrop = halfW * 0.28;

    positions.push(-halfW, y - ribDrop, reach);
    uvs.push(0, t);
    positions.push(0, y + 0.03, reach);
    uvs.push(0.5, t);
    positions.push(halfW, y - ribDrop, reach);
    uvs.push(1, t);

    if (i < segs) {
      const k = i * 3;
      // Left leaflet half
      indices.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
      // Right leaflet half
      indices.push(k + 1, k + 2, k + 4, k + 2, k + 5, k + 4);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/**
 * Shared curved palm trunk with slight natural sway.
 */
function buildPalmTrunkGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 1.3, 0.04),
    new THREE.Vector3(0.24, 2.8, 0.02),
    new THREE.Vector3(0.32, 4.35, -0.02),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.17, 10, false);
}

/**
 * Shared twisted olive trunk.
 */
function buildOliveTrunkGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.12, 0.85, 0.06),
    new THREE.Vector3(-0.08, 1.85, -0.04),
    new THREE.Vector3(0.06, 2.7, 0.02),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.23, 10, false);
}

export const RealisticTree: React.FC<RealisticTreeProps> = ({
  position,
  scale = 1,
  style,
  barkTex,
  leafTex,
  rotationY = 0,
}) => {
  const palmFrondGeo = useMemo(
    () => (style === 'palm' ? buildPalmFrondGeometry() : null),
    [style],
  );
  const palmTrunkGeo = useMemo(
    () => (style === 'palm' ? buildPalmTrunkGeometry() : null),
    [style],
  );
  const oliveTrunkGeo = useMemo(
    () =>
      style === 'olive' || style === 'blossom'
        ? buildOliveTrunkGeometry()
        : null,
    [style],
  );

  if (style === 'none') return null;

  // ------------------------------------------------------------------
  // 1. REALISTIC DATE PALM — curved ringed trunk + drooping arched fronds
  // ------------------------------------------------------------------
  if (style === 'palm' && palmFrondGeo && palmTrunkGeo) {
    const crownX = 0.32;
    const crownY = 4.32;
    const crownZ = -0.02;
    const lowerAngles = [0, 1.05, 2.09, 3.14, 4.19, 5.24];
    const upperAngles = [0.52, 1.57, 2.62, 3.67, 4.71, 5.76];

    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
        <CylinderCollider args={[1.6, 0.26]} position={[0, 1.6, 0]} />

        {/* Root Flare Collar */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.34, 0.44, 10]} />
          <meshStandardMaterial map={barkTex} color="#6b4e34" roughness={0.94} />
        </mesh>

        {/* Curved Trunk */}
        <mesh geometry={palmTrunkGeo} castShadow receiveShadow>
          <meshStandardMaterial map={barkTex} color="#826040" roughness={0.92} />
        </mesh>

        {/* Subtle Ringed Bark Scars along Trunk */}
        {[0.7, 1.4, 2.1, 2.8, 3.5, 4.05].map((ry, i) => (
          <mesh
            key={i}
            position={[ry * 0.072, ry, 0.02]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.175, 0.022, 6, 10]} />
            <meshStandardMaterial color="#5e432a" roughness={0.96} />
          </mesh>
        ))}

        {/* Golden-Amber Date Clusters beneath Crown */}
        {[0.4, 2.5, 4.6].map((da, i) => (
          <mesh
            key={`dates-${i}`}
            position={[
              crownX + Math.cos(da) * 0.26,
              crownY - 0.26,
              crownZ + Math.sin(da) * 0.26,
            ]}
            scale={[0.14, 0.24, 0.14]}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color="#b57a2e" roughness={0.78} />
          </mesh>
        ))}

        {/* Lower Drooping Frond Tier */}
        {lowerAngles.map((a, i) => (
          <group
            key={`fl-${i}`}
            position={[crownX, crownY - 0.04, crownZ]}
            rotation={[0.22, a, 0]}
          >
            <mesh geometry={palmFrondGeo} castShadow>
              <meshStandardMaterial
                map={leafTex}
                color={i % 2 === 0 ? '#4d7c38' : '#5e8e42'}
                roughness={0.78}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}

        {/* Upper Sunlit Frond Tier */}
        {upperAngles.map((a, i) => (
          <group
            key={`fu-${i}`}
            position={[crownX, crownY + 0.12, crownZ]}
            rotation={[-0.28, a, 0]}
            scale={[0.88, 0.88, 0.84]}
          >
            <mesh geometry={palmFrondGeo} castShadow>
              <meshStandardMaterial
                map={leafTex}
                color={i % 2 === 0 ? '#689a47' : '#55853b'}
                roughness={0.76}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}

        {/* Soft Crown Heart */}
        <mesh position={[crownX, crownY + 0.08, crownZ]}>
          <sphereGeometry args={[0.24, 10, 8]} />
          <meshStandardMaterial color="#3c622c" roughness={0.85} />
        </mesh>
      </group>
    );
  }

  // ------------------------------------------------------------------
  // 2. MEDITERRANEAN CYPRESS — soft tapered organic flame silhouette
  // ------------------------------------------------------------------
  if (style === 'cypress') {
    const puffs: Array<[number, number, number, number, number, string]> = [
      [0, 2.3, 0, 0.72, 1.05, '#2f542c'],
      [0.08, 3.25, 0.06, 0.68, 1.12, '#3a6534'],
      [-0.07, 4.2, -0.05, 0.58, 1.05, '#30572d'],
      [0.05, 5.1, 0.04, 0.46, 0.96, '#42703a'],
      [-0.04, 5.9, 0.02, 0.34, 0.86, '#366031'],
      [0.02, 6.55, 0, 0.22, 0.72, '#497940'],
    ];

    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
        <CylinderCollider args={[1.6, 0.28]} position={[0, 1.6, 0]} />
        <mesh position={[0, 1.1, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.26, 2.2, 9]} />
          <meshStandardMaterial map={barkTex} color="#5e432e" roughness={0.94} />
        </mesh>
        {puffs.map(([x, y, z, sx, sy, c], i) => (
          <mesh key={i} position={[x, y, z]} scale={[sx, sy, sx]} castShadow>
            <dodecahedronGeometry args={[1, 2]} />
            <meshStandardMaterial map={leafTex} color={c} roughness={0.84} />
          </mesh>
        ))}
      </group>
    );
  }

  // ------------------------------------------------------------------
  // 3. CEDAR OF LEBANON — wide spreading horizontal tiered boughs
  // ------------------------------------------------------------------
  if (style === 'cedar') {
    const tiers: Array<[number, number, number, number, number, string]> = [
      [0, 3.05, 0, 2.15, 0.48, '#2b5234'],
      [-1.05, 3.15, 0.65, 1.25, 0.4, '#36643f'],
      [1.1, 3.1, -0.55, 1.3, 0.42, '#2d5736'],
      [0, 4.15, 0, 1.72, 0.44, '#3a6b43'],
      [0.75, 4.25, 0.6, 1.05, 0.36, '#325f3b'],
      [-0.75, 4.22, -0.55, 1.02, 0.36, '#407549'],
      [0, 5.18, 0, 1.22, 0.4, '#36643f'],
      [0, 6.02, 0, 0.78, 0.38, '#467e4f'],
    ];

    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
        <CylinderCollider args={[1.6, 0.34]} position={[0, 1.6, 0]} />
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.38, 3.2, 10]} />
          <meshStandardMaterial map={barkTex} color="#5e412c" roughness={0.94} />
        </mesh>
        {/* Spreading cedar boughs */}
        {[0, 1.57, 3.14, 4.71].map((a, i) => (
          <mesh
            key={`cb-${i}`}
            position={[Math.cos(a) * 0.75, 2.85, Math.sin(a) * 0.75]}
            rotation={[Math.sin(a) * 1.15, a, -Math.cos(a) * 1.15]}
            castShadow
          >
            <cylinderGeometry args={[0.06, 0.12, 1.75, 7]} />
            <meshStandardMaterial map={barkTex} color="#5a3e29" roughness={0.92} />
          </mesh>
        ))}
        {tiers.map(([x, y, z, sx, sy, c], i) => (
          <mesh key={i} position={[x, y, z]} scale={[sx, sy, sx * 0.92]} castShadow>
            <dodecahedronGeometry args={[1, 2]} />
            <meshStandardMaterial map={leafTex} color={c} roughness={0.82} />
          </mesh>
        ))}
      </group>
    );
  }

  // ------------------------------------------------------------------
  // 4. ANCIENT OLIVE & ALMOND BLOSSOM — twisted trunk + lush clusters
  // ------------------------------------------------------------------
  const isBlossom = style === 'blossom';
  const palette = isBlossom
    ? ['#ecc4cd', '#f7dfe4', '#e3b2be', '#f2d3da', '#88ad64']
    : ['#4d7438', '#618948', '#416531', '#6e9751', '#547d3d'];

  const canopyClusters: Array<[number, number, number, number, number, string]> = [
    [0, 3.72, 0, 1.38, 0.88, palette[0]],
    [-0.95, 3.24, 0.56, 1.05, 0.72, palette[1]],
    [1.02, 3.3, -0.48, 1.12, 0.74, palette[2]],
    [0.24, 4.24, 0.22, 0.96, 0.64, palette[3]],
    [-0.48, 3.4, -0.78, 0.92, 0.68, palette[4]],
    [0.64, 3.22, 0.72, 0.86, 0.62, palette[1]],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <CylinderCollider args={[1.4, 0.34]} position={[0, 1.4, 0]} />

      {/* Root Flare */}
      {[0, 2.09, 4.19].map((ra, i) => (
        <mesh
          key={`root-${i}`}
          position={[Math.cos(ra) * 0.28, 0.14, Math.sin(ra) * 0.28]}
          rotation={[Math.sin(ra) * 0.6, ra, -Math.cos(ra) * 0.6]}
        >
          <cylinderGeometry args={[0.09, 0.15, 0.45, 7]} />
          <meshStandardMaterial map={barkTex} color="#5e432c" roughness={0.95} />
        </mesh>
      ))}

      {/* Twisted Organic Trunk */}
      {oliveTrunkGeo && (
        <mesh geometry={oliveTrunkGeo} castShadow receiveShadow>
          <meshStandardMaterial map={barkTex} color="#6b4d34" roughness={0.93} />
        </mesh>
      )}

      {/* Forked Primary Branches */}
      {[0, 2.05, 4.15].map((a, i) => (
        <mesh
          key={`br-${i}`}
          position={[Math.cos(a) * 0.5, 2.68, Math.sin(a) * 0.5]}
          rotation={[Math.sin(a) * 0.62, a, -Math.cos(a) * 0.62]}
          castShadow
        >
          <cylinderGeometry args={[0.07, 0.13, 1.4, 8]} />
          <meshStandardMaterial map={barkTex} color="#63462f" roughness={0.92} />
        </mesh>
      ))}

      {/* Multi-Layered Organic Foliage Clusters */}
      {canopyClusters.map(([x, y, z, sx, sy, c], i) => (
        <mesh
          key={i}
          position={[x, y, z]}
          scale={[sx, sy, sx * 0.94]}
          castShadow
        >
          <dodecahedronGeometry args={[1, 2]} />
          <meshStandardMaterial
            map={isBlossom && i < 4 ? undefined : leafTex}
            color={c}
            roughness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
};

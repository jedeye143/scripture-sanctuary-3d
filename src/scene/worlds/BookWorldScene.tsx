import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CuboidCollider, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { BIBLE_BOOKS, BOOK_BY_OSIS } from '../../data/bibleBooks';
import { TRANSLATION_EDITIONS } from '../../data/shelfVolumes';
import type {
  BookWorldConfig,
  BookWorldDiscovery,
  BookWorldTreeStyle,
} from '../../data/bookWorlds';
import { audioService } from '../../services/audioService';
import { parseScriptureReference } from '../../services/bibleApi';
import { useBibleStore } from '../../stores/useBibleStore';
import { useBookWorldStore } from '../../stores/useBookWorldStore';
import { useGameStore } from '../../stores/useGameStore';
import { interactWithWorldBook } from '../../utils/bookInteraction';
import { Interactable } from '../InteractableContext';
import { BookLandmark } from './landmarks/BookLandmarkRouter';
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
  getSoftParticleTexture,
  getWalnutWoodTexture,
} from '../proceduralTextures';

function hashOsis(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// =========================================================================
// PER-BOOK WORLD LAYOUT ENGINE
// Every one of the 66 book worlds gets a unique, deterministic arrangement of
// discoveries, benches, urns, trees, lanterns, companion books, the versions
// desk, landmark pose, sun position and terrain tint — seeded by book OSIS.
// =========================================================================

const PLAZA_CENTER = { x: 0, z: -2.5 };

interface BenchSpec {
  pos: [number, number, number];
  rot: number;
}

interface ColonnadeSide {
  zs: number[];
  beamZ: number;
  beamLen: number;
}

interface CompanionBookSpec {
  osis: string;
  pos: [number, number, number];
  rotY: number;
}

type PlazaStyle =
  | 'circular'
  | 'octagonal'
  | 'stepped_square'
  | 'cross_court'
  | 'hexagonal';

type ColonnadeStyle = 'full' | 'open_pillars' | 'arches' | 'none';

interface WorldLayout {
  discoveries: BookWorldDiscovery[];
  benches: BenchSpec[];
  urns: Array<[number, number]>;
  trees: Array<{ pos: [number, number, number]; sc: number }>;
  lanterns: Array<[number, number]>;
  companions: CompanionBookSpec[];
  desk: { pos: [number, number, number]; rotY: number };
  colonnade: { left: ColonnadeSide; right: ColonnadeSide };
  plazaStyle: PlazaStyle;
  colonnadeStyle: ColonnadeStyle;
  landmarkSpin: number;
  landmarkScale: number;
  sunDir: [number, number, number];
  hillMods: number[];
  groundColor: string;
  hillColor: string;
  waterOffset: [number, number];
  particles: Float32Array;
}

function rotateAround(
  x: number,
  z: number,
  ang: number,
  cx: number,
  cz: number,
): [number, number] {
  const dx = x - cx;
  const dz = z - cz;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [cx + dx * c - dz * s, cz + dx * s + dz * c];
}

function buildWorldLayout(config: BookWorldConfig): WorldLayout {
  const rng = seededRand(hashOsis(`${config.osis}|layout`));
  const rand = (a: number, b: number) => a + rng() * (b - a);

  // --- Discovery monuments: rotate the trio around the plaza + jitter ---
  const discSpin = rand(-0.85, 0.85);
  const discoveries = config.discoveries.map((d) => {
    let [x, z] = rotateAround(
      d.position[0],
      d.position[2],
      discSpin,
      PLAZA_CENTER.x,
      PLAZA_CENTER.z,
    );
    x += rand(-0.55, 0.55);
    z += rand(-0.55, 0.55);
    const dx = x - PLAZA_CENTER.x;
    const dz = z - PLAZA_CENTER.z;
    const r = Math.hypot(dx, dz);
    const rr = Math.min(6.9, Math.max(3.4, r));
    if (r > 0.001) {
      x = PLAZA_CENTER.x + (dx / r) * rr;
      z = PLAZA_CENTER.z + (dz / r) * rr;
    }
    // Keep clear of the central walkway corridor
    if (Math.abs(x) < 2.4 && z > -5.4) z = -5.4 - Math.abs(x) * 0.35;
    // Keep clear of the Key Verse spire at (0, -5)
    if (Math.hypot(x, z + 5) < 1.8) {
      x = Math.sign(x || 1) * Math.max(Math.abs(x), 2.1);
      z = Math.min(z, -6.6);
    }
    // Pull inward if hugging a side lectern at (±6.2, -1.8)
    for (const [lx, lz] of [
      [-6.2, -1.8],
      [6.2, -1.8],
    ] as const) {
      if (Math.hypot(x - lx, z - lz) < 1.7) {
        x = PLAZA_CENTER.x + (x - PLAZA_CENTER.x) * 0.82;
        z = PLAZA_CENTER.z + (z - PLAZA_CENTER.z) * 0.82;
      }
    }
    return { ...d, position: [x, 0, z] as [number, number, number] };
  });

  // --- Sanctuary benches: seeded ring around the plaza ---
  const benches: BenchSpec[] = [];
  const bSpin = rng() * Math.PI * 2;
  const benchFallbacks: Array<[number, number]> = [
    [-4.9, 2.2],
    [4.9, 2.2],
    [-5.2, -7.2],
    [5.2, -7.2],
  ];
  for (let i = 0; i < 4; i++) {
    let placed = false;
    for (let t = 0; t < 10 && !placed; t++) {
      const ang = bSpin + i * (Math.PI / 2) + rand(-0.35, 0.35);
      const rad = rand(5.3, 6.3);
      const x = PLAZA_CENTER.x + Math.cos(ang) * rad;
      const z = PLAZA_CENTER.z + Math.sin(ang) * rad;
      if (Math.abs(x) < 2.5 && z > -5.2) continue;
      if (z > 8.6 || z < -10.6) continue;
      if (
        discoveries.some(
          (d) => Math.hypot(d.position[0] - x, d.position[2] - z) < 1.7,
        )
      )
        continue;
      if (
        [[-6.2, -1.8], [6.2, -1.8]].some(
          ([lx, lz]) => Math.hypot(lx - x, lz - z) < 1.8,
        )
      )
        continue;
      benches.push({
        pos: [x, 0, z],
        rot: Math.atan2(PLAZA_CENTER.x - x, PLAZA_CENTER.z - z),
      });
      placed = true;
    }
    if (!placed) {
      const [fx, fz] = rotateAround(
        benchFallbacks[i][0],
        benchFallbacks[i][1],
        bSpin,
        PLAZA_CENTER.x,
        PLAZA_CENTER.z,
      );
      benches.push({
        pos: [fx, 0, fz],
        rot: Math.atan2(PLAZA_CENTER.x - fx, PLAZA_CENTER.z - fz),
      });
    }
  }

  // --- Decorative urns: rotated & jittered around the plaza ---
  const urnSpin = rand(-0.9, 0.9);
  const baseUrns: Array<[number, number]> = [
    [-3.4, 3.8],
    [3.4, 3.8],
    [-3.6, -8.4],
    [3.6, -8.4],
  ];
  const urns = baseUrns.map(([ux, uz]) => {
    const [rx, rz] = rotateAround(ux, uz, urnSpin, PLAZA_CENTER.x, PLAZA_CENTER.z);
    let fx = rx + rand(-0.6, 0.6);
    let fz = rz + rand(-0.6, 0.6);
    if (Math.abs(fx) < 2.2 && fz > -5.0) {
      fx = Math.sign(fx || 1) * 2.6;
    }
    for (const [lx, lz] of [
      [-6.2, -1.8],
      [6.2, -1.8],
    ] as const) {
      const ddx = fx - lx;
      const ddz = fz - lz;
      const dl = Math.hypot(ddx, ddz);
      if (dl > 0.001 && dl < 1.5) {
        fx = lx + (ddx / dl) * 1.6;
        fz = lz + (ddz / dl) * 1.6;
      }
    }
    return [fx, fz] as [number, number];
  });

  // --- Grove trees: rotated ring with per-tree scale jitter ---
  const tSpin = rand(-Math.PI, Math.PI);
  const trees = BOOK_WORLD_TREE_POSITIONS.map(([tx, tz, sc]) => {
    const a = Math.atan2(tz, tx) + tSpin + rand(-0.05, 0.05);
    const r = Math.max(6, Math.hypot(tx, tz) + rand(-1.5, 1.5));
    return {
      pos: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number],
      sc: sc * rand(0.85, 1.15),
    };
  });

  // --- Path lanterns: small jitter ---
  const lanterns = PATH_LANTERNS.map(
    ([lx, lz]) => [lx + rand(-0.35, 0.35), lz + rand(-0.35, 0.35)] as [
      number,
      number,
    ],
  );

  // --- Companion books: canonical neighbours + same-category picks ---
  const bookIdx = BIBLE_BOOKS.findIndex((b) => b.osis === config.osis);
  const bookMeta = BOOK_BY_OSIS[config.osis];
  const picks: string[] = [];
  if (bookIdx >= 0) {
    for (const off of [-1, 1, -2, 2]) {
      const b = BIBLE_BOOKS[bookIdx + off];
      if (b && b.osis !== config.osis && !picks.includes(b.osis)) {
        picks.push(b.osis);
      }
      if (picks.length >= 3) break;
    }
    const sameCat = BIBLE_BOOKS.filter(
      (b) =>
        b.osis !== config.osis &&
        b.testament === config.testament &&
        b.category === bookMeta?.category,
    );
    let guard = 0;
    while (picks.length < 3 && sameCat.length > 0 && guard++ < 24) {
      const b = sameCat[Math.floor(rng() * sameCat.length)];
      if (b && !picks.includes(b.osis)) picks.push(b.osis);
    }
  }

  const reserved: Array<[number, number]> = [
    ...discoveries.map((d) => [d.position[0], d.position[2]] as [number, number]),
    ...benches.map((b) => [b.pos[0], b.pos[2]] as [number, number]),
    ...urns,
    [-6.2, -1.8],
    [6.2, -1.8],
    [0, -5.0],
    [0, 0.6],
  ];
  const companions: CompanionBookSpec[] = [];
  for (const osis of picks.slice(0, 3)) {
    let placed = false;
    for (let t = 0; t < 50 && !placed; t++) {
      const ang = rng() * Math.PI * 2;
      const rad = rand(4.3, 6.2);
      const x = PLAZA_CENTER.x + Math.cos(ang) * rad;
      const z = PLAZA_CENTER.z + Math.sin(ang) * rad;
      if (Math.abs(x) < 2.4 && z > -5.4) continue;
      if (z > 8.4 || z < -10.6) continue;
      if (reserved.some(([rx, rz]) => Math.hypot(rx - x, rz - z) < 1.55))
        continue;
      companions.push({
        osis,
        pos: [x, 0, z],
        rotY: Math.atan2(-x, 0.6 - z),
      });
      placed = true;
    }
  }

  // --- Scripture Versions Desk: pick a clear spot per world ---
  const waterRects: Array<[number, number, number, number]> = config.hasWater
    ? config.biome === 'sea_coast'
      ? [[-28, -30, 28, -2]]
      : [[6.3, -27, 10.7, 19]]
    : [];
  const deskCandidates: Array<[number, number]> = [
    [-8.6, -0.5],
    [-9.8, 11.8],
    [-7.4, -9.4],
    [8.9, 11.8],
  ];
  let deskPos: [number, number] = deskCandidates[0];
  for (const c of deskCandidates) {
    const inWater = waterRects.some(
      ([x1, z1, x2, z2]) => c[0] > x1 && c[0] < x2 && c[1] > z1 && c[1] < z2,
    );
    if (inWater) continue;
    if (
      discoveries.some(
        (d) => Math.hypot(d.position[0] - c[0], d.position[2] - c[1]) < 2.4,
      )
    )
      continue;
    if (
      companions.some(
        (cp) => Math.hypot(cp.pos[0] - c[0], cp.pos[2] - c[1]) < 2.6,
      )
    )
      continue;
    if (
      trees.some(
        (t) => Math.hypot(t.pos[0] - c[0], t.pos[2] - c[1]) < 2.6,
      )
    )
      continue;
    deskPos = c;
    break;
  }
  const desk = {
    pos: [deskPos[0], 0, deskPos[1]] as [number, number, number],
    rotY: Math.atan2(-deskPos[0], 0.6 - deskPos[1]),
  };

  // --- Colonnades: per-side jittered column spacing & beams ---
  const makeSide = (): ColonnadeSide => {
    const base = [1.8, 6.2, 10.5]
      .map((v) => v + rand(-0.7, 0.7))
      .sort((a, b) => a - b);
    const zmin = base[0] - 0.9;
    const zmax = base[base.length - 1] + 0.9;
    return { zs: base, beamZ: (zmin + zmax) / 2, beamLen: zmax - zmin };
  };
  const colonnade = { left: makeSide(), right: makeSide() };

  const plazaOptions: PlazaStyle[] = [
    'circular',
    'octagonal',
    'stepped_square',
    'cross_court',
    'hexagonal',
  ];
  const plazaStyle = plazaOptions[Math.floor(rng() * plazaOptions.length)];

  const colonnadeOptions: ColonnadeStyle[] = [
    'full',
    'open_pillars',
    'arches',
    'none',
  ];
  const colonnadeStyle =
    config.biome === 'wilderness_canyon' || config.biome === 'desert_exodus'
      ? rng() < 0.5
        ? 'none'
        : 'open_pillars'
      : colonnadeOptions[Math.floor(rng() * colonnadeOptions.length)];

  // --- Landmark pose, sun, terrain tint, particles ---
  const landmarkSpin = rand(-0.14, 0.14);
  const landmarkScale = rand(0.9, 1.12);
  const az = rng() * Math.PI * 2;
  const sunDir: [number, number, number] = [
    Math.cos(az) * 0.75,
    0.42,
    Math.sin(az) * 0.75,
  ];
  const hillMods = Array.from({ length: 7 }, () => rand(0.8, 1.3));

  const tint = (hex: string, dl: number, ds: number) => {
    const c = new THREE.Color(hex);
    c.offsetHSL(0, ds, dl);
    return `#${c.getHexString()}`;
  };
  const groundColor = tint(config.palette.groundColor, rand(-0.05, 0.05), rand(-0.04, 0.04));
  const hillColor = tint(config.palette.hillColor, rand(-0.04, 0.04), 0);

  const waterOffset: [number, number] = [
    Math.min(10.2, Math.max(6.8, 8.5 + rand(-2, 2))) - 8.5,
    Math.min(0.5, Math.max(-6.5, -4 + rand(-2.5, 2.5))) + 4,
  ];

  const particles = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) {
    particles[i * 3] = rand(-17, 17);
    particles[i * 3 + 1] = rand(1, 9);
    particles[i * 3 + 2] = rand(-17, 17);
  }

  return {
    discoveries,
    benches,
    urns,
    trees,
    lanterns,
    companions,
    desk,
    colonnade,
    plazaStyle,
    colonnadeStyle,
    landmarkSpin,
    landmarkScale,
    sunDir,
    hillMods,
    groundColor,
    hillColor,
    waterOffset,
    particles,
  };
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uHorizon;
  uniform vec3 uMid;
  uniform vec3 uZenith;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
    col = mix(col, uZenith, smoothstep(0.24, 0.88, h));
    vec3 sunDir = normalize(uSunDir);
    float sd = max(dot(dir, sunDir), 0.0);
    col += uSunColor * pow(sd, 12.0) * 0.42;
    col += uSunColor * pow(sd, 180.0) * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const BookSkyDome: React.FC<{
  config: BookWorldConfig;
  sunDir: [number, number, number];
}> = ({ config, sunDir }) => {
  const uniforms = useMemo(
    () => ({
      uHorizon: { value: new THREE.Color(config.palette.horizon) },
      uMid: { value: new THREE.Color(config.palette.mid) },
      uZenith: { value: new THREE.Color(config.palette.zenith) },
      uSunColor: { value: new THREE.Color(config.palette.sunColor) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
    }),
    [config.palette, sunDir],
  );

  return (
    <mesh scale={[96, 96, 96]}>
      <sphereGeometry args={[1, 32, 20]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={SKY_VERT}
        fragmentShader={SKY_FRAG}
      />
    </mesh>
  );
};

// =========================================================================
// SCULPTED TREES (Olive, Cypress, Cedar, Palm, Blossom)
// =========================================================================

const WorldTree: React.FC<{
  position: [number, number, number];
  scale: number;
  style: BookWorldTreeStyle;
  barkTex: THREE.CanvasTexture;
  leafTex: THREE.CanvasTexture;
}> = ({ position, scale, style, barkTex, leafTex }) => {
  if (style === 'none') return null;

  if (style === 'palm') {
    return (
      <group position={position} scale={scale}>
        <CylinderCollider args={[1.6, 0.25]} position={[0, 1.6, 0]} />
        <mesh position={[0, 2.25, 0]} rotation={[0.06, 0, 0.07]} castShadow>
          <cylinderGeometry args={[0.13, 0.26, 4.5, 9]} />
          <meshStandardMaterial map={barkTex} color="#7e5b3a" roughness={0.92} />
        </mesh>
        {[0, 0.89, 1.79, 2.69, 3.59, 4.49, 5.39].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 1.0, 4.35, Math.sin(a) * 1.0]}
            rotation={[Math.sin(a) * 0.58, -a, Math.cos(a) * 0.58]}
            castShadow
          >
            <coneGeometry args={[0.42, 2.35, 5]} />
            <meshStandardMaterial map={leafTex} color="#4d7c36" roughness={0.8} />
          </mesh>
        ))}
      </group>
    );
  }

  if (style === 'cypress' || style === 'cedar') {
    const colorA = style === 'cedar' ? '#2c5433' : '#31592c';
    const colorB = style === 'cedar' ? '#3d6e45' : '#46783b';
    return (
      <group position={position} scale={scale}>
        <CylinderCollider args={[1.6, 0.3]} position={[0, 1.6, 0]} />
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.29, 2.5, 9]} />
          <meshStandardMaterial map={barkTex} color="#5e432e" roughness={0.94} />
        </mesh>
        {[
          [0, 3.0, 0, style === 'cedar' ? 1.78 : 1.08, 2.25, colorA],
          [0, 4.55, 0, style === 'cedar' ? 1.4 : 0.88, 2.0, colorB],
          [0, 5.95, 0, style === 'cedar' ? 0.96 : 0.6, 1.6, colorA],
          [0, 7.0, 0, style === 'cedar' ? 0.52 : 0.32, 1.0, colorB],
        ].map(([x, y, z, r, h, c], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
            <coneGeometry args={[r as number, h as number, 10]} />
            <meshStandardMaterial map={leafTex} color={c as string} roughness={0.82} />
          </mesh>
        ))}
      </group>
    );
  }

  const isBlossom = style === 'blossom';
  const colors = isBlossom
    ? ['#ecc8cf', '#f5dfe3', '#d9b0ba', '#89ad63']
    : ['#4a7436', '#5d8843', '#3c612d', '#6d994e'];

  return (
    <group position={position} scale={scale}>
      <CylinderCollider args={[1.4, 0.32]} position={[0, 1.4, 0]} />
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.36, 2.9, 10]} />
        <meshStandardMaterial map={barkTex} color="#6b4d34" roughness={0.93} />
      </mesh>
      {[0, 2.1, 4.2].map((a, i) => (
        <mesh
          key={`b-${i}`}
          position={[Math.cos(a) * 0.5, 2.65, Math.sin(a) * 0.5]}
          rotation={[Math.sin(a) * 0.58, a, -Math.cos(a) * 0.58]}
          castShadow
        >
          <cylinderGeometry args={[0.07, 0.13, 1.35, 7]} />
          <meshStandardMaterial map={barkTex} color="#664830" roughness={0.92} />
        </mesh>
      ))}
      {[
        [0, 3.7, 0, 1.62, 1.04, colors[0]],
        [-1.0, 3.22, 0.6, 1.2, 0.82, colors[1]],
        [1.05, 3.3, -0.52, 1.24, 0.84, colors[2]],
        [0.15, 4.3, 0.25, 1.12, 0.72, colors[3]],
      ].map(([x, y, z, sx, sy, c], i) => (
        <mesh
          key={i}
          position={[x as number, y as number, z as number]}
          scale={[sx as number, sy as number, sx as number]}
          castShadow
        >
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            map={isBlossom && i < 3 ? undefined : leafTex}
            color={c as string}
            roughness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
};

// =========================================================================
// DISCOVERY MONUMENT (Press E -> Complete Discovery & Open Cited Scripture)
// =========================================================================

const DiscoveryMonument: React.FC<{
  config: BookWorldConfig;
  discovery: BookWorldDiscovery;
  index: number;
  walnutTex: THREE.CanvasTexture;
}> = ({ config, discovery, index, walnutTex }) => {
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const completed = useBookWorldStore((s) =>
    (s.completedDiscoveries[config.osis] ?? []).includes(discovery.id),
  );
  const markDiscoveryComplete = useBookWorldStore(
    (s) => s.markDiscoveryComplete,
  );
  const pushNotification = useGameStore((s) => s.pushNotification);
  const beaconRef = useRef<THREE.Mesh>(null);

  const plaqueTex = useMemo(
    () =>
      getSignageTexture(discovery.reference.toUpperCase(), discovery.title),
    [discovery.reference, discovery.title],
  );

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      const t = clock.getElapsedTime();
      beaconRef.current.rotation.y = t * 0.9 + index;
      beaconRef.current.position.y = 1.66 + Math.sin(t * 2.1 + index) * 0.08;
    }
  });

  const handleDiscover = () => {
    const isNew = markDiscoveryComplete(config.osis, discovery.id);
    if (isNew) {
      audioService.playQuestComplete();
      pushNotification({
        kind: 'verse',
        title: `Discovered: ${discovery.title}`,
        subtitle: `${discovery.reference} · ${config.name} World`,
      });
    }
    openBookReader(config.osis, discovery.chapter, discovery.verse);
  };

  return (
    <group position={discovery.position}>
      <CuboidCollider args={[0.45, 0.7, 0.45]} position={[0, 0.7, 0]} />
      {/* Subtle Glowing Floor Ring Beacon */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 0.98, 28]} />
        <meshStandardMaterial
          color={completed ? '#8ad492' : config.palette.accentColor}
          emissive={completed ? '#4d9654' : config.palette.accentColor}
          emissiveIntensity={0.6}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.08, 0.2, 1.08]} />
        <meshStandardMaterial color="#d8cbb2" roughness={0.56} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.58, 1.05, 0.58]} />
        <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.82, 0.3]}>
        <planeGeometry args={[0.5, 0.22]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.38} />
      </mesh>
      <Interactable
        position={[0, 1.38, 0]}
        target={{
          id: discovery.id,
          type: 'world_plaque',
          title: discovery.title,
          prompt: completed
            ? `Press E to Re-read ${discovery.reference}`
            : `Press E to Discover ${discovery.title}`,
          subtitle: `${discovery.reference} · ${discovery.summary}`,
          priority: 4,
        }}
        onInteract={handleDiscover}
      >
        <group>
          <mesh ref={beaconRef} position={[0, 1.66, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial
              color={completed ? '#a3e0a7' : config.palette.accentColor}
              emissive={completed ? '#5fa365' : config.palette.accentColor}
              emissiveIntensity={completed ? 0.95 : 1.25}
              roughness={0.22}
              metalness={0.42}
            />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <boxGeometry args={[0.84, 0.9, 0.84]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </Interactable>
    </group>
  );
};

// =========================================================================
// INTERACTIVE SCRIPTURE LECTERN (Book overview / Key-verse study desk)
// =========================================================================

const ScriptureLectern: React.FC<{
  config: BookWorldConfig;
  side: -1 | 1;
  walnutTex: THREE.Texture;
}> = ({ config, side, walnutTex }) => {
  const bookMeta = BOOK_BY_OSIS[config.osis];
  const openPlaque = useGameStore((s) => s.openPlaque);
  const isAbout = side < 0;
  const lx = isAbout ? -6.2 : 6.2;

  const plaque = useMemo(() => {
    const name = bookMeta?.name ?? config.name;
    const ref = bookMeta?.keyVerseRef ?? '';
    const testament =
      bookMeta?.testament === 'NT' ? 'New Testament' : 'Old Testament';
    const stats = bookMeta
      ? `${bookMeta.chapters} chapters · ${bookMeta.verses} verses · ${bookMeta.category}`
      : config.subtitle;
    return {
      title: isAbout ? `About ${name}` : `Key Verse · ${ref}`,
      reference: ref || config.subtitle,
      body: isAbout
        ? `${bookMeta?.description ?? config.description}\n\n${stats} — ${testament}\nWorld: ${config.worldTitle}`
        : `The key verse of ${name} is ${ref}.\n\n${bookMeta?.description ?? config.description}\n\n${stats} — ${testament}`,
    };
  }, [bookMeta, config, isAbout]);

  return (
    <group position={[lx, 0, -1.8]}>
      <CuboidCollider args={[0.5, 0.6, 0.4]} position={[0, 0.6, 0]} />
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.04, 10]} />
        <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.06, 0]} rotation={[0.32, isAbout ? 0.45 : -0.45, 0]}>
        <boxGeometry args={[0.56, 0.08, 0.42]} />
        <meshStandardMaterial
          color={config.palette.accentColor}
          metalness={0.68}
          roughness={0.3}
        />
      </mesh>
      {/* Open reading volume on the lectern */}
      <mesh position={[0, 1.14, 0]} rotation={[0.32, isAbout ? 0.45 : -0.45, 0]}>
        <boxGeometry args={[0.4, 0.035, 0.3]} />
        <meshStandardMaterial color="#f0e4c8" roughness={0.72} />
      </mesh>
      <Interactable
        position={[0, 1.2, 0]}
        target={{
          id: `lectern:${config.osis}:${side}`,
          type: 'world_plaque',
          title: plaque.title,
          prompt: isAbout
            ? `Press E to Learn About ${bookMeta?.name ?? config.name}`
            : `Press E to Study ${bookMeta?.keyVerseRef ?? 'the Key Verse'}`,
          subtitle: plaque.reference,
          priority: 3,
          plaqueTitle: plaque.title,
          plaqueRef: plaque.reference,
          plaqueBody: plaque.body,
        }}
        onInteract={() => openPlaque(plaque)}
      >
        <mesh>
          <boxGeometry args={[0.8, 0.7, 0.7]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </Interactable>
    </group>
  );
};

// =========================================================================
// KEY VERSE MONUMENT (Golden beacon opening the book at its key verse)
// =========================================================================

const KeyVerseMonument: React.FC<{ config: BookWorldConfig }> = ({ config }) => {
  const bookMeta = BOOK_BY_OSIS[config.osis];
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const walnutTex = useMemo(() => getWalnutWoodTexture(), []);
  const beaconRef = useRef<THREE.Mesh>(null);

  const keyRef = bookMeta?.keyVerseRef ?? '';
  const parsed = useMemo(
    () => parseScriptureReference(keyRef),
    [keyRef],
  );
  const plaqueTex = useMemo(
    () => getSignageTexture('KEY VERSE', keyRef.toUpperCase()),
    [keyRef],
  );

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      const t = clock.getElapsedTime();
      beaconRef.current.rotation.y = t * 1.1;
      beaconRef.current.position.y = 2.35 + Math.sin(t * 2.0) * 0.07;
    }
  });

  const plaqueBody = `${bookMeta?.description ?? config.description}\n\nKey verse: ${keyRef}\n${bookMeta ? `${bookMeta.chapters} chapters · ${bookMeta.verses} verses` : config.subtitle}`;

  return (
    <group position={[0, 0, -5.0]}>
      <CuboidCollider args={[0.5, 0.75, 0.5]} position={[0, 0.75, 0]} />
      {/* Stepped travertine & bronze base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 0.16, 1.15]} />
        <meshStandardMaterial color="#d8cbb2" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.72, 0.68, 0.72]} />
        <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[0.9, 0.1, 0.9]} />
        <meshStandardMaterial
          color={config.palette.accentColor}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      {/* Brass key-verse plaque on the front face */}
      <mesh position={[0, 0.55, 0.37]}>
        <planeGeometry args={[0.56, 0.2]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.38} />
      </mesh>
      {/* Slender obelisk spire */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.16, 1.3, 8]} />
        <meshStandardMaterial
          color="#e8d9b8"
          emissive={config.palette.accentColor}
          emissiveIntensity={0.18}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 2.28, 0]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color={config.palette.accentColor}
          metalness={0.7}
          roughness={0.25}
        />
      </mesh>
      <Interactable
        target={{
          id: `keyverse:${config.osis}`,
          type: 'world_plaque',
          title: `${bookMeta?.name ?? config.name} — Key Verse`,
          prompt: `Press E to Read ${keyRef}`,
          subtitle: bookMeta?.description ?? config.subtitle,
          priority: 4,
          plaqueTitle: `${bookMeta?.name ?? config.name} — Key Verse`,
          plaqueRef: keyRef,
          plaqueBody,
        }}
        onInteract={() => {
          if (parsed) {
            openBookReader(
              parsed.osis || config.osis,
              parsed.chapter,
              parsed.verseStart,
            );
          } else {
            openBookReader(config.osis, 1);
          }
        }}
      >
        <group>
          <mesh ref={beaconRef} position={[0, 2.35, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial
              color={config.palette.accentColor}
              emissive={config.palette.accentColor}
              emissiveIntensity={1.4}
              roughness={0.2}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[1.0, 2.4, 1.0]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </Interactable>
    </group>
  );
};

// =========================================================================
// COMPANION BOOK PEDESTALS (Related books at unique per-world positions)
// =========================================================================

const WorldBookPedestals: React.FC<{
  companions: CompanionBookSpec[];
  walnutTex: THREE.CanvasTexture;
  paperTex: THREE.CanvasTexture;
}> = ({ companions, walnutTex, paperTex }) => (
  <>
    {companions.map((cp) => {
      const meta = BOOK_BY_OSIS[cp.osis];
      if (!meta) return null;
      const id = `world-companion:${cp.osis}`;
      const coverTex = getBookCoverTexture(meta.name, cp.osis, meta.color, true, {
        testament: meta.testament,
        category: meta.category,
        chapters: meta.chapters,
        selectedChapter: 1,
        description: meta.description,
      });
      const worldPos: [number, number, number] = [cp.pos[0], 1.13, cp.pos[2]];
      return (
        <group key={cp.osis} position={cp.pos} rotation={[0, cp.rotY, 0]}>
          <CuboidCollider args={[0.4, 0.5, 0.4]} position={[0, 0.5, 0]} />
          <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.14, 0.82]} />
            <meshStandardMaterial color="#d8cbb2" roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.82, 0.46]} />
            <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.98, 0]} castShadow>
            <boxGeometry args={[0.7, 0.08, 0.62]} />
            <meshStandardMaterial color="#b38b43" metalness={0.66} roughness={0.3} />
          </mesh>
          <Interactable
            position={[0, 1.13, 0]}
            target={{
              id,
              type: 'book',
              title: meta.name,
              prompt: `Press E to Reach ${meta.name}`,
              subtitle: `Companion Volume · ${meta.category} · ${meta.chapters} Ch.`,
              priority: 4,
              osis: cp.osis,
              chapter: 1,
              worldPos,
              worldRotationY: cp.rotY,
              bookColor: meta.color,
              bookKind: 'pedestal',
            }}
            onInteract={() =>
              interactWithWorldBook({
                id,
                osis: cp.osis,
                bookName: meta.name,
                color: meta.color,
                chapter: 1,
                worldPos,
                rotationY: cp.rotY,
                kind: 'pedestal',
              })
            }
          >
            {/* Angled brass reading rest */}
            <mesh position={[0, -0.04, 0.005]} rotation={[0.22, 0, 0]}>
              <boxGeometry args={[0.42, 0.025, 0.48]} />
              <meshStandardMaterial
                color="#8a6529"
                metalness={0.6}
                roughness={0.35}
              />
            </mesh>
            <group rotation={[0.22, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.38, 0.08, 0.5]} />
                <meshStandardMaterial color={meta.color} roughness={0.46} />
              </mesh>
              <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.375, 0.485]} />
                <meshStandardMaterial map={coverTex} roughness={0.4} />
              </mesh>
              <mesh position={[-0.19, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.485, 10]} />
                <meshStandardMaterial color={meta.color} roughness={0.44} />
              </mesh>
              <mesh position={[0.014, 0, 0]}>
                <boxGeometry args={[0.35, 0.058, 0.46]} />
                <meshStandardMaterial map={paperTex} roughness={0.7} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.62, 0.38, 0.68]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          </Interactable>
        </group>
      );
    })}
  </>
);

// =========================================================================
// SCRIPTURE VERSIONS DESK — All five translations available in every world
// =========================================================================

const ScriptureVersionsDesk: React.FC<{
  config: BookWorldConfig;
  desk: { pos: [number, number, number]; rotY: number };
  walnutTex: THREE.CanvasTexture;
}> = ({ config, desk, walnutTex }) => {
  const bookMeta = BOOK_BY_OSIS[config.osis];
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const headerTex = useMemo(
    () =>
      getSignageTexture(
        'FIVE ANCIENT TRANSLATIONS',
        'KJV · WEB · ASV · DRA · GENEV A 1599',
      ),
    [],
  );
  const editionTexs = useMemo(
    () =>
      TRANSLATION_EDITIONS.map((ed) =>
        getSignageTexture(ed.short, ed.name.toUpperCase()),
      ),
    [],
  );

  return (
    <group position={desk.pos} rotation={[0, desk.rotY, 0]}>
      <CuboidCollider args={[1.15, 0.5, 0.4]} position={[0, 0.5, 0]} />
      {/* Desk carcass */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.1, 0.85]} />
        <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.52} />
      </mesh>
      {[-1.02, 1.02].map((lx) => (
        <mesh key={lx} position={[lx, 0.2, 0]} castShadow>
          <boxGeometry args={[0.14, 0.4, 0.7]} />
          <meshStandardMaterial map={walnutTex} color="#2c1b10" roughness={0.55} />
        </mesh>
      ))}
      {/* Brass name rail */}
      <mesh position={[0, 0.9, -0.3]} castShadow>
        <boxGeometry args={[2.3, 0.34, 0.08]} />
        <meshStandardMaterial
          color={config.palette.accentColor}
          metalness={0.68}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.9, -0.255]}>
        <planeGeometry args={[2.1, 0.26]} />
        <meshStandardMaterial map={headerTex} roughness={0.38} />
      </mesh>

      {/* Five translation scroll tablets */}
      {TRANSLATION_EDITIONS.map((ed, i) => {
        const sx = -0.8 + i * 0.4;
        return (
          <group key={ed.slug} position={[sx, 0, 0.12]}>
            {/* Scroll cylinder */}
            <mesh position={[0, 0.72, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 0.62, 10]} />
              <meshStandardMaterial
                color={ed.badgeColor}
                emissive={ed.badgeColor}
                emissiveIntensity={0.18}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[0, 0.56, 0.02]}>
              <boxGeometry args={[0.1, 0.34, 0.03]} />
              <meshStandardMaterial color="#e8d9b8" roughness={0.7} />
            </mesh>
            {/* Edition plaque */}
            <Interactable
              position={[0, 0.7, 0.12]}
              target={{
                id: `version:${config.osis}:${ed.slug}`,
                type: 'book',
                title: `${ed.name}`,
                prompt: `Press E to Read ${config.name} · ${ed.short}`,
                subtitle: `${ed.name} — ${config.name} Chapter 1`,
                priority: 3,
                osis: config.osis,
                chapter: 1,
                translation: ed.slug,
                bookColor: bookMeta?.color ?? '#6a3822',
              }}
              onInteract={() =>
                openBookReader(config.osis, 1, undefined, ed.slug)
              }
            >
              <mesh position={[0, 0.28, 0.02]}>
                <planeGeometry args={[0.34, 0.2]} />
                <meshStandardMaterial map={editionTexs[i]} roughness={0.38} />
              </mesh>
              <mesh position={[0, 0, 0.05]}>
                <boxGeometry args={[0.44, 0.85, 0.3]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </Interactable>
          </group>
        );
      })}
    </group>
  );
};

// =========================================================================
// SOFT VOLUMETRIC LIGHT SHAFTS (additive gradient planes, not hard cones)
// =========================================================================

const SHAFT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHAFT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float across = smoothstep(0.0, 0.42, vUv.x) * smoothstep(1.0, 0.58, vUv.x);
    float along = smoothstep(0.02, 0.5, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
    float shimmer = 0.85 + 0.15 * sin(uTime * 0.7 + vUv.y * 9.0 + vUv.x * 4.0);
    float a = across * along * uIntensity * shimmer;
    gl_FragColor = vec4(uColor, a);
  }
`;

const SHAFTS: Array<{
  pos: [number, number, number];
  rot: [number, number, number];
  w: number;
  h: number;
}> = [
  { pos: [-5.6, 6.4, -7.2], rot: [0.1, 0.55, 0.3], w: 3.4, h: 15 },
  { pos: [-1.6, 6.9, -9.0], rot: [0.08, -0.15, 0.16], w: 4.6, h: 18 },
  { pos: [2.9, 6.5, -6.8], rot: [0.12, 0.45, -0.3], w: 3.2, h: 14.5 },
  { pos: [6.4, 6.1, -9.4], rot: [0.1, -0.5, 0.38], w: 2.7, h: 13.5 },
  { pos: [0.6, 7.2, -11.5], rot: [0.06, 0.05, 0.08], w: 5.2, h: 19 },
];

const LightShaftField: React.FC<{ color: string; isNight: boolean }> = ({
  color,
  isNight,
}) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHAFT_VERT,
        fragmentShader: SHAFT_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: isNight ? 0.06 : 0.15 },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [color, isNight],
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <group>
      {SHAFTS.map((s, i) => (
        <mesh
          key={i}
          position={s.pos}
          rotation={s.rot}
          material={material}
        >
          <planeGeometry args={[s.w, s.h]} />
        </mesh>
      ))}
    </group>
  );
};

// =========================================================================
// RICH PER-BOOK ENVIRONMENTAL DETAIL LAYER (Benches, Cloisters, Urns,
// Boulders, Shrubs, Wildflowers, Amphorae & Sunbeams)
// =========================================================================

const WorldRichDetails: React.FC<{
  config: BookWorldConfig;
  layout: WorldLayout;
  flagstoneTex: THREE.CanvasTexture;
  leafTex: THREE.CanvasTexture;
  walnutTex: THREE.CanvasTexture;
}> = ({ config, layout, flagstoneTex, leafTex, walnutTex }) => {
  const { boulders, shrubs, blooms } = useMemo(() => {
    const rng = seededRand(hashOsis(config.osis));
    const rockList: Array<{
      pos: [number, number, number];
      scale: [number, number, number];
      rot: number;
    }> = [];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + rng() * 0.25;
      const rad = 9.5 + rng() * 9.5;
      const sx = 0.55 + rng() * 0.9;
      rockList.push({
        pos: [Math.cos(ang) * rad, sx * 0.22, Math.sin(ang) * rad - 2.0],
        scale: [sx, sx * (0.45 + rng() * 0.35), sx * (0.75 + rng() * 0.4)],
        rot: rng() * Math.PI,
      });
    }

    const shrubList: Array<{ pos: [number, number, number]; sc: number }> = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + rng() * 0.2;
      const rad = 7.4 + rng() * 8.5;
      shrubList.push({
        pos: [Math.cos(ang) * rad, 0.32, Math.sin(ang) * rad - 2.2],
        sc: 0.45 + rng() * 0.55,
      });
    }

    const bloomColors =
      config.biome === 'new_jerusalem' || config.biome === 'night_vision'
        ? ['#fff3cf', '#e8cf7a', '#b6e2f0', '#f7d9e6']
        : config.biome === 'desert_exodus' || config.biome === 'wilderness_canyon'
          ? ['#e8b66c', '#d49a4c', '#f2cf94', '#c98042']
          : ['#fbf2d4', '#f2ce68', '#e6b8c4', '#b8d4ee'];

    const bloomList: Array<{
      pos: [number, number, number];
      sc: number;
      color: string;
    }> = [];
    for (let i = 0; i < 42; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 6.9 + rng() * 10.5;
      bloomList.push({
        pos: [Math.cos(ang) * rad, 0.09, Math.sin(ang) * rad - 2.0],
        sc: 0.07 + rng() * 0.06,
        color: bloomColors[i % bloomColors.length],
      });
    }

    return { boulders: rockList, shrubs: shrubList, blooms: bloomList };
  }, [config.osis, config.biome]);

  const isArid =
    config.biome === 'desert_exodus' ||
    config.biome === 'wilderness_canyon' ||
    config.biome === 'tabernacle_camp';
  const rockColor = isArid
    ? '#a67a54'
    : config.biome === 'night_vision'
      ? '#2d334f'
      : '#7d7a6c';
  const shrubColor = isArid
    ? '#6c7544'
    : config.biome === 'babylon_palace'
      ? '#386336'
      : '#497338';

  return (
    <group>
      {/* 4 Carved Stone & Walnut Sanctuary Benches (per-book seeded ring) */}
      {layout.benches.map((bench, i) => (
        <group
          key={`bench-${i}`}
          position={bench.pos}
          rotation={[0, bench.rot, 0]}
        >
          <CuboidCollider args={[0.9, 0.3, 0.3]} position={[0, 0.3, 0]} />
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.85, 0.12, 0.56]} />
            <meshStandardMaterial map={flagstoneTex} color="#e0d3bc" roughness={0.55} />
          </mesh>
          {[-0.68, 0.68].map((lx) => (
            <mesh key={lx} position={[lx, 0.22, 0]} castShadow>
              <boxGeometry args={[0.24, 0.44, 0.48]} />
              <meshStandardMaterial color="#c9baa0" roughness={0.62} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Flanking Classical Side Colonnade (varies per book: full / open_pillars / arches / none) */}
      {layout.colonnadeStyle !== 'none' &&
        ([-7.2, 7.2] as const).map((cx, sideIdx) => {
          const side =
            sideIdx === 0 ? layout.colonnade.left : layout.colonnade.right;
          return (
            <group key={`sidecol-${cx}`}>
              {side.zs.map((cz) => (
                <group key={cz} position={[cx, 0, cz]}>
                  <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.85, 0.32, 0.85]} />
                    <meshStandardMaterial color="#cfc1a5" roughness={0.6} />
                  </mesh>
                  <mesh position={[0, 2.1, 0]} castShadow>
                    <cylinderGeometry args={[0.2, 0.26, 3.6, 12]} />
                    <meshStandardMaterial color="#dfd3bc" roughness={0.52} />
                  </mesh>
                  <mesh position={[0, 3.96, 0]}>
                    <torusGeometry args={[0.24, 0.035, 8, 16]} />
                    <meshStandardMaterial
                      color={config.palette.accentColor}
                      metalness={0.74}
                      roughness={0.28}
                    />
                  </mesh>
                  <mesh position={[0, 4.18, 0]}>
                    <sphereGeometry args={[0.13, 8, 8]} />
                    <meshStandardMaterial
                      color="#fff3ce"
                      emissive="#f5bd58"
                      emissiveIntensity={1.45}
                    />
                  </mesh>
                </group>
              ))}
              {layout.colonnadeStyle === 'full' && (
                <mesh position={[cx, 4.02, side.beamZ]} castShadow>
                  <boxGeometry args={[0.52, 0.26, side.beamLen]} />
                  <meshStandardMaterial color="#d4c6ab" roughness={0.55} />
                </mesh>
              )}
              {layout.colonnadeStyle === 'arches' &&
                side.zs.slice(0, -1).map((cz, ai) => {
                  const nextZ = side.zs[ai + 1];
                  const midZ = (cz + nextZ) / 2;
                  const span = Math.max(0.8, Math.abs(nextZ - cz) / 2);
                  return (
                    <mesh
                      key={`arch-${ai}`}
                      position={[cx, 3.85, midZ]}
                      rotation={[0, Math.PI / 2, 0]}
                    >
                      <torusGeometry args={[span, 0.14, 8, 18, Math.PI]} />
                      <meshStandardMaterial color="#d9ccb3" roughness={0.54} />
                    </mesh>
                  );
                })}
            </group>
          );
        })}

      {/* Brass & Terracotta Decorative Urns / Clay Amphorae (flared rims & foliage) */}
      {layout.urns.map(([ux, uz], i) => (
        <group key={`urn-${i}`} position={[ux, 0, uz]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.62, 0.28, 0.62]} />
            <meshStandardMaterial color="#d0c2a7" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 0.16, 12]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#9c623d' : config.palette.accentColor}
              metalness={i % 2 === 0 ? 0.14 : 0.68}
              roughness={i % 2 === 0 ? 0.72 : 0.3}
            />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.15, 0.44, 14]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#a86b44' : config.palette.accentColor}
              metalness={i % 2 === 0 ? 0.12 : 0.68}
              roughness={i % 2 === 0 ? 0.7 : 0.3}
            />
          </mesh>
          <mesh position={[0, 0.86, 0]}>
            <torusGeometry args={[0.24, 0.035, 8, 16]} />
            <meshStandardMaterial
              color={config.palette.accentColor}
              metalness={0.76}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 1.04, 0]}>
            <icosahedronGeometry args={[0.26, 1]} />
            <meshStandardMaterial map={leafTex} color="#588540" roughness={0.8} />
          </mesh>
          <mesh position={[0.14, 1.18, 0.06]}>
            <icosahedronGeometry args={[0.14, 1]} />
            <meshStandardMaterial map={leafTex} color="#74a150" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Low Carved Stone Sanctuary Perimeter Posts & Curbs */}
      {Array.from({ length: 12 }, (_, i) => {
        const ang = (i / 12) * Math.PI * 2;
        if (Math.abs(Math.sin(ang - Math.PI / 2)) > 0.9 && Math.sin(ang) > 0) return null;
        const r = 17.5;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r - 1.5;
        return (
          <group key={`perim-${i}`} position={[px, 0, pz]} rotation={[0, -ang, 0]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.55, 1.1, 0.55]} />
              <meshStandardMaterial color="#cbbba0" roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.16, 0]}>
              <boxGeometry args={[0.68, 0.14, 0.68]} />
              <meshStandardMaterial color={config.palette.accentColor} metalness={0.62} roughness={0.34} />
            </mesh>
          </group>
        );
      })}

      {/* Radial Brass Leading Lines Connecting Central Pedestal to Discovery Points */}
      {layout.discoveries.map((d) => {
        const dx = d.position[0] - 0;
        const dz = d.position[2] - 0.6;
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        return (
          <mesh
            key={`line-${d.id}`}
            position={[dx * 0.5, 0.054, 0.6 + dz * 0.5]}
            rotation={[-Math.PI / 2, 0, -angle]}
          >
            <planeGeometry args={[0.14, Math.max(0.5, len - 1.2)]} />
            <meshStandardMaterial
              color={config.palette.accentColor}
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
        );
      })}

      {/* 2 Interactive Scripture Side Lecterns (Book Overview & Key Verse) */}
      <ScriptureLectern config={config} side={-1} walnutTex={walnutTex} />
      <ScriptureLectern config={config} side={1} walnutTex={walnutTex} />

      {/* Scattered Boulders, Bushes & Wildflowers (Per-Book Seeded Layout) */}
      {boulders.map((r, i) => (
        <mesh
          key={`rock-${i}`}
          position={r.pos}
          scale={r.scale}
          rotation={[0, r.rot, 0]}
          castShadow
        >
          <dodecahedronGeometry args={[0.78, 1]} />
          <meshStandardMaterial color={rockColor} roughness={0.9} />
        </mesh>
      ))}
      {shrubs.map((s, i) => (
        <mesh key={`shrub-${i}`} position={s.pos} scale={[s.sc, s.sc * 0.65, s.sc]} castShadow>
          <icosahedronGeometry args={[0.85, 1]} />
          <meshStandardMaterial map={leafTex} color={shrubColor} roughness={0.85} />
        </mesh>
      ))}
      {blooms.map((b, i) => (
        <mesh key={`bloom-${i}`} position={b.pos}>
          <dodecahedronGeometry args={[b.sc, 0]} />
          <meshStandardMaterial color={b.color} roughness={0.65} />
        </mesh>
      ))}

      {/* Soft Volumetric God-Ray Light Shafts Over the Sanctuary */}
      <LightShaftField
        color={config.palette.sunColor}
        isNight={config.biome === 'night_vision' || config.biome === 'babylon_palace'}
      />
    </group>
  );
};

// =========================================================================
// MAIN 66-BOOK WORLD SCENE
// =========================================================================

const BOOK_WORLD_TREE_POSITIONS: Array<[number, number, number]> = [
  [-10.5, 4.5, 1.1],
  [10.5, 4.5, 1.05],
  [-12.2, -5.5, 1.2],
  [12.2, -5.0, 1.15],
  [-9.5, -13.5, 1.1],
  [9.5, -13.5, 1.15],
  [-13.5, 12.0, 1.0],
  [13.5, 12.0, 1.05],
];

const PATH_LANTERNS: Array<[number, number]> = [
  [-2.15, 7.6],
  [2.15, 7.6],
  [-2.15, 3.8],
  [2.15, 3.8],
];

export const BookWorldScene: React.FC<{ config: BookWorldConfig }> = ({
  config,
}) => {
  const exitBookWorldToLibrary = useBookWorldStore(
    (s) => s.exitBookWorldToLibrary,
  );
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const particlesRef = useRef<THREE.Points>(null);
  const waterTexRef = useRef<THREE.CanvasTexture | null>(null);

  const barkTex = useMemo(() => getEdenBarkTexture(), []);
  const leafTex = useMemo(() => getEdenLeafTexture(), []);
  const meadowTex = useMemo(() => getEdenMeadowTexture(), []);
  const flagstoneTex = useMemo(() => getEdenFlagstoneTexture(), []);
  const compassTex = useMemo(() => getMarbleCompassTexture(), []);
  const walnutTex = useMemo(() => getWalnutWoodTexture(), []);
  const paperTex = useMemo(() => getPaperEdgesTexture(), []);
  const waterTex = useMemo(() => {
    const t = getEdenWaterTexture();
    waterTexRef.current = t;
    return t;
  }, []);

  const bookMeta = BOOK_BY_OSIS[config.osis];
  const layout = useMemo(() => buildWorldLayout(config), [config]);
  const centerCoverTex = useMemo(
    () =>
      getBookCoverTexture(
        config.name,
        config.osis,
        bookMeta?.color ?? '#6a3822',
        true,
        {
          testament: config.testament,
          category: config.category,
          chapters: bookMeta?.chapters,
          selectedChapter: 1,
          description: bookMeta?.description,
        },
      ),
    [config, bookMeta],
  );
  const worldBannerTex = useMemo(
    () =>
      getSignageTexture(
        config.name.toUpperCase(),
        config.worldTitle.toUpperCase(),
      ),
    [config.name, config.worldTitle],
  );
  const returnSignTex = useMemo(
    () => getSignageTexture('GRAND LIBRARY', 'Press E to Return to Hub'),
    [],
  );

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (waterTexRef.current && config.hasWater) {
      waterTexRef.current.offset.y -= dt * 0.25;
    }
    if (particlesRef.current) {
      particlesRef.current.position.y =
        Math.sin(clock.getElapsedTime() * 0.45) * 0.18;
    }
  });

  const centerBookId = `world-center-book:${config.osis}`;
  const isNight =
    config.biome === 'night_vision' || config.biome === 'babylon_palace';
  const useLushGround =
    config.biome === 'eden_garden' ||
    config.biome === 'mountain_psalms' ||
    config.biome === 'wheat_meadow';

  return (
    <>
      <color attach="background" args={[config.palette.fogColor]} />
      <fog attach="fog" args={[config.palette.fogColor, 24, 76]} />
      <BookSkyDome config={config} sunDir={layout.sunDir} />

      <Environment
        resolution={128}
        frames={1}
        environmentIntensity={isNight ? 0.35 : 0.65}
      >
        <Lightformer
          form="ring"
          intensity={isNight ? 0.8 : 1.5}
          color={config.palette.sunColor}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 0.45 : 1.0}
          color={config.palette.horizon}
          position={[10, 6, -12]}
          scale={[16, 10, 1]}
        />
      </Environment>

      <hemisphereLight
        args={[
          config.palette.sunColor,
          config.palette.groundColor,
          isNight ? 0.58 : 1.05,
        ]}
      />
      <directionalLight
        position={[12, 18, -14]}
        intensity={isNight ? 0.88 : 1.8}
        color={config.palette.sunColor}
        castShadow
      />
      {/* Warm sanctuary glow over the plaza & landmark depth lighting */}
      <pointLight
        position={[0, 3.6, -2.5]}
        intensity={isNight ? 5 : 14}
        distance={24}
        decay={2}
        color={config.palette.sunColor}
      />
      <pointLight
        position={[0, 5.5, -11]}
        intensity={isNight ? 9 : 20}
        distance={30}
        decay={2}
        color={config.palette.horizon}
      />

      {/* Horizon Rolling Hills / Layered Ridges */}
      {[
        [-28, -36, 18, config.biome === 'wilderness_canyon' ? 14 : 10],
        [0, -44, 26, config.biome === 'mountain_psalms' ? 18 : 13],
        [28, -34, 19, 11],
        [-38, -6, 18, 9],
        [38, -6, 18, 9.5],
        [-30, 26, 20, 9],
        [30, 26, 20, 9],
      ].map(([hx, hz, rx, h], i) => (
        <mesh key={i} position={[hx, -1.2, hz]} scale={[rx, (h as number) * layout.hillMods[i], rx]}>
          <sphereGeometry args={[1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={layout.hillColor} roughness={0.96} />
        </mesh>
      ))}

      {/* Ground Collider & Perimeter Bounds */}
      <CuboidCollider args={[24, 0.25, 24]} position={[0, -0.25, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[-22, 4, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[22, 4, 0]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, -22]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, 22]} />

      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[92, 92]} />
        <meshStandardMaterial
          map={useLushGround ? meadowTex : flagstoneTex}
          color={layout.groundColor}
          roughness={0.94}
        />
      </mesh>

      {/* Main Processional Walkway with Curbs, Brass Centerline & Stepped Trim */}
      <mesh position={[0, 0.015, 5.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 24]} />
        <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.022, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, 23.2]} />
        <meshStandardMaterial
          color={config.palette.accentColor}
          metalness={0.78}
          roughness={0.28}
        />
      </mesh>
      {[-1.78, 1.78].map((kx) => (
        <React.Fragment key={kx}>
          <mesh position={[kx, 0.04, 5.2]} receiveShadow>
            <boxGeometry args={[0.16, 0.08, 24]} />
            <meshStandardMaterial color="#cbbda2" roughness={0.68} />
          </mesh>
          <mesh position={[kx * 0.9, 0.022, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 23.6]} />
            <meshStandardMaterial
              color={config.palette.accentColor}
              metalness={0.7}
              roughness={0.32}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Brass Pathway Sanctuary Lanterns (per-book jittered) */}
      {layout.lanterns.map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.22, 0.24, 8]} />
            <meshStandardMaterial color="#d0c2a7" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.08, 8]} />
            <meshStandardMaterial color={config.palette.accentColor} metalness={0.74} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.82, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.058, 1.08, 8]} />
            <meshStandardMaterial color={config.palette.accentColor} metalness={0.76} roughness={0.28} />
          </mesh>
          <mesh position={[0, 1.44, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#fff3ce" emissive="#f5bd58" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <coneGeometry args={[0.18, 0.12, 6]} />
            <meshStandardMaterial color={config.palette.accentColor} metalness={0.78} roughness={0.26} />
          </mesh>
        </group>
      ))}

      {/* Stepped Sanctuary Plaza (shape varies uniquely across the 66 books) */}
      {layout.plazaStyle === 'stepped_square' ? (
        <group position={[0, 0, -2.5]}>
          <mesh position={[0, 0.025, 0]} receiveShadow>
            <boxGeometry args={[13.2, 0.05, 13.2]} />
            <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.055, 0]} receiveShadow>
            <boxGeometry args={[9.4, 0.02, 9.4]} />
            <meshStandardMaterial color={config.palette.accentColor} metalness={0.62} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.068, 0]} receiveShadow>
            <boxGeometry args={[8.8, 0.02, 8.8]} />
            <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.74} />
          </mesh>
        </group>
      ) : layout.plazaStyle === 'cross_court' ? (
        <group position={[0, 0, -2.5]}>
          <mesh position={[0, 0.025, 0]} receiveShadow>
            <boxGeometry args={[14.2, 0.05, 6.2]} />
            <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.026, 0]} receiveShadow>
            <boxGeometry args={[6.2, 0.05, 14.2]} />
            <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.4, 3.65, 36]} />
            <meshStandardMaterial color={config.palette.accentColor} metalness={0.74} roughness={0.28} />
          </mesh>
        </group>
      ) : (
        <>
          <mesh position={[0, 0.025, -2.5]} receiveShadow>
            <cylinderGeometry
              args={[
                6.8,
                7.1,
                0.05,
                layout.plazaStyle === 'octagonal'
                  ? 8
                  : layout.plazaStyle === 'hexagonal'
                    ? 6
                    : 40,
              ]}
            />
            <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.055, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry
              args={[
                6.25,
                6.5,
                layout.plazaStyle === 'octagonal'
                  ? 8
                  : layout.plazaStyle === 'hexagonal'
                    ? 6
                    : 48,
              ]}
            />
            <meshStandardMaterial color={config.palette.accentColor} metalness={0.74} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.056, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.8, 36]} />
            <meshStandardMaterial map={compassTex} transparent opacity={0.4} roughness={0.35} />
          </mesh>
        </>
      )}

      {/* Grand Molded World Title Sanctuary Arch Greeting the Player */}
      <group position={[0, 0, 9.2]}>
        {[-2.35, 2.35].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88, 0.28, 0.88]} />
              <meshStandardMaterial color="#cfc1a5" roughness={0.62} />
            </mesh>
            <mesh position={[0, 1.72, 0]} castShadow>
              <cylinderGeometry args={[0.21, 0.26, 2.9, 14]} />
              <meshStandardMaterial color="#e0d4be" roughness={0.52} />
            </mesh>
            <mesh position={[0, 3.16, 0]}>
              <torusGeometry args={[0.25, 0.036, 8, 18]} />
              <meshStandardMaterial color={config.palette.accentColor} metalness={0.76} roughness={0.26} />
            </mesh>
            <mesh position={[0, 3.3, 0]} castShadow>
              <boxGeometry args={[0.74, 0.2, 0.74]} />
              <meshStandardMaterial color="#d8cbb2" roughness={0.54} />
            </mesh>
          </group>
        ))}
        {/* Curved Molded Arch & Cornice Cap */}
        <mesh position={[0, 3.45, 0]} castShadow>
          <torusGeometry args={[2.12, 0.15, 10, 32, Math.PI]} />
          <meshStandardMaterial color="#e0d4be" roughness={0.5} />
        </mesh>
        <mesh position={[0, 3.45, 0]}>
          <torusGeometry args={[2.12, 0.055, 8, 32, Math.PI]} />
          <meshStandardMaterial color={config.palette.accentColor} metalness={0.76} roughness={0.26} />
        </mesh>
        <mesh position={[0, 3.64, 0]} castShadow>
          <boxGeometry args={[5.8, 0.72, 0.54]} />
          <meshStandardMaterial color="#d9ccb3" roughness={0.52} />
        </mesh>
        <mesh position={[0, 4.06, 0]} castShadow>
          <boxGeometry args={[6.12, 0.14, 0.7]} />
          <meshStandardMaterial color={config.palette.accentColor} metalness={0.68} roughness={0.3} />
        </mesh>
        <mesh position={[0, 3.64, 0.285]}>
          <planeGeometry args={[4.6, 0.58]} />
          <meshStandardMaterial map={worldBannerTex} roughness={0.38} />
        </mesh>
        <mesh position={[0, 3.64, -0.285]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[4.6, 0.58]} />
          <meshStandardMaterial map={worldBannerTex} roughness={0.38} />
        </mesh>
      </group>

      {/* Optional Water / Sea / River Feature */}
      {config.hasWater && (
        <mesh
          position={
            config.biome === 'sea_coast'
              ? [0, 0.032, -16]
              : [8.5 + layout.waterOffset[0], 0.032, -4 + layout.waterOffset[1]]
          }
          rotation={[-Math.PI / 2, 0, config.biome === 'sea_coast' ? 0 : 0.14]}
        >
          <planeGeometry args={config.biome === 'sea_coast' ? [56, 28] : [4.4, 46]} />
          <meshStandardMaterial
            map={waterTex}
            color={config.waterColor}
            roughness={0.14}
            metalness={0.28}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {/* Stepped Sanctuary Dais & Flanking Lit Braziers Framing Every Landmark */}
      <group position={[0, 0, -12.5]} rotation={[0, layout.landmarkSpin, 0]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[8.6, 9.2, 0.16, layout.plazaStyle === 'octagonal' ? 8 : 36]} />
          <meshStandardMaterial map={flagstoneTex} color={config.palette.pathColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[8.25, 8.5, layout.plazaStyle === 'octagonal' ? 8 : 44]} />
          <meshStandardMaterial color={config.palette.accentColor} metalness={0.76} roughness={0.26} />
        </mesh>
        {[-6.2, 6.2].map((bx) => (
          <group key={bx} position={[bx, 0.16, 4.8]}>
            <mesh position={[0, 0.2, 0]} castShadow>
              <boxGeometry args={[0.92, 0.4, 0.92]} />
              <meshStandardMaterial color="#cfc1a5" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.72, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.34, 0.68, 12]} />
              <meshStandardMaterial color={config.palette.accentColor} metalness={0.74} roughness={0.28} />
            </mesh>
            <mesh position={[0, 1.15, 0]}>
              <cylinderGeometry args={[0.42, 0.24, 0.24, 12]} />
              <meshStandardMaterial color="#4a311e" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.38, 0]}>
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshStandardMaterial
                color="#fff0c4"
                emissive={isNight ? '#ff9f3b' : '#f5be58'}
                emissiveIntensity={isNight ? 2.2 : 1.75}
              />
            </mesh>
          </group>
        ))}
        <pointLight
          position={[0, 3.2, 3.2]}
          intensity={isNight ? 2.8 : 1.2}
          distance={18}
          color={isNight ? '#ffbe66' : config.palette.sunColor}
        />
      </group>

      {/* Dedicated Per-Book Bible-Accurate Centerpiece Landmark (66 unique scenes) */}
      <group
        rotation={[0, layout.landmarkSpin, 0]}
        scale={layout.landmarkScale}
      >
        <BookLandmark
          osis={config.osis}
          accentColor={config.palette.accentColor}
          flagstoneTex={flagstoneTex}
          barkTex={barkTex}
          leafTex={leafTex}
          walnutTex={walnutTex}
        />
      </group>

      {/* Dense Per-Book Architectural & Botanical Details */}
      <WorldRichDetails
        config={config}
        layout={layout}
        flagstoneTex={flagstoneTex}
        leafTex={leafTex}
        walnutTex={walnutTex}
      />

      {/* Central Right-Side-Up Book Pedestal */}
      <group position={[0, 0, 0.6]}>
        <CuboidCollider args={[0.45, 0.55, 0.45]} position={[0, 0.55, 0]} />
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.16, 0.96]} />
          <meshStandardMaterial color="#d8cbb2" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.92, 0.52]} />
          <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[0.8, 0.09, 0.72]} />
          <meshStandardMaterial color={config.palette.accentColor} metalness={0.68} roughness={0.28} />
        </mesh>
        <Interactable
          position={[0, 1.28, 0]}
          target={{
            id: centerBookId,
            type: 'book',
            title: config.name,
            prompt: `Press E to Reach ${config.name}`,
            subtitle: `${config.worldTitle} · ${config.testament === 'OT' ? 'Old' : 'New'} Testament`,
            priority: 5,
            osis: config.osis,
            chapter: 1,
            worldPos: [0, 1.28, 0.6],
            worldRotationY: 0,
            bookColor: bookMeta?.color ?? '#6a3822',
            bookKind: 'pedestal',
          }}
          onInteract={() =>
            interactWithWorldBook({
              id: centerBookId,
              osis: config.osis,
              bookName: config.name,
              color: bookMeta?.color ?? '#6a3822',
              chapter: 1,
              worldPos: [0, 1.28, 0.6],
              rotationY: 0,
              kind: 'pedestal',
            })
          }
        >
          {/* Angled brass reading rest the book lies upon */}
          <mesh position={[0, -0.04, 0.005]} rotation={[0.22, 0, 0]}>
            <boxGeometry args={[0.46, 0.025, 0.52]} />
            <meshStandardMaterial
              color="#8a6529"
              metalness={0.6}
              roughness={0.35}
            />
          </mesh>
          <group rotation={[0.22, 0, 0]} visible={reachingId !== centerBookId}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.085, 0.54]} />
              <meshStandardMaterial color={bookMeta?.color ?? '#6a3822'} roughness={0.46} />
            </mesh>
            <mesh position={[0, 0.044, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.415, 0.535]} />
              <meshStandardMaterial map={centerCoverTex} roughness={0.4} />
            </mesh>
            <mesh position={[-0.208, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.044, 0.044, 0.535, 10]} />
              <meshStandardMaterial color={bookMeta?.color ?? '#6a3822'} roughness={0.44} />
            </mesh>
            <mesh position={[0.016, 0, 0]}>
              <boxGeometry args={[0.385, 0.064, 0.5]} />
              <meshStandardMaterial map={paperTex} roughness={0.7} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.68, 0.42, 0.74]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        </Interactable>
      </group>

      {/* 3 Interactive Discovery Monuments (per-book arrangement) */}
      {layout.discoveries.map((d, idx) => (
        <DiscoveryMonument
          key={d.id}
          config={config}
          discovery={d}
          index={idx}
          walnutTex={walnutTex}
        />
      ))}

      {/* Golden Key Verse Monument (opens the book at its signature verse) */}
      <KeyVerseMonument config={config} />

      {/* Companion Book Pedestals — related volumes in a unique layout */}
      <WorldBookPedestals
        companions={layout.companions}
        walnutTex={walnutTex}
        paperTex={paperTex}
      />

      {/* Scripture Versions Desk — all five translations of this book */}
      <ScriptureVersionsDesk
        config={config}
        desk={layout.desk}
        walnutTex={walnutTex}
      />

      {/* Sculpted Grove Trees (per-book ring layout) */}
      {layout.trees.map((t, idx) => (
        <WorldTree
          key={idx}
          position={t.pos}
          scale={t.sc}
          style={config.treeStyle}
          barkTex={barkTex}
          leafTex={leafTex}
        />
      ))}

      {/* Atmospheric Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[layout.particles, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={getSoftParticleTexture()}
          color={
            config.particles === 'embers'
              ? '#ffb85c'
              : config.particles === 'petals'
                ? '#f7d5db'
                : config.particles === 'stars'
                  ? '#fff7d4'
                  : '#fff1be'
          }
          size={config.particles === 'stars' ? 0.22 : 0.16}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Return to Grand Library Portal Arch */}
      <group position={[0, 0, 17.5]} rotation={[0, Math.PI, 0]}>
        {[-1.55, 1.55].map((rx) => (
          <mesh key={rx} position={[rx, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.25, 3.6, 12]} />
            <meshStandardMaterial color="#d8cab1" roughness={0.54} />
          </mesh>
        ))}
        <mesh position={[0, 3.65, 0]} castShadow>
          <boxGeometry args={[4.1, 0.52, 0.48]} />
          <meshStandardMaterial color="#c9a252" metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 3.65, 0.26]}>
          <planeGeometry args={[3.5, 0.44]} />
          <meshStandardMaterial map={returnSignTex} roughness={0.4} />
        </mesh>
        <Interactable
          position={[0, 1.8, 0]}
          target={{
            id: `return-lib:${config.osis}`,
            type: 'portal',
            title: 'Return to Grand Library',
            prompt: 'Press E to Return to the Grand Library Hub',
            subtitle: 'Your world discoveries are saved',
            priority: 4,
            worldId: 'library',
          }}
          onInteract={exitBookWorldToLibrary}
        >
          <mesh>
            <boxGeometry args={[2.8, 3.3, 0.22]} />
            <meshStandardMaterial
              color="#c9a252"
              emissive="#8a6829"
              emissiveIntensity={0.35}
              transparent
              opacity={0.28}
            />
          </mesh>
        </Interactable>
      </group>
    </>
  );
};

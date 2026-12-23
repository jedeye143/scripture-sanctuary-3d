import React, { useMemo, useRef } from 'react';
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
  getEdenWaterTexture,
  getMarbleCompassTexture,
  getPaperEdgesTexture,
  getSignageTexture,
  getWalnutWoodTexture,
} from '../proceduralTextures';
import { ReturnPortalArch } from './ReturnPortalArch';

const GALILEE_SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GALILEE_SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 horizon = vec3(0.98, 0.88, 0.70);
    vec3 midSky = vec3(0.68, 0.83, 0.90);
    vec3 zenith = vec3(0.28, 0.52, 0.74);

    vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, h));
    col = mix(col, zenith, smoothstep(0.24, 0.88, h));

    // Morning sun rising over the Golan Heights
    vec3 sunDir = normalize(vec3(0.42, 0.28, -0.86));
    float sd = max(dot(dir, sunDir), 0.0);
    col += vec3(1.0, 0.92, 0.68) * pow(sd, 12.0) * 0.42;
    col += vec3(1.0, 0.98, 0.88) * pow(sd, 220.0) * 0.95;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const GalileeSkyDome: React.FC = () => (
  <mesh scale={[96, 96, 96]}>
    <sphereGeometry args={[1, 32, 20]} />
    <shaderMaterial
      side={THREE.BackSide}
      depthWrite={false}
      vertexShader={GALILEE_SKY_VERT}
      fragmentShader={GALILEE_SKY_FRAG}
    />
  </mesh>
);

const SHORE_TREES: Array<{ pos: [number, number, number]; sc: number; cypress?: boolean }> = [
  { pos: [-11.5, 0, 8.2], sc: 1.05 },
  { pos: [11.2, 0, 8.5], sc: 1.1 },
  { pos: [-14.2, 0, 3.2], sc: 1.15, cypress: true },
  { pos: [13.8, 0, 2.8], sc: 1.2, cypress: true },
  { pos: [-8.4, 0, 12.4], sc: 1.0 },
  { pos: [8.8, 0, 12.2], sc: 1.08 },
];

const GOSPEL_PEDESTALS: Array<{
  id: string;
  osis: string;
  pos: [number, number, number];
  ry: number;
  subtitle: string;
}> = [
  { id: 'galilee-book-matt', osis: 'Matt', pos: [-5.8, 0, 3.8], ry: 0.42, subtitle: 'The Beatitudes' },
  { id: 'galilee-book-mark', osis: 'Mark', pos: [-3.4, 0, 2.2], ry: 0.18, subtitle: 'Peace, Be Still' },
  { id: 'galilee-book-luke', osis: 'Luke', pos: [3.4, 0, 2.2], ry: -0.18, subtitle: 'Parables of Grace' },
  { id: 'galilee-book-john', osis: 'John', pos: [5.8, 0, 3.8], ry: -0.42, subtitle: 'The Living Light' },
];

export const GalileeScene: React.FC = () => {
  const openPlaque = useGameStore((s) => s.openPlaque);
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const interactTargetId = useGameStore((s) => s.interactTarget?.id);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const waterTexRef = useRef<THREE.CanvasTexture | null>(null);
  const boatRef = useRef<THREE.Group>(null);
  const mistRef = useRef<THREE.Points>(null);

  const walnutTex = useMemo(() => getWalnutWoodTexture(), []);
  const flagstoneTex = useMemo(() => getEdenFlagstoneTexture(), []);
  const compassTex = useMemo(() => getMarbleCompassTexture(), []);
  const barkTex = useMemo(() => getEdenBarkTexture(), []);
  const leafTex = useMemo(() => getEdenLeafTexture(), []);
  const paperTex = useMemo(() => getPaperEdgesTexture(), []);
  const waterTex = useMemo(() => {
    const t = getEdenWaterTexture();
    waterTexRef.current = t;
    return t;
  }, []);
  const archSignTex = useMemo(
    () => getSignageTexture('SHORES OF GALILEE', 'GOSPELS OF THE KINGDOM'),
    [],
  );
  const callSignTex = useMemo(
    () => getSignageTexture('MATTHEW 4:18–19', 'Fishers of Men'),
    [],
  );
  const markSignTex = useMemo(
    () => getSignageTexture('MARK 4:39', 'Peace, Be Still'),
    [],
  );
  const miracleSignTex = useMemo(
    () => getSignageTexture('LUKE 5:4–7', 'The Miraculous Catch'),
    [],
  );
  const sermonSignTex = useMemo(
    () => getSignageTexture('MATTHEW 5:1–12', 'Sermon on the Mount'),
    [],
  );

  const mistPositions = useMemo(() => {
    const count = 140;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = ((i * 21.3) % 36) - 18;
      arr[i * 3 + 1] = 0.6 + ((i * 4.7) % 5.5);
      arr[i * 3 + 2] = ((i * 19.7) % 34) - 18;
    }
    return arr;
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(rawDelta, 0.05);
    if (waterTexRef.current) {
      waterTexRef.current.offset.y -= dt * 0.22;
      waterTexRef.current.offset.x += dt * 0.04;
    }
    if (boatRef.current) {
      boatRef.current.position.y = 0.02 + Math.sin(t * 1.15) * 0.05;
      boatRef.current.rotation.z = Math.sin(t * 0.85) * 0.028;
      boatRef.current.rotation.x = Math.cos(t * 0.7) * 0.015;
    }
    if (mistRef.current) {
      mistRef.current.position.y = Math.sin(t * 0.38) * 0.12;
    }
  });

  return (
    <>
      <color attach="background" args={['#b8d0db']} />
      <fog attach="fog" args={['#dbe1df', 24, 78]} />

      <GalileeSkyDome />
      <Environment resolution={128} frames={1} environmentIntensity={0.65}>
        <Lightformer
          form="ring"
          intensity={1.45}
          color="#fff0cc"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#ffdca0"
          position={[14, 7, -14]}
          scale={[18, 10, 1]}
        />
      </Environment>

      <hemisphereLight args={['#fff0d0', '#38545c', 1.0]} />
      <directionalLight
        position={[18, 16, -16]}
        intensity={1.8}
        color="#ffe5b4"
        castShadow
      />
      {/* Warm harbor glow over the Gospel Plaza */}
      <pointLight
        position={[0, 3.2, 3.6]}
        intensity={9}
        distance={18}
        decay={2}
        color="#ffdca0"
      />

      {/* Distant Rolling Golan Heights & Galilean Hills Across the Lake */}
      {[
        [-32, -40, 22, 11.5, '#687e7e'],
        [-6, -46, 26, 14.0, '#5e7878'],
        [24, -42, 24, 12.5, '#6e8075'],
        [44, -22, 18, 9.5, '#637868'],
        [-44, -18, 18, 9.0, '#62766b'],
      ].map(([hx, hz, rx, h, col], i) => (
        <mesh key={i} position={[hx as number, -1.0, hz as number]} scale={[rx as number, h as number, rx as number]}>
          <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={col as string} roughness={0.96} />
        </mesh>
      ))}

      {/* Shoreline Colliders */}
      <CuboidCollider args={[24, 0.25, 13]} position={[0, -0.25, 9.5]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[-22, 4, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[22, 4, 0]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, 20]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, -10.8]} />

      {/* Warm Sandy Shoreline */}
      <mesh position={[0, 0, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[92, 24]} />
        <meshStandardMaterial color="#cfbe9d" roughness={0.92} />
      </mesh>

      {/* Flagstone Harbor Promenade & Circular Gospel Plaza */}
      <mesh position={[0, 0.018, 7.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 17]} />
        <meshStandardMaterial map={flagstoneTex} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.025, 3.6]} receiveShadow>
        <cylinderGeometry args={[6.8, 7.1, 0.05, 40]} />
        <meshStandardMaterial map={flagstoneTex} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.055, 3.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.25, 6.5, 48]} />
        <meshStandardMaterial color="#c9a252" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.056, 3.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.6, 36]} />
        <meshStandardMaterial map={compassTex} transparent opacity={0.4} roughness={0.35} />
      </mesh>

      {/* Classical Stone Harbor Archway */}
      <group position={[0, 0, 9.2]}>
        {[-2.35, 2.35].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <CylinderCollider args={[1.6, 0.36]} position={[0, 1.6, 0]} />
            <mesh position={[0, 0.14, 0]} castShadow>
              <boxGeometry args={[0.9, 0.28, 0.9]} />
              <meshStandardMaterial color="#d2c3a7" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.72, 0]} castShadow>
              <cylinderGeometry args={[0.23, 0.28, 2.9, 14]} />
              <meshStandardMaterial color="#dfd3bc" roughness={0.54} />
            </mesh>
            <mesh position={[0, 3.22, 0]}>
              <torusGeometry args={[0.27, 0.038, 8, 18]} />
              <meshStandardMaterial color="#c9a252" metalness={0.76} roughness={0.28} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 3.45, 0]} castShadow>
          <boxGeometry args={[5.7, 0.68, 0.5]} />
          <meshStandardMaterial color="#d9ccb3" roughness={0.52} />
        </mesh>
        <mesh position={[0, 3.86, 0]} castShadow>
          <boxGeometry args={[6.05, 0.14, 0.68]} />
          <meshStandardMaterial color="#b38a42" metalness={0.64} roughness={0.32} />
        </mesh>
        <mesh position={[0, 3.45, 0.27]}>
          <planeGeometry args={[4.5, 0.54]} />
          <meshStandardMaterial map={archSignTex} roughness={0.38} />
        </mesh>
        <mesh position={[0, 3.45, -0.27]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[4.5, 0.54]} />
          <meshStandardMaterial map={archSignTex} roughness={0.38} />
        </mesh>
      </group>

      {/* Crystal Animated Sea of Galilee */}
      <mesh position={[0, -0.14, -21]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[108, 44]} />
        <meshStandardMaterial
          map={waterTex}
          color="#3f88a3"
          roughness={0.14}
          metalness={0.3}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Shoreline Natural Boulders & Stones */}
      {[-9.5, -6.2, -3.2, 3.6, 6.8, 10.2].map((bx, i) => (
        <mesh
          key={bx}
          position={[bx, 0.14, -1.35 + (i % 2) * 0.45]}
          scale={[0.85, 0.42 + (i % 2) * 0.14, 0.65]}
          castShadow
        >
          <dodecahedronGeometry args={[0.8, 1]} />
          <meshStandardMaterial color="#7d7868" roughness={0.86} />
        </mesh>
      ))}

      {/* Detailed Weathered Timber Fishing Pier with Hanging Brass Lanterns */}
      <CuboidCollider args={[1.7, 0.16, 6.2]} position={[0, 0.12, -4.4]} />
      <mesh position={[0, 0.22, -4.4]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.18, 12.6]} />
        <meshStandardMaterial map={walnutTex} color="#6b4a30" roughness={0.8} />
      </mesh>
      {[-9.8, -6.8, -3.8, -0.8].map((pz, i) => (
        <React.Fragment key={pz}>
          {[-1.52, 1.52].map((px) => (
            <group key={px} position={[px, 0, pz]}>
              <mesh position={[0, 0.15, 0]} castShadow>
                <cylinderGeometry args={[0.13, 0.15, 1.85, 10]} />
                <meshStandardMaterial color="#422c1b" roughness={0.88} />
              </mesh>
              <mesh position={[0, 1.12, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 0.08, 10]} />
                <meshStandardMaterial color="#b38a42" metalness={0.7} roughness={0.32} />
              </mesh>
              {i % 2 === 0 && (
                <mesh position={[0, 1.32, 0]}>
                  <sphereGeometry args={[0.12, 10, 10]} />
                  <meshStandardMaterial
                    color="#fff2cb"
                    emissive="#f5bd58"
                    emissiveIntensity={1.75}
                  />
                </mesh>
              )}
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* Sculpted Galilean Fishing Boat with Billowing Cream Sail */}
      <group ref={boatRef} position={[4.1, 0, -7.2]} rotation={[0, 0.28, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[1.65, 0.56, 4.4]} />
          <meshStandardMaterial map={walnutTex} color="#5c3b23" roughness={0.78} />
        </mesh>
        {/* Bow & Stern Tapered Wood Prods */}
        <mesh position={[0, 0.28, 2.35]} rotation={[0.45, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.5, 0.7]} />
          <meshStandardMaterial map={walnutTex} color="#4f321e" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.28, -2.35]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.5, 0.7]} />
          <meshStandardMaterial map={walnutTex} color="#4f321e" roughness={0.8} />
        </mesh>
        {/* Inner Rowing Bench Thwarts */}
        {[-0.9, 0.2, 1.2].map((tz) => (
          <mesh key={tz} position={[0, 0.36, tz]}>
            <boxGeometry args={[1.45, 0.08, 0.34]} />
            <meshStandardMaterial color="#7d583b" roughness={0.82} />
          </mesh>
        ))}
        {/* Mast, Yardarm & Cream Canvas Sail */}
        <mesh position={[0, 1.75, 0.1]}>
          <cylinderGeometry args={[0.065, 0.09, 3.4, 8]} />
          <meshStandardMaterial color="#422a19" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.85, 0.2]} rotation={[0, 0, Math.PI / 2 - 0.18]}>
          <cylinderGeometry args={[0.04, 0.04, 2.5, 8]} />
          <meshStandardMaterial color="#4e331f" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.0, 0.42]} rotation={[0.08, 0.08, 0]}>
          <planeGeometry args={[2.1, 1.65]} />
          <meshStandardMaterial color="#f5ebd8" side={THREE.DoubleSide} roughness={0.82} />
        </mesh>
        {/* Warm Brass Stern Lantern */}
        <mesh position={[0, 0.85, 2.3]}>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial color="#fff0c6" emissive="#f5b84c" emissiveIntensity={1.65} />
        </mesh>
      </group>

      {/* Interactive Gospel Marker at the End of the Pier */}
      <group position={[0, 0.3, -9.8]}>
        <CuboidCollider args={[0.45, 0.6, 0.35]} position={[0, 0.6, 0]} />
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[0.88, 1.12, 0.42]} />
          <meshStandardMaterial color="#d2c3a7" roughness={0.62} />
        </mesh>
        <Interactable
          position={[0, 0.82, 0.22]}
          target={{
            id: 'galilee-gospel-marker',
            type: 'world_plaque',
            title: 'Peace, Be Still — Sea of Galilee',
            prompt: 'Press E to Read Mark 4',
            subtitle: 'Mark 4:35–41 · Teaching from the Boat',
            priority: 4,
          }}
          onInteract={() => openBookReader('Mark', 4, 35)}
        >
          <mesh>
            <planeGeometry args={[0.74, 0.38]} />
            <meshStandardMaterial map={markSignTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* Grounded Carved Stone Context Monument (replaces floating brown box!) */}
      <group position={[-7.8, 0, 5.2]} rotation={[0, 0.45, 0]}>
        <CuboidCollider args={[0.5, 0.75, 0.4]} position={[0, 0.75, 0]} />
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.2, 0.76]} />
          <meshStandardMaterial color="#cbbba0" roughness={0.64} />
        </mesh>
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.86, 1.24, 0.46]} />
          <meshStandardMaterial color="#dfd2b8" roughness={0.56} />
        </mesh>
        <Interactable
          position={[0, 1.0, 0.245]}
          target={{
            id: 'galilee-call-plaque',
            type: 'world_plaque',
            title: 'Follow Me — Calling by the Sea',
            prompt: 'Press E to Read Scripture Context',
            subtitle: 'Matthew 4:18–19',
            priority: 3,
          }}
          onInteract={() =>
            openPlaque({
              title: 'By the Sea of Galilee',
              reference: 'Matthew 4:18–19',
              body: 'And Jesus, walking by the sea of Galilee, saw two brethren, Simon called Peter, and Andrew his brother, casting a net into the sea: for they were fishers. And he saith unto them, Follow me, and I will make you fishers of men.',
            })
          }
        >
          <mesh>
            <planeGeometry args={[0.72, 0.36]} />
            <meshStandardMaterial map={callSignTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* Stone Context Monument — The Miraculous Catch (Luke 5:1–11) */}
      <group position={[6.9, 0, 0.9]} rotation={[0, -0.55, 0]}>
        <CuboidCollider args={[0.5, 0.75, 0.4]} position={[0, 0.75, 0]} />
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.2, 0.76]} />
          <meshStandardMaterial color="#cbbba0" roughness={0.64} />
        </mesh>
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.86, 1.24, 0.46]} />
          <meshStandardMaterial color="#dfd2b8" roughness={0.56} />
        </mesh>
        <Interactable
          position={[0, 1.0, 0.245]}
          target={{
            id: 'galilee-miracle-plaque',
            type: 'world_plaque',
            title: 'The Miraculous Catch of Fish',
            prompt: 'Press E to Read Luke 5:4–7',
            subtitle: 'Luke 5:1–11 · Launch Out Into the Deep',
            priority: 3,
          }}
          onInteract={() => openBookReader('Luke', 5, 4)}
        >
          <mesh>
            <planeGeometry args={[0.72, 0.36]} />
            <meshStandardMaterial map={miracleSignTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* Stone Context Monument — Sermon on the Mount (Matt 5:1–12) */}
      <group position={[-10.4, 0, 9.9]} rotation={[0, 0.62, 0]}>
        <CuboidCollider args={[0.5, 0.75, 0.4]} position={[0, 0.75, 0]} />
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.2, 0.76]} />
          <meshStandardMaterial color="#cbbba0" roughness={0.64} />
        </mesh>
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.86, 1.24, 0.46]} />
          <meshStandardMaterial color="#dfd2b8" roughness={0.56} />
        </mesh>
        <Interactable
          position={[0, 1.0, 0.245]}
          target={{
            id: 'galilee-sermon-plaque',
            type: 'world_plaque',
            title: 'The Sermon on the Mount',
            prompt: 'Press E to Read Matthew 5:1–12',
            subtitle: 'The Beatitudes · Matthew 5',
            priority: 3,
          }}
          onInteract={() => openBookReader('Matt', 5, 1)}
        >
          <mesh>
            <planeGeometry args={[0.72, 0.36]} />
            <meshStandardMaterial map={sermonSignTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* 4 RIGHT-SIDE-UP GOSPEL PEDESTAL BOOKS ON THE SHORE PLAZA */}
      {GOSPEL_PEDESTALS.map((gp) => {
        const meta = BOOK_BY_OSIS[gp.osis];
        const isPickedUp = reachingId === gp.id;
        const isTargeted = interactTargetId === gp.id;
        const coverTex = getBookCoverTexture(
          meta?.name ?? gp.osis,
          gp.osis,
          meta?.color ?? '#27445d',
          true,
          {
            testament: meta?.testament,
            category: meta?.category,
            chapters: meta?.chapters,
            selectedChapter: 1,
            description: meta?.description,
          },
        );
        const worldPos: [number, number, number] = [gp.pos[0], 1.25, gp.pos[2]];
        return (
          <group key={gp.id} position={gp.pos} rotation={[0, gp.ry, 0]}>
            <CuboidCollider args={[0.42, 0.55, 0.42]} position={[0, 0.55, 0]} />
            <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88, 0.14, 0.88]} />
              <meshStandardMaterial color="#d8cbb2" roughness={0.44} />
            </mesh>
            <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.52, 0.92, 0.52]} />
              <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.09, 0]} castShadow>
              <boxGeometry args={[0.78, 0.09, 0.7]} />
              <meshStandardMaterial color="#b38b43" metalness={0.68} roughness={0.28} />
            </mesh>
            <Interactable
              position={[0, 1.25, 0]}
              target={{
                id: gp.id,
                type: 'book',
                title: meta?.name ?? gp.osis,
                prompt: `Press E to Reach ${meta?.name ?? gp.osis}`,
                subtitle: `New Testament · ${gp.subtitle}`,
                priority: 4,
                osis: gp.osis,
                chapter: 1,
                worldPos,
                worldRotationY: gp.ry,
                bookColor: meta?.color ?? '#27445d',
                bookKind: 'pedestal',
              }}
              onInteract={() =>
                interactWithWorldBook({
                  id: gp.id,
                  osis: gp.osis,
                  bookName: meta?.name ?? gp.osis,
                  color: meta?.color ?? '#27445d',
                  chapter: 1,
                  worldPos,
                  rotationY: gp.ry,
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
              <group rotation={[0.22, 0, 0]} visible={!isPickedUp}>
                <mesh castShadow>
                  <boxGeometry args={[0.42, 0.085, 0.54]} />
                  <meshStandardMaterial color={meta?.color ?? '#27445d'} roughness={0.46} />
                </mesh>
                <mesh position={[0, 0.044, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.415, 0.535]} />
                  <meshStandardMaterial
                    map={coverTex}
                    emissive={isTargeted ? '#efc66e' : '#6c5222'}
                    emissiveIntensity={isTargeted ? 0.25 : 0.06}
                    roughness={0.4}
                  />
                </mesh>
                <mesh position={[-0.208, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.044, 0.044, 0.535, 10]} />
                  <meshStandardMaterial color={meta?.color ?? '#27445d'} roughness={0.44} />
                </mesh>
                <mesh position={[0.016, 0, 0]}>
                  <boxGeometry args={[0.385, 0.064, 0.5]} />
                  <meshStandardMaterial map={paperTex} roughness={0.7} />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.66, 0.4, 0.72]} />
                  <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                </mesh>
              </group>
            </Interactable>
          </group>
        );
      })}

      {/* Sculpted Mediterranean Olive & Cypress Trees */}
      {SHORE_TREES.map((t, i) => (
        <group key={i} position={t.pos} scale={t.sc}>
          <CylinderCollider args={[1.5, 0.32]} position={[0, 1.5, 0]} />
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 2.7, 9]} />
            <meshStandardMaterial map={barkTex} color="#6b4d34" roughness={0.92} />
          </mesh>
          {t.cypress ? (
            <>
              <mesh position={[0, 3.0, 0]} castShadow>
                <coneGeometry args={[1.05, 2.3, 9]} />
                <meshStandardMaterial map={leafTex} color="#31592c" roughness={0.82} />
              </mesh>
              <mesh position={[0, 4.6, 0]} castShadow>
                <coneGeometry args={[0.78, 2.0, 9]} />
                <meshStandardMaterial map={leafTex} color="#447238" roughness={0.82} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 3.4, 0]} scale={[1.55, 0.98, 1.5]} castShadow>
                <icosahedronGeometry args={[0.92, 1]} />
                <meshStandardMaterial map={leafTex} color="#547f3d" roughness={0.8} />
              </mesh>
              <mesh position={[0.95, 3.0, -0.4]} scale={[1.15, 0.8, 1.1]} castShadow>
                <icosahedronGeometry args={[0.9, 1]} />
                <meshStandardMaterial map={leafTex} color="#446b32" roughness={0.8} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Soft Morning Sea Mist Particles */}
      <points ref={mistRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[mistPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4d8"
          size={0.075}
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </points>

      {/* Return Portal */}
      <ReturnPortalArch id="galilee-return-portal" position={[0, 0, 15.5]} />
    </>
  );
};

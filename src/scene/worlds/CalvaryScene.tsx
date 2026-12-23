import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CuboidCollider, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { BOOK_BY_OSIS } from '../../data/bibleBooks';
import { TRANSLATION_EDITIONS } from '../../data/shelfVolumes';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { interactWithWorldBook } from '../../utils/bookInteraction';
import { Interactable } from '../InteractableContext';
import {
  getBookCoverTexture,
  getEdenBarkTexture,
  getEdenFlagstoneTexture,
  getEdenLeafTexture,
  getPaperEdgesTexture,
  getSignageTexture,
  getWalnutWoodTexture,
} from '../proceduralTextures';
import { ReturnPortalArch } from './ReturnPortalArch';

const CALVARY_SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CALVARY_SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);

    // Reverent twilight-to-dawn gradient behind the hill of Calvary
    vec3 horizon = vec3(0.92, 0.62, 0.36);
    vec3 midSky = vec3(0.42, 0.34, 0.46);
    vec3 zenith = vec3(0.14, 0.17, 0.30);

    vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.30, h));
    col = mix(col, zenith, smoothstep(0.24, 0.88, h));

    // Break of morning light over the horizon behind the crosses
    vec3 sunDir = normalize(vec3(0.0, 0.20, -0.98));
    float sd = max(dot(dir, sunDir), 0.0);
    col += vec3(1.0, 0.82, 0.50) * pow(sd, 10.0) * 0.48;
    col += vec3(1.0, 0.96, 0.84) * pow(sd, 140.0) * 0.72;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const CalvarySkyDome: React.FC = () => (
  <mesh scale={[96, 96, 96]}>
    <sphereGeometry args={[1, 32, 20]} />
    <shaderMaterial
      side={THREE.BackSide}
      depthWrite={false}
      vertexShader={CALVARY_SKY_VERT}
      fragmentShader={CALVARY_SKY_FRAG}
    />
  </mesh>
);

const TimberCross: React.FC<{
  position: [number, number, number];
  height: number;
  armWidth: number;
  rotationY?: number;
  barkTex: THREE.CanvasTexture;
}> = ({ position, height, armWidth, rotationY = 0, barkTex }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <CylinderCollider args={[height * 0.5, 0.25]} position={[0, height * 0.5, 0]} />
    {/* Vertical rough-hewn cedar beam */}
    <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.26, height, 0.26]} />
      <meshStandardMaterial map={barkTex} color="#4d321f" roughness={0.92} />
    </mesh>
    {/* Horizontal crossbeam */}
    <mesh position={[0, height * 0.74, 0]} castShadow receiveShadow>
      <boxGeometry args={[armWidth, 0.22, 0.24]} />
      <meshStandardMaterial map={barkTex} color="#543723" roughness={0.92} />
    </mesh>
    {/* Iron spike/rope binding accent */}
    <mesh position={[0, height * 0.74, 0]}>
      <boxGeometry args={[0.3, 0.26, 0.28]} />
      <meshStandardMaterial color="#332216" roughness={0.85} />
    </mesh>
  </group>
);

const OLIVE_TREES: Array<[number, number, number]> = [
  [-11.5, 5.5, 1.05],
  [11.2, 5.0, 1.12],
  [-14.2, -1.5, 1.18],
  [14.0, -2.0, 1.08],
  [-9.8, 12.2, 1.0],
  [9.8, 12.0, 1.05],
];

const GOSPEL_PEDESTALS: Array<{
  id: string;
  osis: string;
  chapter: number;
  verse: number;
  pos: [number, number, number];
  ry: number;
  subtitle: string;
}> = [
  { id: 'calvary-matt', osis: 'Matt', chapter: 27, verse: 35, pos: [-5.6, 0, 5.4], ry: 0.45, subtitle: 'Matthew 27–28' },
  { id: 'calvary-mark', osis: 'Mark', chapter: 15, verse: 24, pos: [-2.8, 0, 6.2], ry: 0.2, subtitle: 'Mark 15–16' },
  { id: 'calvary-luke', osis: 'Luke', chapter: 23, verse: 33, pos: [2.8, 0, 6.2], ry: -0.2, subtitle: 'Luke 23–24' },
  { id: 'calvary-john', osis: 'John', chapter: 19, verse: 17, pos: [5.6, 0, 5.4], ry: -0.45, subtitle: 'John 19–20' },
];

export const CalvaryScene: React.FC = () => {
  const openPlaque = useGameStore((s) => s.openPlaque);
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const interactTargetId = useGameStore((s) => s.interactTarget?.id);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const motesRef = useRef<THREE.Points>(null);

  const barkTex = useMemo(() => getEdenBarkTexture(), []);
  const leafTex = useMemo(() => getEdenLeafTexture(), []);
  const flagstoneTex = useMemo(() => getEdenFlagstoneTexture(), []);
  const walnutTex = useMemo(() => getWalnutWoodTexture(), []);
  const paperTex = useMemo(() => getPaperEdgesTexture(), []);

  const crossPlaqueTex = useMemo(
    () => getSignageTexture('JOHN 19:30', 'It Is Finished'),
    [],
  );
  const tombPlaqueTex = useMemo(
    () => getSignageTexture('LUKE 24:6', 'He Is Not Here; He Is Risen'),
    [],
  );
  const isaiahPlaqueTex = useMemo(
    () => getSignageTexture('ISAIAH 53:5', 'Wounded For Our Transgressions'),
    [],
  );

  const motePositions = useMemo(() => {
    const count = 140;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = ((i * 19.7) % 36) - 18;
      arr[i * 3 + 1] = 0.8 + ((i * 6.3) % 9.5);
      arr[i * 3 + 2] = ((i * 23.1) % 36) - 18;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (motesRef.current) {
      motesRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.14;
    }
  });

  return (
    <>
      <color attach="background" args={['#5e4b4f']} />
      <fog attach="fog" args={['#8c6b56', 24, 78]} />

      <CalvarySkyDome />
      <Environment resolution={128} frames={1} environmentIntensity={0.48}>
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#ffdca0"
          position={[0, 12, -8]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#ffb870"
          position={[0, 4, -22]}
          scale={[24, 10, 1]}
        />
      </Environment>

      <hemisphereLight args={['#ffd9a8', '#3c3028', 0.78]} />
      <directionalLight
        position={[4, 14, -20]}
        intensity={1.75}
        color="#ffcf94"
        castShadow
      />
      <directionalLight position={[-10, 8, 14]} intensity={0.45} color="#b8c4db" />

      {/* Distant Judean Limestone Hills */}
      {[
        [-30, -38, 22, 11, '#4f433b'],
        [0, -46, 28, 13, '#463c36'],
        [30, -36, 22, 11.5, '#52453c'],
        [-40, -10, 18, 9, '#493e37'],
        [40, -10, 18, 9.5, '#4c4038'],
      ].map(([hx, hz, rx, h, col], i) => (
        <mesh
          key={i}
          position={[hx as number, -1.2, hz as number]}
          scale={[rx as number, h as number, rx as number]}
        >
          <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={col as string} roughness={0.96} />
        </mesh>
      ))}

      {/* Walkable Ground & Perimeter */}
      <CuboidCollider args={[24, 0.25, 24]} position={[0, -0.25, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[-22, 4, 0]} />
      <CuboidCollider args={[0.5, 4, 24]} position={[22, 4, 0]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, -22]} />
      <CuboidCollider args={[24, 4, 0.5]} position={[0, 4, 22]} />

      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[92, 92]} />
        <meshStandardMaterial map={flagstoneTex} color="#8f7d65" roughness={0.95} />
      </mesh>

      {/* Stone Path Leading Toward Golgotha & The Garden Tomb */}
      <mesh position={[0, 0.015, 6.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 19]} />
        <meshStandardMaterial map={flagstoneTex} color="#c7b69b" roughness={0.82} />
      </mesh>

      {/* Pathway Warm Oil Lanterns */}
      {[-2.2, 2.2].map((lx) => (
        <React.Fragment key={lx}>
          {[9.2, 4.4].map((lz) => (
            <group key={lz} position={[lx, 0, lz]}>
              <mesh position={[0, 0.12, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.2, 0.24, 8]} />
                <meshStandardMaterial color="#b3a288" roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.72, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.055, 1.0, 8]} />
                <meshStandardMaterial color="#8f6c3a" metalness={0.74} roughness={0.32} />
              </mesh>
              <mesh position={[0, 1.3, 0]}>
                <sphereGeometry args={[0.12, 10, 10]} />
                <meshStandardMaterial color="#fff0c4" emissive="#f5ae4a" emissiveIntensity={1.6} />
              </mesh>
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* =======================================================
          GOLGOTHA — THE HILL & THREE CROSSES (Reverent Center)
         ======================================================= */}
      <group position={[0, 0, -9.5]}>
        {/* Sculpted Stepped Limestone Mound */}
        <mesh position={[0, 0.9, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[5.8, 8.8, 1.8, 22]} />
          <meshStandardMaterial color="#8c7a62" roughness={0.94} />
        </mesh>
        <mesh position={[0, 2.15, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[3.8, 5.8, 1.0, 20]} />
          <meshStandardMaterial color="#9c8970" roughness={0.92} />
        </mesh>

        {/* Three Crosses silhouetted against the breaking dawn */}
        <TimberCross position={[0, 2.55, 0]} height={6.6} armWidth={3.6} barkTex={barkTex} />
        <TimberCross
          position={[-3.3, 1.85, 0.8]}
          height={5.2}
          armWidth={2.7}
          rotationY={0.22}
          barkTex={barkTex}
        />
        <TimberCross
          position={[3.3, 1.85, 0.8]}
          height={5.2}
          armWidth={2.7}
          rotationY={-0.22}
          barkTex={barkTex}
        />

        {/* Soft heavenly dawn rays descending behind the center cross */}
        <mesh position={[0, 5.8, -0.8]} rotation={[0.12, 0, 0]}>
          <cylinderGeometry args={[0.5, 4.6, 12.5, 16, 1, true]} />
          <meshBasicMaterial
            color="#ffe8b0"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Calvary Scripture Monument */}
      <group position={[0, 0, -0.8]}>
        <CuboidCollider args={[0.5, 0.65, 0.35]} position={[0, 0.65, 0]} />
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 1.2, 0.44]} />
          <meshStandardMaterial color="#b8a68a" roughness={0.68} />
        </mesh>
        <Interactable
          position={[0, 0.82, 0.24]}
          target={{
            id: 'calvary-cross-plaque',
            type: 'world_plaque',
            title: 'It Is Finished — Golgotha',
            prompt: 'Press E to Read John 19:30',
            subtitle: 'John 19:17–30 · The Crucifixion',
            priority: 4,
          }}
          onInteract={() => openBookReader('John', 19, 17)}
        >
          <mesh>
            <planeGeometry args={[0.88, 0.4]} />
            <meshStandardMaterial map={crossPlaqueTex} roughness={0.4} />
          </mesh>
        </Interactable>
      </group>

      {/* =======================================================
          GARDEN ROCK-CUT EMPTY TOMB (East Side, Radiant Dawn)
         ======================================================= */}
      <group position={[8.6, 0, -3.5]} rotation={[0, -0.78, 0]}>
        <CuboidCollider args={[2.8, 1.8, 2.0]} position={[0, 1.8, -0.8]} />
        {/* Carved Limestone Cliffside */}
        <mesh position={[0, 2.0, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 4.0, 2.6]} />
          <meshStandardMaterial color="#afa088" roughness={0.88} />
        </mesh>
        {/* Dark Arched Tomb Entrance with Warm Interior Resurrection Glow */}
        <mesh position={[0, 1.15, 0.14]}>
          <boxGeometry args={[1.95, 2.3, 0.18]} />
          <meshStandardMaterial
            color="#fff0c8"
            emissive="#f5c66c"
            emissiveIntensity={1.15}
            roughness={0.4}
          />
        </mesh>
        <pointLight position={[0, 1.4, 1.2]} intensity={2.4} distance={10} color="#ffe09e" />
        {/* Heavy Cylindrical Stone Rolled Aside */}
        <mesh
          position={[1.95, 0.95, 0.42]}
          rotation={[Math.PI / 2, 0, 0.18]}
          castShadow
        >
          <cylinderGeometry args={[0.98, 0.98, 0.42, 22]} />
          <meshStandardMaterial color="#9e8f77" roughness={0.84} />
        </mesh>
        {/* Empty Tomb Scripture Plaque */}
        <Interactable
          position={[-2.1, 1.05, 0.45]}
          target={{
            id: 'calvary-tomb-plaque',
            type: 'world_plaque',
            title: 'The Empty Tomb — He Is Risen',
            prompt: 'Press E to Read Luke 24:1–8',
            subtitle: 'Luke 24:6 · Resurrection Morning',
            priority: 4,
          }}
          onInteract={() => openBookReader('Luke', 24, 1)}
        >
          <mesh castShadow>
            <boxGeometry args={[0.95, 1.15, 0.35]} />
            <meshStandardMaterial color="#c9baa0" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.18, 0.19]}>
            <planeGeometry args={[0.82, 0.38]} />
            <meshStandardMaterial map={tombPlaqueTex} roughness={0.38} />
          </mesh>
        </Interactable>
      </group>

      {/* Isaiah 53 Prophecy Monument (West Side) */}
      <group position={[-7.8, 0, -2.5]} rotation={[0, 0.72, 0]}>
        <CuboidCollider args={[0.55, 0.7, 0.35]} position={[0, 0.7, 0]} />
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[1.0, 1.4, 0.44]} />
          <meshStandardMaterial color="#c9baa0" roughness={0.66} />
        </mesh>
        <Interactable
          position={[0, 0.92, 0.24]}
          target={{
            id: 'calvary-isaiah-plaque',
            type: 'world_plaque',
            title: 'The Suffering Servant Prophecy',
            prompt: 'Press E to Read Isaiah 53',
            subtitle: 'Isaiah 53:5 · Foretold Centuries Before',
            priority: 4,
          }}
          onInteract={() =>
            openPlaque({
              title: 'Isaiah 53:5',
              reference: 'Isaiah 53:5 (KJV)',
              body: 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.',
            })
          }
        >
          <mesh>
            <planeGeometry args={[0.86, 0.38]} />
            <meshStandardMaterial map={isaiahPlaqueTex} roughness={0.4} />
          </mesh>
        </Interactable>
      </group>

      {/* 4 Gospel Passion & Resurrection Pedestals (Right-Side-Up) */}
      {GOSPEL_PEDESTALS.map((gp) => {
        const meta = BOOK_BY_OSIS[gp.osis];
        const isPickedUp = reachingId === gp.id;
        const isTargeted = interactTargetId === gp.id;
        const coverTex = getBookCoverTexture(
          meta?.name ?? gp.osis,
          gp.osis,
          meta?.color ?? '#6a3822',
          true,
          {
            testament: meta?.testament,
            category: meta?.category,
            chapters: meta?.chapters,
            selectedChapter: gp.chapter,
            description: meta?.description,
          },
        );
        const worldPos: [number, number, number] = [gp.pos[0], 1.16, gp.pos[2]];
        return (
          <group key={gp.id} position={gp.pos} rotation={[0, gp.ry, 0]}>
            <CuboidCollider args={[0.42, 0.55, 0.42]} position={[0, 0.55, 0]} />
            <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88, 0.14, 0.88]} />
              <meshStandardMaterial color="#cbbba0" roughness={0.46} />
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
              position={[0, 1.16, 0]}
              target={{
                id: gp.id,
                type: 'book',
                title: `${meta?.name ?? gp.osis} ${gp.chapter}`,
                prompt: `Press E to Reach ${meta?.name ?? gp.osis} ${gp.chapter}`,
                subtitle: gp.subtitle,
                priority: 4,
                osis: gp.osis,
                chapter: gp.chapter,
                worldPos,
                worldRotationY: gp.ry,
                bookColor: meta?.color ?? '#6a3822',
                bookKind: 'pedestal',
              }}
              onInteract={() =>
                interactWithWorldBook({
                  id: gp.id,
                  osis: gp.osis,
                  bookName: meta?.name ?? gp.osis,
                  color: meta?.color ?? '#6a3822',
                  chapter: gp.chapter,
                  verse: gp.verse,
                  worldPos,
                  rotationY: gp.ry,
                  kind: 'pedestal',
                })
              }
            >
              <group rotation={[0.36, 0, 0]} visible={!isPickedUp}>
                <mesh castShadow>
                  <boxGeometry args={[0.42, 0.085, 0.54]} />
                  <meshStandardMaterial color={meta?.color ?? '#6a3822'} roughness={0.46} />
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
                  <meshStandardMaterial color={meta?.color ?? '#6a3822'} roughness={0.44} />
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

      {/* 5 Translations Shelf for John 19 (All Public-Domain Editions) */}
      <group position={[0, 0, 10.6]} rotation={[0, Math.PI, 0]}>
        <CuboidCollider args={[1.8, 0.65, 0.42]} position={[0, 0.65, 0]} />
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[3.4, 1.12, 0.64]} />
          <meshStandardMaterial map={walnutTex} color="#3a2518" roughness={0.5} />
        </mesh>
        {TRANSLATION_EDITIONS.map((ed, idx) => {
          const lx = -1.12 + idx * 0.56;
          const id = `calvary-tr:${ed.slug}`;
          const tx = getSignageTexture(ed.short, 'JOHN 19');
          return (
            <Interactable
              key={id}
              position={[lx, 1.28, 0]}
              target={{
                id,
                type: 'book',
                title: `John 19 (${ed.short})`,
                prompt: `Press E to Read John 19 (${ed.short})`,
                subtitle: ed.name,
                priority: 4,
                osis: 'John',
                chapter: 19,
                translation: ed.slug,
              }}
              onInteract={() => openBookReader('John', 19, 17, ed.slug)}
            >
              <group>
                <mesh castShadow>
                  <boxGeometry args={[0.42, 0.28, 0.1]} />
                  <meshStandardMaterial color={ed.badgeColor} roughness={0.44} />
                </mesh>
                <mesh position={[0, 0, 0.055]}>
                  <planeGeometry args={[0.38, 0.22]} />
                  <meshStandardMaterial map={tx} roughness={0.38} />
                </mesh>
              </group>
            </Interactable>
          );
        })}
      </group>

      {/* Ancient Olive Trees Surrounding the Sanctuary */}
      {OLIVE_TREES.map(([tx, tz, sc], i) => (
        <group key={i} position={[tx, 0, tz]} scale={sc}>
          <CylinderCollider args={[1.4, 0.34]} position={[0, 1.4, 0]} />
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.36, 2.8, 9]} />
            <meshStandardMaterial map={barkTex} color="#5e432e" roughness={0.93} />
          </mesh>
          <mesh position={[0, 3.4, 0]} scale={[1.6, 0.96, 1.5]} castShadow>
            <icosahedronGeometry args={[0.92, 1]} />
            <meshStandardMaterial map={leafTex} color="#4e6b3f" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Soft Floating Warm Motes */}
      <points ref={motesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[motePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffe6ad"
          size={0.07}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>

      {/* Return Portal */}
      <ReturnPortalArch id="calvary-return-portal" position={[0, 0, 16.5]} />
    </>
  );
};

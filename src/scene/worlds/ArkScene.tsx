import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { BOOK_BY_OSIS } from '../../data/bibleBooks';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { interactWithWorldBook } from '../../utils/bookInteraction';
import { Interactable } from '../InteractableContext';
import {
  getBookCoverTexture,
  getEdenWaterTexture,
  getEdenMeadowTexture,
  getSignageTexture,
  getWalnutWoodTexture,
} from '../proceduralTextures';
import { ReturnPortalArch } from './ReturnPortalArch';

// =========================================================================
// POST-FLOOD DAWN SKY — slate zenith clearing to molten gold at the horizon
// =========================================================================

const ARK_SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ARK_SKY_FRAGMENT = /* glsl */ `
  varying vec3 vWorldPos;
  uniform float uTime;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 horizon = vec3(0.99, 0.78, 0.48);
    vec3 midSky = vec3(0.62, 0.68, 0.76);
    vec3 zenith = vec3(0.23, 0.30, 0.44);

    vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.30, h));
    col = mix(col, zenith, smoothstep(0.26, 0.92, h));

    // Breaking dawn sun low over the ark (north, -Z)
    vec3 sunDir = normalize(vec3(0.18, 0.16, -0.97));
    float sunDot = max(dot(dir, sunDir), 0.0);
    col += vec3(1.0, 0.82, 0.52) * pow(sunDot, 10.0) * 0.55;
    col += vec3(1.0, 0.93, 0.78) * pow(sunDot, 160.0) * 1.1;

    // Slow drifting storm-break cloud bands
    float band = sin(dir.x * 9.0 + uTime * 0.05) * sin(dir.z * 7.0 - uTime * 0.04);
    float clouds = smoothstep(0.55, 0.95, band) * smoothstep(0.75, 0.15, h);
    col = mix(col, vec3(0.86, 0.83, 0.80), clouds * 0.35);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const ArkSkyDome: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });
  return (
    <mesh scale={[110, 110, 110]}>
      <sphereGeometry args={[1, 32, 20]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        vertexShader={ARK_SKY_VERTEX}
        fragmentShader={ARK_SKY_FRAGMENT}
        uniforms={{ uTime: { value: 0 } }}
      />
    </mesh>
  );
};

// =========================================================================
// THE GREAT ARK — gopher-wood hull, deck house, glowing windows, prow & stern
// =========================================================================

const ArkVessel: React.FC<{ woodTex: THREE.Texture }> = ({ woodTex }) => {
  const bobRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (bobRef.current) {
      bobRef.current.position.y = Math.sin(t * 0.7) * 0.14;
      bobRef.current.rotation.z = Math.sin(t * 0.55) * 0.012;
      bobRef.current.rotation.x = Math.sin(t * 0.42 + 1.3) * 0.008;
    }
  });

  const wood = '#6b4a2c';
  const woodDark = '#4e3420';
  const trim = '#8a6529';

  return (
    <group position={[0, 0.32, -14]}>
      {/* Static hull collider (visual bob is decoupled so physics stays stable) */}
      <CuboidCollider args={[9.6, 2.2, 4.0]} position={[0, 1.9, 0]} />
      <CuboidCollider args={[5.6, 3.4, 2.7]} position={[0, 5.4, 0]} />

      <group ref={bobRef}>
        {/* Main Hull — long gopher-wood body */}
        <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[18.4, 2.5, 6.6]} />
          <meshStandardMaterial map={woodTex} color={wood} roughness={0.72} />
        </mesh>
        {/* Upper strake — slightly wider sheer line */}
        <mesh position={[0, 2.95, 0]} castShadow>
          <boxGeometry args={[18.0, 0.42, 7.1]} />
          <meshStandardMaterial map={woodTex} color="#7d5a38" roughness={0.7} />
        </mesh>
        {/* Keel shadow line */}
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[17.6, 0.5, 5.6]} />
          <meshStandardMaterial color={woodDark} roughness={0.8} />
        </mesh>

        {/* Prow — tapered bow rising toward the bow wave */}
        <mesh position={[10.4, 1.9, 0]} rotation={[0, 0, -Math.PI / 2.6]} castShadow>
          <coneGeometry args={[3.4, 5.2, 4]} />
          <meshStandardMaterial map={woodTex} color="#75542f" roughness={0.7} />
        </mesh>
        <mesh position={[10.9, 3.5, 0]} rotation={[0, 0, -Math.PI / 2.6]} castShadow>
          <coneGeometry args={[1.5, 2.4, 4]} />
          <meshStandardMaterial color={trim} metalness={0.55} roughness={0.4} />
        </mesh>
        {/* Stern castle */}
        <mesh position={[-9.6, 1.9, 0]} rotation={[0, 0, Math.PI / 2.6]} castShadow>
          <coneGeometry args={[3.0, 4.2, 4]} />
          <meshStandardMaterial map={woodTex} color="#75542f" roughness={0.7} />
        </mesh>

        {/* Deck planking strips */}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[-8 + i * 2, 3.22, 0]}>
            <boxGeometry args={[0.14, 0.06, 6.9]} />
            <meshStandardMaterial color="#5d3f24" roughness={0.85} />
          </mesh>
        ))}

        {/* Deck railing — posts + double rails along both sides */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[0, 3.95, side * 3.45]} castShadow>
              <boxGeometry args={[17.6, 0.14, 0.14]} />
              <meshStandardMaterial color={woodDark} roughness={0.75} />
            </mesh>
            <mesh position={[0, 3.55, side * 3.45]}>
              <boxGeometry args={[17.6, 0.1, 0.1]} />
              <meshStandardMaterial color={woodDark} roughness={0.75} />
            </mesh>
            {Array.from({ length: 10 }).map((_, i) => (
              <mesh
                key={i}
                position={[-8.1 + i * 1.8, 3.6, side * 3.45]}
                castShadow
              >
                <boxGeometry args={[0.12, 0.75, 0.12]} />
                <meshStandardMaterial color="#6b4a2c" roughness={0.78} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Deck House — the multi-room cabin */}
        <mesh position={[0, 5.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 3.3, 5.0]} />
          <meshStandardMaterial map={woodTex} color="#7a5533" roughness={0.72} />
        </mesh>
        {/* Sloped shingle roof — two angled planes meeting at ridge */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[0, 7.35, side * 1.45]}
            rotation={[side * 0.62, 0, 0]}
            castShadow
          >
            <boxGeometry args={[11.0, 0.22, 3.6]} />
            <meshStandardMaterial color="#4c3a28" roughness={0.8} />
          </mesh>
        ))}
        {/* Roof ridge beam */}
        <mesh position={[0, 7.78, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 10.8, 10]} />
          <meshStandardMaterial color={woodDark} roughness={0.75} />
        </mesh>
        {/* Roof end caps */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 5.35, 6.6, 0]} castShadow>
            <boxGeometry args={[0.3, 2.4, 4.6]} />
            <meshStandardMaterial map={woodTex} color="#6b4a2c" roughness={0.75} />
          </mesh>
        ))}

        {/* Glowing cabin windows — warm light from within */}
        {[-2.6, 0, 2.6].map((wx) => (
          <mesh key={wx} position={[wx, 5.6, 2.52]}>
            <planeGeometry args={[0.85, 1.15]} />
            <meshStandardMaterial
              color="#ffcf8a"
              emissive="#ffb45e"
              emissiveIntensity={1.7}
              roughness={0.4}
            />
          </mesh>
        ))}
        {/* North face windows */}
        {[-1.8, 1.8].map((wx) => (
          <mesh key={wx} position={[wx, 5.6, -2.52]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.85, 1.15]} />
            <meshStandardMaterial
              color="#ffcf8a"
              emissive="#ffb45e"
              emissiveIntensity={1.4}
              roughness={0.4}
            />
          </mesh>
        ))}
        {/* West gable window */}
        <mesh position={[-5.32, 5.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.9, 1.1]} />
          <meshStandardMaterial
            color="#ffcf8a"
            emissive="#ffb45e"
            emissiveIntensity={1.3}
            roughness={0.4}
          />
        </mesh>

        {/* The Door — great gangway entrance on the south face (z+ side) */}
        <group position={[0, 4.6, 2.52]}>
          <mesh>
            <boxGeometry args={[1.7, 2.3, 0.16]} />
            <meshStandardMaterial color="#3a2412" roughness={0.85} />
          </mesh>
          {/* Door frame */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.95, 0, 0.06]}>
              <boxGeometry args={[0.28, 2.5, 0.22]} />
              <meshStandardMaterial color={trim} metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 1.28, 0.06]}>
            <boxGeometry args={[2.2, 0.3, 0.22]} />
            <meshStandardMaterial color={trim} metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Golden door knocker */}
          <mesh position={[0, -0.2, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.035, 8, 18]} />
            <meshStandardMaterial color="#e8c268" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>

        {/* Brass portholes along the hull */}
        {[-6, -3, 0, 3, 6].map((px) =>
          [-1, 1].map((side) => (
            <mesh
              key={`${px}-${side}`}
              position={[px, 1.7, side * 3.32]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.3, 0.3, 0.1, 14]} />
              <meshStandardMaterial color="#caa64f" metalness={0.75} roughness={0.3} />
            </mesh>
          )),
        )}

        {/* Cargo deck cargo — stacked supplies & beasts visible above the gunwale */}
        {[
          [-7.5, 3.4, -1.8, 1.4],
          [-6.6, 3.4, -1.6, 1.1],
          [7.2, 3.4, 1.9, 1.3],
          [6.2, 3.4, 1.7, 1.0],
          [-2.5, 3.4, 2.4, 1.2],
        ].map(([cx, cy, cz, s], i) => (
          <mesh key={i} position={[cx, cy + s * 0.28, cz]} castShadow>
            <boxGeometry args={[s, s * 0.55, s * 0.8]} />
            <meshStandardMaterial map={woodTex} color="#5d3f24" roughness={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// =========================================================================
// COVENANT RAINBOW — seven translucent arcs set in the clearing sky
// =========================================================================

const RAINBOW_COLORS = [
  '#ff5a4e',
  '#ff9d45',
  '#f7d34c',
  '#7bc96f',
  '#5aa7e8',
  '#9d7bea',
  '#e86ba8',
];

const CovenantRainbow: React.FC = () => (
  <group position={[0, 7.5, -37]} rotation={[0, 0.06, 0]}>
    {RAINBOW_COLORS.map((c, i) => (
      <mesh key={c} position={[0, 0, i * 0.06]}>
        <torusGeometry args={[13.5 - i * 1.05, 0.42, 10, 48, Math.PI]} />
        <meshBasicMaterial
          color={c}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    ))}
    {/* Soft inner glow disc */}
    <mesh position={[0, 0, -0.4]}>
      <circleGeometry args={[6.5, 32, 0, Math.PI]} />
      <meshBasicMaterial
        color="#ffe9c4"
        transparent
        opacity={0.08}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  </group>
);

// =========================================================================
// THE RETURNING DOVE — circles the ark and dips low over the gangway
// =========================================================================

const Dove: React.FC = () => {
  const doveRef = useRef<THREE.Group>(null);
  const wingLRef = useRef<THREE.Mesh>(null);
  const wingRRef = useRef<THREE.Mesh>(null);
  const openBookReader = useBibleStore((s) => s.openBookReader);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const a = t * 0.42;
    if (doveRef.current) {
      // Elliptical orbit around the ark; dips low on the south pass over the dock
      const x = Math.cos(a) * 5.4;
      const z = -13.4 + Math.sin(a) * 3.6;
      const y = 3.6 + (Math.sin(a * 2.0) + 1) * 2.4;
      doveRef.current.position.set(x, y, z);
      doveRef.current.rotation.y = -a + Math.PI / 2;
      doveRef.current.rotation.z = Math.cos(a) * 0.28;
    }
    const flap = Math.sin(t * 9) * 0.65;
    if (wingLRef.current) wingLRef.current.rotation.z = 0.25 + flap;
    if (wingRRef.current) wingRRef.current.rotation.z = -0.25 - flap;
  });

  return (
    <group ref={doveRef} position={[0, 3.6, -10]}>
      <Interactable
        position={[0, 0, 0]}
        target={{
          id: 'ark-dove',
          type: 'world_plaque',
          title: 'The Dove & the Olive Leaf',
          prompt: 'Press E to Read Genesis 8:8–12',
          subtitle: 'The Sign of Re-Creation',
          priority: 4,
        }}
        onInteract={() => openBookReader('Gen', 8, 8)}
      >
        {/* Generous invisible hit sphere so the small bird is easy to target */}
        <mesh>
          <sphereGeometry args={[0.85, 10, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {/* Body */}
        <mesh scale={[0.8, 0.75, 1.5]} castShadow>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color="#f8f4ea" roughness={0.85} />
        </mesh>
        {/* Head & beak */}
        <mesh position={[0, 0.16, 0.32]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#f8f4ea" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.15, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.035, 0.12, 8]} />
          <meshStandardMaterial color="#e0a04e" roughness={0.7} />
        </mesh>
        {/* Tail */}
        <mesh position={[0, 0.05, -0.38]} rotation={[-0.5, 0, 0]}>
          <boxGeometry args={[0.16, 0.03, 0.28]} />
          <meshStandardMaterial color="#e8e2d2" roughness={0.9} />
        </mesh>
        {/* Olive branch in beak */}
        <mesh position={[0.09, 0.14, 0.5]} rotation={[0.4, 0, 0.6]}>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
          <meshStandardMaterial color="#7ba05b" roughness={0.8} />
        </mesh>
        {/* Wings */}
        <mesh ref={wingLRef} position={[-0.26, 0.08, 0]}>
          <boxGeometry args={[0.55, 0.03, 0.3]} />
          <meshStandardMaterial color="#efe9db" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={wingRRef} position={[0.26, 0.08, 0]}>
          <boxGeometry args={[0.55, 0.03, 0.3]} />
          <meshStandardMaterial color="#efe9db" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </Interactable>
    </group>
  );
};

// =========================================================================
// STYLIZED ANIMAL PAIRS — "two of every sort" (Gen 7:2–3)
// =========================================================================

const Elephant: React.FC<{ position: [number, number, number]; rotationY: number }> = ({
  position,
  rotationY,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Body */}
    <mesh position={[0, 1.15, 0]} castShadow>
      <boxGeometry args={[1.5, 1.15, 2.1]} />
      <meshStandardMaterial color="#8d9299" roughness={0.85} />
    </mesh>
    {/* Head */}
    <mesh position={[0, 1.55, 1.15]} castShadow>
      <boxGeometry args={[0.75, 0.85, 0.95]} />
      <meshStandardMaterial color="#8d9299" roughness={0.85} />
    </mesh>
    {/* Ears */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.45, 1.6, 1.1]} rotation={[0, 0, s * 0.15]}>
        <boxGeometry args={[0.08, 0.7, 0.55]} />
        <meshStandardMaterial color="#7c8188" roughness={0.9} />
      </mesh>
    ))}
    {/* Trunk — two angled segments */}
    <mesh position={[0, 1.25, 1.85]} rotation={[0.5, 0, 0]}>
      <cylinderGeometry args={[0.11, 0.16, 1.0, 8]} />
      <meshStandardMaterial color="#8d9299" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.75, 2.2]} rotation={[0.9, 0, 0]}>
      <cylinderGeometry args={[0.07, 0.11, 0.8, 8]} />
      <meshStandardMaterial color="#8d9299" roughness={0.85} />
    </mesh>
    {/* Legs */}
    {[
      [-0.55, 0.75],
      [0.55, 0.75],
      [-0.55, -0.75],
      [0.55, -0.75],
    ].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.45, lz]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.95, 8]} />
        <meshStandardMaterial color="#7c8188" roughness={0.9} />
      </mesh>
    ))}
    {/* Tail */}
    <mesh position={[0, 1.2, -1.15]} rotation={[0.4, 0, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.7, 6]} />
      <meshStandardMaterial color="#7c8188" roughness={0.9} />
    </mesh>
  </group>
);

const Giraffe: React.FC<{ position: [number, number, number]; rotationY: number }> = ({
  position,
  rotationY,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Legs */}
    {[
      [-0.28, 0.5],
      [0.28, 0.5],
      [-0.28, -0.5],
      [0.28, -0.5],
    ].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.85, lz]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 1.7, 7]} />
        <meshStandardMaterial color="#c99a55" roughness={0.85} />
      </mesh>
    ))}
    {/* Body */}
    <mesh position={[0, 1.95, 0]} castShadow>
      <boxGeometry args={[0.75, 0.8, 1.5]} />
      <meshStandardMaterial color="#c99a55" roughness={0.85} />
    </mesh>
    {/* Neck */}
    <mesh position={[0, 3.1, 0.72]} rotation={[0.28, 0, 0]} castShadow>
      <cylinderGeometry args={[0.13, 0.18, 1.7, 8]} />
      <meshStandardMaterial color="#c99a55" roughness={0.85} />
    </mesh>
    {/* Head */}
    <mesh position={[0, 3.95, 0.95]} rotation={[0.3, 0, 0]} castShadow>
      <boxGeometry args={[0.28, 0.32, 0.55]} />
      <meshStandardMaterial color="#b98a48" roughness={0.85} />
    </mesh>
    {/* Ossicones */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.1, 4.2, 0.9]}>
        <cylinderGeometry args={[0.025, 0.025, 0.22, 6]} />
        <meshStandardMaterial color="#8a6535" roughness={0.9} />
      </mesh>
    ))}
    {/* Tail */}
    <mesh position={[0, 1.9, -0.85]} rotation={[0.3, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.8, 6]} />
      <meshStandardMaterial color="#a87e45" roughness={0.9} />
    </mesh>
  </group>
);

const Deer: React.FC<{ position: [number, number, number]; rotationY: number }> = ({
  position,
  rotationY,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Legs */}
    {[
      [-0.2, 0.4],
      [0.2, 0.4],
      [-0.2, -0.4],
      [0.2, -0.4],
    ].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.5, lz]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.0, 6]} />
        <meshStandardMaterial color="#a0713f" roughness={0.9} />
      </mesh>
    ))}
    {/* Body */}
    <mesh position={[0, 1.05, 0]} castShadow>
      <boxGeometry args={[0.55, 0.6, 1.05]} />
      <meshStandardMaterial color="#b98a55" roughness={0.88} />
    </mesh>
    {/* Neck & head */}
    <mesh position={[0, 1.5, 0.55]} rotation={[-0.5, 0, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.1, 0.7, 7]} />
      <meshStandardMaterial color="#a0713f" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.85, 0.78]} rotation={[-0.4, 0, 0]} castShadow>
      <boxGeometry args={[0.22, 0.26, 0.42]} />
      <meshStandardMaterial color="#b98a55" roughness={0.88} />
    </mesh>
    {/* Antlers */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.12, 2.05, 0.7]} rotation={[0.3, 0, s * 0.5]}>
        <cylinderGeometry args={[0.018, 0.028, 0.45, 6]} />
        <meshStandardMaterial color="#7d5c36" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

const AnimalPairs: React.FC = () => (
  <group>
    {/* Elephants — left meadow */}
    <Elephant position={[-10.5, 0, 9.5]} rotationY={0.5} />
    <Elephant position={[-8.9, 0, 11.2]} rotationY={-0.4} />
    {/* Giraffes — right meadow */}
    <Giraffe position={[10.8, 0, 9.8]} rotationY={-0.6} />
    <Giraffe position={[9.2, 0, 11.6]} rotationY={0.7} />
    {/* Deer — far south lawn */}
    <Deer position={[-3.5, 0, 19.5]} rotationY={0.9} />
    <Deer position={[4.0, 0, 20.5]} rotationY={-1.1} />
  </group>
);

// =========================================================================
// WEATHER — gentle post-storm drizzle + drifting mist over the water
// =========================================================================

const RainAndMist: React.FC = () => {
  const rainRef = useRef<THREE.Points>(null);
  const mistRef = useRef<THREE.Points>(null);

  const { rainGeo, rainData, mistGeo } = useMemo(() => {
    const COUNT = 260;
    const positions = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 42;
      positions[i * 3 + 1] = Math.random() * 15;
      positions[i * 3 + 2] = -26 + Math.random() * 38;
      velocities[i] = 9 + Math.random() * 7;
    }
    const mistCount = 90;
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (Math.random() - 0.5) * 50;
      mistPos[i * 3 + 1] = 0.4 + Math.random() * 1.6;
      mistPos[i * 3 + 2] = -32 + Math.random() * 36;
    }
    return {
      rainGeo: new THREE.BufferGeometry(),
      rainData: { positions, velocities },
      mistGeo: (() => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
        return g;
      })(),
    };
  }, []);

  useMemo(() => {
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainData.positions, 3));
  }, [rainGeo, rainData]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (rainRef.current) {
      const attr = rainRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < rainData.velocities.length; i++) {
        arr[i * 3 + 1] -= rainData.velocities[i] * dt;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 12 + Math.random() * 4;
          arr[i * 3] = (Math.random() - 0.5) * 42;
          arr[i * 3 + 2] = -26 + Math.random() * 38;
        }
      }
      attr.needsUpdate = true;
    }
    if (mistRef.current) {
      mistRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.1) * 2.5;
    }
  });

  return (
    <group>
      <points ref={rainRef} geometry={rainGeo}>
        <pointsMaterial
          color="#c3d6e8"
          size={0.07}
          transparent
          opacity={0.5}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <points ref={mistRef} geometry={mistGeo}>
        <pointsMaterial
          color="#dfe6ea"
          size={3.2}
          transparent
          opacity={0.07}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};

// =========================================================================
// STONE SCRIPTURE MARKERS & THE GENESIS READER PEDESTAL
// =========================================================================

const StoneMarker: React.FC<{
  id: string;
  position: [number, number, number];
  rotationY: number;
  title: string;
  prompt: string;
  subtitle: string;
  signLine1: string;
  signLine2: string;
  onOpen: () => void;
}> = ({ id, position, rotationY, title, prompt, subtitle, signLine1, signLine2, onOpen }) => {
  const signTex = useMemo(
    () => getSignageTexture(signLine1, signLine2),
    [signLine1, signLine2],
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <CuboidCollider args={[0.5, 0.55, 0.3]} position={[0, 0.55, 0]} />
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.2, 0.7]} />
        <meshStandardMaterial color="#b8a78c" roughness={0.64} />
      </mesh>
      <Interactable
        position={[0, 0.95, 0.2]}
        target={{
          id,
          type: 'world_plaque',
          title,
          prompt,
          subtitle,
          priority: 3,
        }}
        onInteract={onOpen}
      >
        <mesh castShadow>
          <boxGeometry args={[0.92, 1.2, 0.38]} />
          <meshStandardMaterial color="#d6c8ad" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.24, 0.205]}>
          <planeGeometry args={[0.78, 0.38]} />
          <meshStandardMaterial map={signTex} roughness={0.38} />
        </mesh>
      </Interactable>
    </group>
  );
};

const ArkBookPedestal: React.FC = () => {
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const interactTargetId = useGameStore((s) => s.interactTarget?.id);
  const isPickedUp = reachingId === 'ark-pedestal-gen';
  const isTargeted = interactTargetId === 'ark-pedestal-gen';
  const bookGroupRef = useRef<THREE.Group>(null);
  const meta = BOOK_BY_OSIS['Gen'];

  const coverTex = useMemo(
    () =>
      getBookCoverTexture(meta?.name ?? 'Genesis', 'Gen', meta?.color ?? '#6a3822', true, {
        testament: meta?.testament,
        category: meta?.category,
        chapters: meta?.chapters,
        selectedChapter: 1,
        description: meta?.description,
      }),
    [meta],
  );
  const plaqueTex = useMemo(
    () => getSignageTexture('GENESIS', 'The First Book'),
    [],
  );

  useFrame(({ clock }) => {
    if (bookGroupRef.current) {
      bookGroupRef.current.position.y = THREE.MathUtils.lerp(
        bookGroupRef.current.position.y,
        (isTargeted ? 0.08 : 0.025) +
          Math.sin(clock.getElapsedTime() * 1.5) * 0.012,
        0.16,
      );
    }
  });

  const bookWorldPos: [number, number, number] = [3.6, 1.25, 13.8];

  return (
    <group position={[3.6, 0, 13.8]} rotation={[0, -0.5, 0]}>
      <CuboidCollider args={[0.42, 0.55, 0.42]} position={[0, 0.55, 0]} />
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
        <meshStandardMaterial color="#3a2518" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.07, 0]} castShadow>
        <boxGeometry args={[0.78, 0.09, 0.7]} />
        <meshStandardMaterial color="#b38b43" metalness={0.68} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.68, 0.268]}>
        <planeGeometry args={[0.46, 0.16]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.38} metalness={0.2} />
      </mesh>
      <Interactable
        position={[0, 1.25, 0]}
        target={{
          id: 'ark-pedestal-gen',
          type: 'book',
          title: 'Genesis',
          prompt: 'Press E to Reach Genesis',
          subtitle: 'Old Testament · Pentateuch · 50 Chapters',
          priority: 4,
          osis: 'Gen',
          chapter: 1,
          worldPos: bookWorldPos,
          worldRotationY: -0.5,
          bookColor: meta?.color ?? '#6a3822',
          bookKind: 'pedestal',
        }}
        onInteract={() =>
          interactWithWorldBook({
            id: 'ark-pedestal-gen',
            osis: 'Gen',
            bookName: 'Genesis',
            color: meta?.color ?? '#6a3822',
            chapter: 1,
            worldPos: bookWorldPos,
            rotationY: -0.5,
            kind: 'pedestal',
          })
        }
      >
        <mesh position={[0, -0.04, 0.005]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[0.46, 0.025, 0.52]} />
          <meshStandardMaterial color="#8a6529" metalness={0.6} roughness={0.35} />
        </mesh>
        <group ref={bookGroupRef} rotation={[0.22, 0, 0]} visible={!isPickedUp}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.085, 0.54]} />
            <meshStandardMaterial
              color={meta?.color ?? '#6a3822'}
              emissive={isTargeted ? '#efc66e' : '#4a2b12'}
              emissiveIntensity={isTargeted ? 0.3 : 0.06}
              roughness={0.48}
            />
          </mesh>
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
          <mesh position={[0.208, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.535, 10]} />
            <meshStandardMaterial color={meta?.color ?? '#6a3822'} roughness={0.44} />
          </mesh>
          <mesh position={[0, 0.048, -0.13]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.4, 0.28]} />
            <meshStandardMaterial color="#f1e6cf" roughness={0.7} />
          </mesh>
        </group>
      </Interactable>
    </group>
  );
};

// =========================================================================
// THE GANGWAY — wooden dock reaching from the beach to the ark's door
// =========================================================================

const GangwayDock: React.FC<{ woodTex: THREE.Texture }> = ({ woodTex }) => (
  <group>
    {/* Dock deck planks — from beach z=7 to ark door z=-9.4 */}
    {Array.from({ length: 15 }).map((_, i) => {
      const z = 6.6 - i * 1.14;
      return (
        <mesh key={i} position={[0, 0.34, z]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.12, 1.02]} />
          <meshStandardMaterial map={woodTex} color="#6b4a2c" roughness={0.78} />
        </mesh>
      );
    })}
    {/* Stringers */}
    {[-1.05, 1.05].map((x) => (
      <mesh key={x} position={[x, 0.26, -1.4]} castShadow>
        <boxGeometry args={[0.22, 0.18, 16.6]} />
        <meshStandardMaterial color="#4e3420" roughness={0.85} />
      </mesh>
    ))}
    {/* Support posts into the water */}
    {[-8.6, -5.8, -3.0, -0.2, 2.6].map((z, i) =>
      [-1.05, 1.05].map((x) => (
        <mesh key={`${i}-${x}`} position={[x, -0.4, z]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 1.6, 8]} />
          <meshStandardMaterial color="#4e3420" roughness={0.9} />
        </mesh>
      )),
    )}
    {/* Rope handrails */}
    {[-1, 1].map((side) => (
      <group key={side}>
        {Array.from({ length: 8 }).map((_, i) => {
          const z = 6.2 - i * 2.1;
          return (
            <mesh key={i} position={[side * 1.22, 0.85, z]} castShadow>
              <cylinderGeometry args={[0.045, 0.055, 1.0, 7]} />
              <meshStandardMaterial color="#7a5c3a" roughness={0.9} />
            </mesh>
          );
        })}
        <mesh
          position={[side * 1.22, 1.32, -1.4]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.035, 0.035, 16.4, 6]} />
          <meshStandardMaterial color="#8a6a45" roughness={0.9} />
        </mesh>
      </group>
    ))}
    {/* Walkable dock collider */}
    <CuboidCollider args={[1.3, 0.18, 8.3]} position={[0, 0.4, -1.4]} />
  </group>
);

// =========================================================================
// MOUNT ARARAT SILHOUETTE — snow-dusted peak behind the ark
// =========================================================================

const AraratPeak: React.FC = () => (
  <group position={[-16, 0, -52]}>
    <mesh position={[0, 11, 0]} castShadow>
      <coneGeometry args={[13, 24, 7]} />
      <meshStandardMaterial color="#5d6f7d" roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 20.5, 0]}>
      <coneGeometry args={[4.6, 6.5, 7]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[7, 6, 9]}>
      <coneGeometry args={[9, 15, 6]} />
      <meshStandardMaterial color="#4e5f6d" roughness={0.95} flatShading />
    </mesh>
  </group>
);

// =========================================================================
// MAIN ARK SCENE
// =========================================================================

export const ArkScene: React.FC = () => {
  const openBookReader = useBibleStore((s) => s.openBookReader);

  const waterTex = useMemo(() => {
    const t = getEdenWaterTexture();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 4);
    return t;
  }, []);
  const sandTex = useMemo(() => {
    const t = getEdenMeadowTexture();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 8);
    return t;
  }, []);
  const woodTex = useMemo(() => {
    const t = getWalnutWoodTexture();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }, []);

  const waterRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (waterRef.current) {
      const m = waterRef.current.material as THREE.MeshStandardMaterial;
      if (m.map) {
        m.map.offset.x += delta * 0.014;
        m.map.offset.y += delta * 0.006;
      }
    }
  });

  return (
    <group>
      <fog attach="fog" args={['#aebccb', 42, 115]} />

      {/* Lighting — cold post-storm ambient, molten dawn key light */}
      <hemisphereLight args={['#8fa3b8', '#3d4a42', 0.85]} />
      <directionalLight
        position={[-16, 10, -36]}
        intensity={2.1}
        color="#ffd9a0"
        castShadow
      />
      <directionalLight position={[14, 7, 18]} intensity={0.4} color="#9db4c8" />
      {/* Warm glow spilling from the ark's windows onto the water */}
      <pointLight
        position={[0, 5.5, -11.4]}
        intensity={12}
        distance={20}
        decay={2}
        color="#ffb45e"
      />

      <ArkSkyDome />
      <AraratPeak />
      <CovenantRainbow />

      {/* Ground — windswept sand beach (south) */}
      <CuboidCollider args={[26, 0.5, 24]} position={[0, -0.5, 12]} />
      <mesh position={[0, -0.02, 8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 52]} />
        <meshStandardMaterial
          map={sandTex}
          color="#cbb287"
          roughness={0.95}
        />
      </mesh>

      {/* Ocean — great silver-teal floodwater (north) */}
      <mesh ref={waterRef} position={[0, 0.05, -26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 66]} />
        <meshStandardMaterial
          map={waterTex}
          color="#3f6d80"
          transparent
          opacity={0.93}
          roughness={0.22}
          metalness={0.25}
        />
      </mesh>

      {/* Foam collar around the ark's waterline */}
      <mesh position={[0, 0.09, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[9.4, 10.6, 48]} />
        <meshBasicMaterial color="#dfe9ea" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.08, -14]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.05, 0.55, 1]}>
        <ringGeometry args={[9.0, 9.5, 48]} />
        <meshBasicMaterial color="#eef4f4" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* The Ark */}
      <ArkVessel woodTex={woodTex} />

      {/* Gangway dock — beach to the ark door */}
      <GangwayDock woodTex={woodTex} />

      {/* Weather */}
      <RainAndMist />

      {/* Distant hill silhouettes */}
      {[
        [22, -44, 10, '#54687a'],
        [-26, -40, 8, '#4e5f6d'],
        [30, -30, 6, '#5d6f7d'],
      ].map(([x, z, r, c], i) => (
        <mesh key={i} position={[x as number, -0.5, z as number]}>
          <sphereGeometry args={[r as number, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={c as string} roughness={1} />
        </mesh>
      ))}

      {/* ============ INTERACTIVE SCRIPTURE LAYER ============ */}

      {/* 1. The Ark Door — Genesis 6:14–22 (plaque mounted on the door face) */}
      <group position={[0, 3.7, -11.3]}>
        <Interactable
          position={[0, 1.15, 0.18]}
          target={{
            id: 'ark-door',
            type: 'world_plaque',
            title: 'The Door of the Ark',
            prompt: 'Press E to Read Genesis 6:14–22',
            subtitle: 'Make Thee an Ark of Gopher Wood',
            priority: 4,
          }}
          onInteract={() => openBookReader('Gen', 6, 14)}
        >
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[1.9, 0.45]} />
            <meshStandardMaterial
              map={getSignageTexture('GENESIS 6:14', 'The Ark of Gopher Wood')}
              roughness={0.38}
            />
          </mesh>
          {/* Generous invisible hit volume around the door */}
          <mesh position={[0, -0.4, 0.1]}>
            <boxGeometry args={[2.4, 3.2, 0.6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </Interactable>
      </group>
      {/* Boarding platform at the waterline below the door */}
      <group position={[0, 0, -10.4]}>
        <CuboidCollider args={[1.35, 0.15, 1.1]} position={[0, 0.42, 0]} />
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.7, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 1.1, 8]} />
            <meshStandardMaterial color="#4e3420" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.14, 2.0]} />
          <meshStandardMaterial color="#6b4a2c" roughness={0.78} />
        </mesh>
      </group>

      {/* 2. Noah's Altar — Genesis 8:20–22 */}
      <StoneMarker
        id="ark-altar"
        position={[-7, 0, 9]}
        rotationY={0.6}
        title="Noah's Altar of Thanksgiving"
        prompt="Press E to Read Genesis 8:20–22"
        subtitle="The First Sacrifice After the Flood"
        signLine1="GENESIS 8:20"
        signLine2="The Altar of Thanksgiving"
        onOpen={() => openBookReader('Gen', 8, 20)}
      />
      {/* Altar table beside the marker */}
      <group position={[-7.9, 0, 8.2]} rotation={[0, 0.6, 0]}>
        <CuboidCollider args={[0.7, 0.5, 0.45]} position={[0, 0.5, 0]} />
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.18, 0.9]} />
          <meshStandardMaterial color="#9c8a70" roughness={0.7} />
        </mesh>
        <mesh position={[-0.4, 0.78, 0]} castShadow>
          <boxGeometry args={[0.4, 0.3, 0.4]} />
          <meshStandardMaterial color="#8a744f" roughness={0.75} />
        </mesh>
      </group>

      {/* 3. The Rainbow Covenant — Genesis 9:12–17 */}
      <StoneMarker
        id="ark-rainbow-stone"
        position={[-4.5, 0, 14.5]}
        rotationY={-0.4}
        title="The Covenant of the Rainbow"
        prompt="Press E to Read Genesis 9:12–17"
        subtitle="I Do Set My Bow in the Cloud"
        signLine1="GENESIS 9:13"
        signLine2="The Rainbow Covenant"
        onOpen={() => openBookReader('Gen', 9, 13)}
      />

      {/* 4. Two of Every Sort — Genesis 7:2–3 */}
      <StoneMarker
        id="ark-animals-stone"
        position={[7, 0, 12]}
        rotationY={-0.9}
        title="Two of Every Sort"
        prompt="Press E to Read Genesis 7:2–3"
        subtitle="Male and Female Into the Ark"
        signLine1="GENESIS 7:2"
        signLine2="Two of Every Sort"
        onOpen={() => openBookReader('Gen', 7, 2)}
      />

      {/* 5. The Returning Dove (flying interactable) */}
      <Dove />

      {/* 6. Genesis Reader Pedestal on the beach */}
      <ArkBookPedestal />

      {/* Animal pairs */}
      <AnimalPairs />

      {/* Return to the Grand Library */}
      <ReturnPortalArch id="ark-return-portal" position={[0, 0, 21.5]} />

      {/* Invisible boundary colliders */}
      <CuboidCollider args={[0.5, 4, 30]} position={[-25.5, 2, 4]} />
      <CuboidCollider args={[0.5, 4, 30]} position={[25.5, 2, 4]} />
      <CuboidCollider args={[26, 4, 0.5]} position={[0, 2, -28]} />
      <CuboidCollider args={[26, 4, 0.5]} position={[0, 2, 28]} />
      {/* Waterline — blocks walking into the flood except the gangway gap */}
      <CuboidCollider args={[12.4, 2, 0.5]} position={[-13.9, 1, 6.5]} />
      <CuboidCollider args={[12.4, 2, 0.5]} position={[13.9, 1, 6.5]} />
    </group>
  );
};

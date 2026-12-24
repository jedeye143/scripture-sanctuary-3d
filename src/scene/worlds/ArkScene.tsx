import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { BOOK_BY_OSIS } from '../../data/bibleBooks';
import { useBibleStore } from '../../stores/useBibleStore';
import { interactWithWorldBook } from '../../utils/bookInteraction';
import { Interactable } from '../InteractableContext';
import {
  getBookCoverTexture,
  getDeerCoatTexture,
  getEdenMeadowTexture,
  getEdenWaterTexture,
  getElephantSkinTexture,
  getGiraffeCoatTexture,
  getGopherWoodTexture,
  getSignageTexture,
  getSoftParticleTexture,
} from '../proceduralTextures';
import { ReturnPortalArch } from './ReturnPortalArch';
import { StoneScriptureMonument } from './StoneScriptureMonument';

// =========================================================================
// POST-FLOOD DAWN SKY — radiant clearing sky with soft volumetric clouds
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

    vec3 horizon = vec3(0.97, 0.80, 0.56);
    vec3 lowSky = vec3(0.76, 0.78, 0.82);
    vec3 midSky = vec3(0.45, 0.59, 0.74);
    vec3 zenith = vec3(0.20, 0.31, 0.48);

    vec3 col = mix(horizon, lowSky, smoothstep(0.0, 0.16, h));
    col = mix(col, midSky, smoothstep(0.14, 0.46, h));
    col = mix(col, zenith, smoothstep(0.42, 0.95, h));

    // Warm breaking dawn sun low and slightly east-north so the ark gleams
    vec3 sunDir = normalize(vec3(0.38, 0.24, -0.89));
    float sunDot = max(dot(dir, sunDir), 0.0);
    col += vec3(1.0, 0.85, 0.58) * pow(sunDot, 7.0) * 0.48;
    col += vec3(1.0, 0.95, 0.84) * pow(sunDot, 140.0) * 1.1;

    // Soft layered clearing clouds
    float n1 = sin(dir.x * 6.5 + uTime * 0.03) * cos(dir.z * 5.2 - uTime * 0.025);
    float n2 = sin(dir.x * 13.0 - uTime * 0.02 + dir.z * 8.0) * 0.5;
    float clouds = smoothstep(0.25, 0.95, n1 + n2) * smoothstep(0.78, 0.12, h) * smoothstep(0.0, 0.08, h);
    vec3 cloudCol = mix(vec3(0.84, 0.84, 0.86), vec3(1.0, 0.92, 0.78), pow(sunDot, 2.5));
    col = mix(col, cloudCol, clouds * 0.42);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const ArkSkyDome: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });
  return (
    <mesh scale={[115, 115, 115]}>
      <sphereGeometry args={[1, 40, 24]} />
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
// REALISTIC CURVED ARK VESSEL — flared planked gopher-wood hull
// =========================================================================

const ArkVessel: React.FC<{ woodTex: THREE.Texture }> = ({ woodTex }) => {
  const bobRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (bobRef.current) {
      bobRef.current.position.y = Math.sin(t * 0.65) * 0.1;
      bobRef.current.rotation.z = Math.sin(t * 0.48) * 0.008;
      bobRef.current.rotation.x = Math.sin(t * 0.38 + 1.2) * 0.006;
    }
  });

  // Curved ship side profile extruded along Z (beam)
  const hullGeo = useMemo(() => {
    const shape = new THREE.Shape();
    // Bottom keel flat, curving steeply up at prow (right) and stern (left)
    shape.moveTo(-7.2, 0.0);
    shape.lineTo(7.2, 0.0);
    shape.bezierCurveTo(9.4, 0.1, 11.4, 1.5, 12.2, 4.1);
    shape.quadraticCurveTo(10.6, 3.6, 7.6, 3.5);
    shape.lineTo(-7.6, 3.5);
    shape.quadraticCurveTo(-10.6, 3.6, -12.0, 4.0);
    shape.bezierCurveTo(-11.2, 1.5, -9.2, 0.1, -7.2, 0.0);

    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 6.2,
      bevelEnabled: true,
      bevelThickness: 0.48,
      bevelSize: 0.28,
      bevelSegments: 4,
      curveSegments: 20,
    });
    g.translate(0, 0, -3.1);
    // Normalize UV scale so gopher wood planks run naturally along hull length
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) * 0.14, pos.getY(i) * 0.32);
    }
    uv.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, []);

  // Pitch-dark lower hull waterline band
  const keelBandGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-7.2, 0.0);
    shape.lineTo(7.2, 0.0);
    shape.bezierCurveTo(8.8, 0.08, 10.0, 0.65, 10.6, 1.25);
    shape.lineTo(-10.5, 1.25);
    shape.bezierCurveTo(-9.9, 0.65, -8.7, 0.08, -7.2, 0.0);

    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 6.45,
      bevelEnabled: true,
      bevelThickness: 0.38,
      bevelSize: 0.18,
      bevelSegments: 3,
      curveSegments: 16,
    });
    g.translate(0, -0.02, -3.225);
    g.computeVertexNormals();
    return g;
  }, []);

  // Curved shingled gable roof for the upper deckhouse
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.2, 0);
    s.quadraticCurveTo(-1.4, 1.45, 0, 1.72);
    s.quadraticCurveTo(1.4, 1.45, 3.2, 0);
    s.lineTo(2.95, -0.18);
    s.quadraticCurveTo(1.2, 1.12, 0, 1.38);
    s.quadraticCurveTo(-1.2, 1.12, -2.95, -0.18);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 13.4,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    g.translate(0, 0, -6.7);
    g.rotateY(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, []);

  const hullWood = '#9c6e46';
  const upperWood = '#b38052';
  const timberDark = '#5c3c22';
  const pitchWood = '#3d2f25';
  const roofColor = '#6e4d30';
  const bronze = '#b58d46';

  return (
    <group position={[0, -0.05, -16]}>
      {/* Static hull colliders — top of deck matches visual weather deck so players can walk aboard */}
      <CuboidCollider args={[11.2, 1.8, 3.4]} position={[0, 1.75, 0]} />
      <CuboidCollider args={[6.4, 1.6, 2.55]} position={[0, 5.1, 0]} />

      <group ref={bobRef}>
        {/* Main Curved Gopher-Wood Hull */}
        <mesh geometry={hullGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={woodTex}
            color={hullWood}
            roughness={0.76}
            metalness={0.04}
          />
        </mesh>

        {/* Tarred Pitch Waterline Band (Gen 6:14) */}
        <mesh geometry={keelBandGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={woodTex}
            color={pitchWood}
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>

        {/* External Vertical Hull Ribs / Stanchions */}
        {Array.from({ length: 11 }).map((_, i) => {
          const x = -7.5 + i * 1.5;
          return [-3.58, 3.58].map((z) => (
            <mesh key={`rib-${i}-${z}`} position={[x, 2.05, z]} castShadow>
              <boxGeometry args={[0.24, 3.05, 0.22]} />
              <meshStandardMaterial color={timberDark} roughness={0.82} />
            </mesh>
          ));
        })}

        {/* Raised Rub-Strakes along the Hull */}
        {[1.55, 2.45, 3.35].map((y, idx) =>
          [-3.52, 3.52].map((z) => (
            <mesh key={`strake-${idx}-${z}`} position={[0, y, z]} castShadow>
              <boxGeometry args={[16.2 + idx * 1.0, 0.14, 0.18]} />
              <meshStandardMaterial color={idx === 2 ? upperWood : timberDark} roughness={0.72} />
            </mesh>
          )),
        )}

        {/* Curved Timber Stempost (Prow) & Sternpost */}
        <mesh position={[11.6, 4.45, 0]} rotation={[0, 0, -0.34]} castShadow>
          <cylinderGeometry args={[0.18, 0.34, 2.4, 10]} />
          <meshStandardMaterial color={timberDark} roughness={0.78} />
        </mesh>
        <mesh position={[-11.4, 4.35, 0]} rotation={[0, 0, 0.32]} castShadow>
          <cylinderGeometry args={[0.18, 0.34, 2.2, 10]} />
          <meshStandardMaterial color={timberDark} roughness={0.78} />
        </mesh>

        {/* Planked Main Weather Deck */}
        <mesh position={[0, 3.56, 0]} receiveShadow>
          <boxGeometry args={[18.8, 0.18, 6.7]} />
          <meshStandardMaterial map={woodTex} color="#ae7d50" roughness={0.82} />
        </mesh>

        {/* Deck Perimeter Railings (with central boarding opening on +Z side) */}
        {[-3.25, 3.25].map((z) => {
          const isFront = z > 0;
          return (
            <group key={`rail-${z}`}>
              {isFront ? (
                <>
                  {/* Left railing wing */}
                  <mesh position={[-5.25, 4.32, z]} castShadow>
                    <boxGeometry args={[7.7, 0.1, 0.14]} />
                    <meshStandardMaterial color={upperWood} roughness={0.78} />
                  </mesh>
                  <mesh position={[-5.25, 3.96, z]}>
                    <boxGeometry args={[7.7, 0.06, 0.1]} />
                    <meshStandardMaterial color={timberDark} roughness={0.82} />
                  </mesh>
                  {/* Right railing wing */}
                  <mesh position={[5.25, 4.32, z]} castShadow>
                    <boxGeometry args={[7.7, 0.1, 0.14]} />
                    <meshStandardMaterial color={upperWood} roughness={0.78} />
                  </mesh>
                  <mesh position={[5.25, 3.96, z]}>
                    <boxGeometry args={[7.7, 0.06, 0.1]} />
                    <meshStandardMaterial color={timberDark} roughness={0.82} />
                  </mesh>
                </>
              ) : (
                <>
                  <mesh position={[0, 4.32, z]} castShadow>
                    <boxGeometry args={[18.2, 0.1, 0.14]} />
                    <meshStandardMaterial color={upperWood} roughness={0.78} />
                  </mesh>
                  <mesh position={[0, 3.96, z]}>
                    <boxGeometry args={[18.2, 0.06, 0.1]} />
                    <meshStandardMaterial color={timberDark} roughness={0.82} />
                  </mesh>
                </>
              )}
              {Array.from({ length: 13 }).map((_, i) => {
                const px = -8.4 + i * 1.4;
                if (isFront && Math.abs(px) < 1.2) return null;
                return (
                  <mesh key={i} position={[px, 3.96, z]} castShadow>
                    <boxGeometry args={[0.11, 0.72, 0.11]} />
                    <meshStandardMaterial color={timberDark} roughness={0.82} />
                  </mesh>
                );
              })}
            </group>
          );
        })}

        {/* Upper Deckhouse (3-Story Timber Cabin) */}
        <mesh position={[0, 5.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[12.8, 3.05, 5.15]} />
          <meshStandardMaterial map={woodTex} color={upperWood} roughness={0.78} />
        </mesh>
        {/* Corner Timber Pillars */}
        {[-6.35, 6.35].map((x) =>
          [-2.55, 2.55].map((z) => (
            <mesh key={`corner-${x}-${z}`} position={[x, 5.1, z]} castShadow>
              <boxGeometry args={[0.32, 3.15, 0.32]} />
              <meshStandardMaterial color={timberDark} roughness={0.8} />
            </mesh>
          )),
        )}
        {/* Mid Horizontal Deckhouse Molding */}
        <mesh position={[0, 5.1, 0]}>
          <boxGeometry args={[13.05, 0.18, 5.38]} />
          <meshStandardMaterial color={timberDark} roughness={0.78} />
        </mesh>

        {/* Curved Cedar Shingle Roof */}
        <mesh geometry={roofGeo} position={[0, 6.62, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={woodTex} color={roofColor} roughness={0.84} />
        </mesh>
        {/* Ridge Beam with Bronze Finials */}
        <mesh position={[0, 8.32, 0]}>
          <boxGeometry args={[13.7, 0.2, 0.26]} />
          <meshStandardMaterial color={timberDark} roughness={0.76} />
        </mesh>
        {[-6.85, 6.85].map((x) => (
          <mesh key={`finial-${x}`} position={[x, 8.55, 0]}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color={bronze} metalness={0.75} roughness={0.28} />
          </mesh>
        ))}

        {/* Clerestory Glowing Windows — a cubit from the top (Gen 6:16) */}
        {[-4.6, -2.3, 0, 2.3, 4.6].map((x) =>
          [-2.6, 2.6].map((z) => (
            <group key={`win-${x}-${z}`} position={[x, 5.88, z]}>
              <mesh>
                <boxGeometry args={[1.05, 0.78, 0.12]} />
                <meshStandardMaterial color={timberDark} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0, z > 0 ? 0.068 : -0.068]} rotation={[0, z > 0 ? 0 : Math.PI, 0]}>
                <planeGeometry args={[0.82, 0.56]} />
                <meshStandardMaterial
                  color="#ffe4a8"
                  emissive="#ffae48"
                  emissiveIntensity={1.65}
                  roughness={0.3}
                />
              </mesh>
              {/* Window Mullion */}
              <mesh position={[0, 0, z > 0 ? 0.088 : -0.088]}>
                <boxGeometry args={[0.06, 0.58, 0.04]} />
                <meshStandardMaterial color={timberDark} roughness={0.8} />
              </mesh>
            </group>
          )),
        )}

        {/* Grand Side Boarding Door (facing the gangway dock) */}
        <group position={[0, 4.45, 2.6]}>
          <mesh castShadow>
            <boxGeometry args={[2.5, 2.6, 0.16]} />
            <meshStandardMaterial color="#4e331e" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <boxGeometry args={[2.0, 2.25, 0.08]} />
            <meshStandardMaterial map={woodTex} color="#7e532f" roughness={0.76} />
          </mesh>
          {/* Bronze Door Straps */}
          {[-0.55, 0.55].map((y) => (
            <mesh key={y} position={[0, y, 0.14]}>
              <boxGeometry args={[1.9, 0.1, 0.04]} />
              <meshStandardMaterial color={bronze} metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
        </group>

        {/* Warm Hanging Lanterns flanking the boarding door */}
        {[-1.55, 1.55].map((x) => (
          <group key={`lan-${x}`} position={[x, 5.15, 2.88]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.1, 0.22, 8]} />
              <meshStandardMaterial
                color="#fff0c0"
                emissive="#ffae42"
                emissiveIntensity={2.2}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <coneGeometry args={[0.14, 0.1, 8]} />
              <meshStandardMaterial color="#3c3024" metalness={0.65} roughness={0.4} />
            </mesh>
          </group>
        ))}

        {/* Small Cargo Barrels & Rope Coils on Deck */}
        {[
          [-7.6, 3.92, 1.8],
          [-8.2, 3.92, 1.4],
          [7.8, 3.92, 1.7],
        ].map(([bx, by, bz], i) => (
          <mesh key={`barrel-${i}`} position={[bx, by, bz]} castShadow>
            <cylinderGeometry args={[0.26, 0.24, 0.62, 10]} />
            <meshStandardMaterial color="#7d5533" roughness={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// =========================================================================
// COVENANT RAINBOW — soft spectral GLSL shader fading naturally into mist
// =========================================================================

const RAINBOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RAINBOW_FRAGMENT = /* glsl */ `
  varying vec2 vUv;

  vec3 spectral(float t) {
    // Soft physically-inspired ROYGBIV band
    vec3 red = vec3(0.95, 0.28, 0.24);
    vec3 orange = vec3(0.98, 0.56, 0.22);
    vec3 yellow = vec3(0.98, 0.88, 0.30);
    vec3 green = vec3(0.32, 0.82, 0.44);
    vec3 cyan = vec3(0.26, 0.72, 0.90);
    vec3 blue = vec3(0.30, 0.44, 0.92);
    vec3 violet = vec3(0.56, 0.32, 0.86);

    if (t < 0.16) return mix(violet, blue, t / 0.16);
    if (t < 0.33) return mix(blue, cyan, (t - 0.16) / 0.17);
    if (t < 0.50) return mix(cyan, green, (t - 0.33) / 0.17);
    if (t < 0.67) return mix(green, yellow, (t - 0.50) / 0.17);
    if (t < 0.84) return mix(yellow, orange, (t - 0.67) / 0.17);
    return mix(orange, red, (t - 0.84) / 0.16);
  }

  void main() {
    // Radial position across the arc band (0 = inner edge, 1 = outer edge)
    float r = vUv.y;
    float edgeFade = sin(r * 3.14159265);
    edgeFade = pow(max(edgeFade, 0.0), 1.45);

    // Fade gently into horizon mist at both feet of the bow
    float archFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);

    vec3 col = spectral(r);
    float alpha = edgeFade * archFade * 0.38;
    gl_FragColor = vec4(col, alpha);
  }
`;

const CovenantRainbow: React.FC = () => {
  const arcGeo = useMemo(() => {
    const inner = 19.5;
    const outer = 24.0;
    const segs = 64;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = Math.PI * (0.04 + u * 0.92);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      positions.push(ca * inner, sa * inner, 0);
      uvs.push(u, 0);
      positions.push(ca * outer, sa * outer, 0);
      uvs.push(u, 1);
      if (i < segs) {
        const k = i * 2;
        indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    return g;
  }, []);

  return (
    <mesh position={[-3.5, 0.6, -42]} rotation={[0, 0.1, 0]} geometry={arcGeo}>
      <shaderMaterial
        vertexShader={RAINBOW_VERTEX}
        fragmentShader={RAINBOW_FRAGMENT}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

// =========================================================================
// ORGANIC SCULPTED ANIMALS — smooth curved silhouettes, hides, joints & sway
// =========================================================================

const RealisticElephant: React.FC<{
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  phase?: number;
  skinTex: THREE.Texture;
}> = ({ position, rotationY, scale = 1, phase = 0, skinTex }) => {
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);

  const trunkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0.34),
      new THREE.Vector3(0, -0.22, 0.54),
      new THREE.Vector3(0, -0.68, 0.62),
      new THREE.Vector3(0, -1.04, 0.50),
      new THREE.Vector3(0.05, -1.16, 0.64),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.11, 10, false);
  }, []);

  const tuskGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.1, 0.32),
      new THREE.Vector3(0, 0.06, 0.60),
    ]);
    return new THREE.TubeGeometry(curve, 10, 0.036, 8, false);
  }, []);

  const earGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.25);
    s.bezierCurveTo(0.45, 0.42, 0.62, 0.0, 0.42, -0.45);
    s.bezierCurveTo(0.26, -0.65, 0.05, -0.52, 0, -0.26);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 2,
    });
    g.center();
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 0.7) * 0.04;
      headRef.current.rotation.y = Math.sin(t * 0.42) * 0.06;
    }
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 1.6) * 0.12;
    }
  });

  const skinColor = '#848688';

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Barrel Torso */}
      <mesh position={[0, 1.32, 0]} scale={[0.72, 0.68, 1.18]} castShadow receiveShadow>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial map={skinTex} color={skinColor} roughness={0.92} />
      </mesh>
      {/* Rounded High Shoulders */}
      <mesh position={[0, 1.48, 0.56]} scale={[0.64, 0.62, 0.62]} castShadow>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial map={skinTex} color={skinColor} roughness={0.92} />
      </mesh>
      {/* Sloped Hindquarters */}
      <mesh position={[0, 1.24, -0.78]} scale={[0.6, 0.56, 0.58]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial map={skinTex} color={skinColor} roughness={0.92} />
      </mesh>

      {/* Four Pillar Legs with Rounded Knees & Foot Pads */}
      {[
        [-0.36, 0.62],
        [0.36, 0.62],
        [-0.36, -0.66],
        [0.36, -0.66],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.21, 1.12, 12]} />
            <meshStandardMaterial map={skinTex} color={skinColor} roughness={0.93} />
          </mesh>
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.23, 0.2, 12]} />
            <meshStandardMaterial color="#686a6c" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Head, Ears, Trunk & Ivory Tusks */}
      <group ref={headRef} position={[0, 1.62, 1.08]}>
        <mesh scale={[0.48, 0.54, 0.5]} castShadow>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial map={skinTex} color={skinColor} roughness={0.9} />
        </mesh>
        {/* Broad Organic Ears */}
        <mesh geometry={earGeo} position={[0.52, -0.02, -0.14]} rotation={[0.08, -0.58, -0.1]} castShadow>
          <meshStandardMaterial map={skinTex} color="#78797b" roughness={0.94} />
        </mesh>
        <mesh geometry={earGeo} position={[-0.52, -0.02, -0.14]} rotation={[0.08, Math.PI + 0.58, 0.1]} castShadow>
          <meshStandardMaterial map={skinTex} color="#78797b" roughness={0.94} />
        </mesh>
        {/* Curved Trunk */}
        <mesh geometry={trunkGeo} castShadow>
          <meshStandardMaterial map={skinTex} color={skinColor} roughness={0.92} />
        </mesh>
        {/* Ivory Tusks */}
        <mesh geometry={tuskGeo} position={[0.2, -0.18, 0.22]} rotation={[0.1, 0.16, 0]} castShadow>
          <meshStandardMaterial color="#f2ead4" roughness={0.42} />
        </mesh>
        <mesh geometry={tuskGeo} position={[-0.2, -0.18, 0.22]} rotation={[0.1, -0.16, 0]} castShadow>
          <meshStandardMaterial color="#f2ead4" roughness={0.42} />
        </mesh>
        {/* Eyes */}
        {[-0.28, 0.28].map((ex) => (
          <mesh key={ex} position={[ex, 0.12, 0.34]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#1e1b18" roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Swinging Tail */}
      <group ref={tailRef} position={[0, 1.28, -1.28]}>
        <mesh position={[0, -0.32, -0.06]} rotation={[0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.018, 0.68, 6]} />
          <meshStandardMaterial color={skinColor} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.66, -0.13]} scale={[0.055, 0.09, 0.055]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#3c3a38" roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
};

const RealisticGiraffe: React.FC<{
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  phase?: number;
  coatTex: THREE.Texture;
}> = ({ position, rotationY, scale = 1, phase = 0, coatTex }) => {
  const neckRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    if (neckRef.current) {
      neckRef.current.rotation.x = Math.sin(t * 0.55) * 0.04;
      neckRef.current.rotation.z = Math.cos(t * 0.4) * 0.03;
    }
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 1.4) * 0.1;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Gracefully Sloped Torso */}
      <mesh position={[0, 1.98, 0]} rotation={[0.16, 0, 0]} scale={[0.42, 0.44, 0.88]} castShadow receiveShadow>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial map={coatTex} roughness={0.86} />
      </mesh>
      {/* Chest Muscle */}
      <mesh position={[0, 2.12, 0.54]} scale={[0.36, 0.4, 0.36]} castShadow>
        <sphereGeometry args={[1, 14, 12]} />
        <meshStandardMaterial map={coatTex} roughness={0.86} />
      </mesh>
      {/* Rounded Rump */}
      <mesh position={[0, 1.84, -0.58]} scale={[0.35, 0.34, 0.36]} castShadow>
        <sphereGeometry args={[1, 14, 12]} />
        <meshStandardMaterial map={coatTex} roughness={0.86} />
      </mesh>

      {/* Four Long Slender Legs with Knees & Hooves */}
      {[
        [-0.24, 0.48, 1.96],
        [0.24, 0.48, 1.96],
        [-0.24, -0.52, 1.78],
        [0.24, -0.52, 1.78],
      ].map(([lx, lz, h], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.06, h, 10]} />
            <meshStandardMaterial map={coatTex} roughness={0.88} />
          </mesh>
          <mesh position={[0, h * 0.46, 0]}>
            <sphereGeometry args={[0.078, 8, 8]} />
            <meshStandardMaterial color="#b48d60" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0.02]}>
            <cylinderGeometry args={[0.06, 0.075, 0.12, 8]} />
            <meshStandardMaterial color="#3c2a1a" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Long Tapered Neck + Mane + Delicate Head */}
      <group ref={neckRef} position={[0, 2.26, 0.6]}>
        <mesh position={[0, 1.18, 0.32]} rotation={[0.25, 0, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.25, 2.55, 14]} />
          <meshStandardMaterial map={coatTex} roughness={0.85} />
        </mesh>
        {/* Dark Dorsal Mane Ridge */}
        <mesh position={[0, 1.24, 0.16]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.045, 2.35, 0.08]} />
          <meshStandardMaterial color="#4e2e16" roughness={0.95} />
        </mesh>
        {/* Head */}
        <group position={[0, 2.42, 0.66]}>
          <mesh scale={[0.15, 0.16, 0.24]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial map={coatTex} roughness={0.86} />
          </mesh>
          {/* Tapered Muzzle */}
          <mesh position={[0, -0.05, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 0.32, 10]} />
            <meshStandardMaterial color="#d8ba8a" roughness={0.9} />
          </mesh>
          {/* Ossicones (horns) */}
          {[-0.07, 0.07].map((ox) => (
            <mesh key={ox} position={[ox, 0.22, -0.04]} castShadow>
              <cylinderGeometry args={[0.018, 0.025, 0.2, 6]} />
              <meshStandardMaterial color="#6e421f" roughness={0.85} />
            </mesh>
          ))}
          {/* Ears */}
          {[-0.18, 0.18].map((ex) => (
            <mesh key={ex} position={[ex, 0.08, -0.08]} rotation={[0, 0, ex > 0 ? -0.9 : 0.9]} scale={[0.04, 0.12, 0.06]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial color="#b98a52" roughness={0.9} />
            </mesh>
          ))}
          {/* Eyes */}
          {[-0.13, 0.13].map((ex) => (
            <mesh key={ex} position={[ex, 0.04, 0.08]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color="#1a1410" roughness={0.18} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Tail */}
      <group ref={tailRef} position={[0, 1.82, -0.88]}>
        <mesh position={[0, -0.42, -0.04]} rotation={[0.12, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.016, 0.85, 6]} />
          <meshStandardMaterial color="#9e6d38" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.86, -0.1]} scale={[0.042, 0.08, 0.042]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#3c2614" roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
};

const RealisticDeer: React.FC<{
  position: [number, number, number];
  rotationY: number;
  withAntlers?: boolean;
  scale?: number;
  phase?: number;
  coatTex: THREE.Texture;
}> = ({ position, rotationY, withAntlers = false, scale = 1, phase = 0, coatTex }) => {
  const headRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.65) * 0.14;
      headRef.current.rotation.x = Math.sin(t * 0.45) * 0.04;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Sleek Rounded Body */}
      <mesh position={[0, 0.96, 0]} scale={[0.26, 0.28, 0.62]} castShadow receiveShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial map={coatTex} roughness={0.86} />
      </mesh>
      {/* Chest */}
      <mesh position={[0, 0.98, 0.36]} scale={[0.23, 0.25, 0.24]} castShadow>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial map={coatTex} roughness={0.86} />
      </mesh>
      {/* White Under-Tail */}
      <mesh position={[0, 0.98, -0.62]} scale={[0.08, 0.11, 0.06]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#f2ece0" roughness={0.9} />
      </mesh>

      {/* Four Slender Legs */}
      {[
        [-0.14, 0.34],
        [0.14, 0.34],
        [-0.14, -0.36],
        [0.14, -0.36],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.032, 0.88, 8]} />
            <meshStandardMaterial map={coatTex} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.04, 0.015]}>
            <cylinderGeometry args={[0.032, 0.04, 0.08, 6]} />
            <meshStandardMaterial color="#2c2218" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Graceful Neck & Head */}
      <group ref={headRef} position={[0, 1.06, 0.44]}>
        <mesh position={[0, 0.26, 0.14]} rotation={[0.42, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.135, 0.6, 10]} />
          <meshStandardMaterial map={coatTex} roughness={0.86} />
        </mesh>
        <group position={[0, 0.56, 0.3]}>
          <mesh scale={[0.1, 0.11, 0.16]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial map={coatTex} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.02, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.072, 0.2, 8]} />
            <meshStandardMaterial color="#b48a62" roughness={0.88} />
          </mesh>
          {/* Dark Nose */}
          <mesh position={[0, -0.01, 0.28]}>
            <sphereGeometry args={[0.026, 6, 6]} />
            <meshStandardMaterial color="#1d1814" roughness={0.3} />
          </mesh>
          {/* Alert Ears */}
          {[-0.1, 0.1].map((ex) => (
            <mesh key={ex} position={[ex, 0.1, -0.04]} rotation={[0.2, 0, ex > 0 ? -0.55 : 0.55]} scale={[0.032, 0.11, 0.045]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial map={coatTex} roughness={0.9} />
            </mesh>
          ))}
          {/* Branching Antlers for the Stag */}
          {withAntlers &&
            [-1, 1].map((side) => (
              <group key={side} position={[side * 0.055, 0.12, -0.02]} rotation={[-0.2, 0, side * 0.38]}>
                <mesh position={[0, 0.2, 0]}>
                  <cylinderGeometry args={[0.012, 0.018, 0.42, 6]} />
                  <meshStandardMaterial color="#d8cbb2" roughness={0.7} />
                </mesh>
                <mesh position={[side * 0.09, 0.26, 0.05]} rotation={[0.5, 0, side * 0.5]}>
                  <cylinderGeometry args={[0.008, 0.013, 0.24, 6]} />
                  <meshStandardMaterial color="#d8cbb2" roughness={0.7} />
                </mesh>
                <mesh position={[-side * 0.06, 0.34, -0.02]} rotation={[-0.3, 0, -side * 0.45]}>
                  <cylinderGeometry args={[0.008, 0.012, 0.18, 6]} />
                  <meshStandardMaterial color="#d8cbb2" roughness={0.7} />
                </mesh>
              </group>
            ))}
        </group>
      </group>
    </group>
  );
};

const AnimalPairs: React.FC = () => {
  const elephantTex = useMemo(() => getElephantSkinTexture(), []);
  const giraffeTex = useMemo(() => getGiraffeCoatTexture(), []);
  const deerTex = useMemo(() => getDeerCoatTexture(), []);

  return (
    <group>
      {/* Elephant pair — west meadow approaching the ark */}
      <RealisticElephant position={[-10.2, 0, 10.6]} rotationY={0.78} scale={1.08} phase={0} skinTex={elephantTex} />
      <RealisticElephant position={[-7.8, 0, 12.2]} rotationY={0.52} scale={0.92} phase={2.1} skinTex={elephantTex} />

      {/* Giraffe pair — east shore looking toward the ark */}
      <RealisticGiraffe position={[10.4, 0, 9.8]} rotationY={-0.68} scale={1.06} phase={0.7} coatTex={giraffeTex} />
      <RealisticGiraffe position={[12.8, 0, 11.4]} rotationY={-0.88} scale={0.94} phase={2.6} coatTex={giraffeTex} />

      {/* Stag & Doe pair — near the altar ridge */}
      <RealisticDeer position={[-4.2, 0, 8.8]} rotationY={0.35} withAntlers scale={1.05} phase={1.2} coatTex={deerTex} />
      <RealisticDeer position={[-2.9, 0, 9.6]} rotationY={0.18} scale={0.95} phase={3.1} coatTex={deerTex} />
    </group>
  );
};

// =========================================================================
// THE RETURNING DOVE — sculpted curved wings carrying an olive leaf
// =========================================================================

const Dove: React.FC = () => {
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const groupRef = useRef<THREE.Group>(null);
  const wingLRef = useRef<THREE.Group>(null);
  const wingRRef = useRef<THREE.Group>(null);

  const wingGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.22, 0.12, 0.56, 0.16, 0.78, -0.04);
    s.bezierCurveTo(0.58, -0.14, 0.25, -0.16, 0, -0.1);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(t * 0.26) * 8.5;
      groupRef.current.position.y = 7.2 + Math.sin(t * 0.58) * 1.1;
      groupRef.current.position.z = -10.5 + Math.cos(t * 0.26) * 6.5;
      groupRef.current.rotation.y = Math.atan2(
        Math.cos(t * 0.26) * 8.5 * 0.26,
        -Math.sin(t * 0.26) * 6.5 * 0.26,
      );
    }
    const flap = Math.sin(t * 7.8) * 0.62;
    if (wingLRef.current) wingLRef.current.rotation.z = flap;
    if (wingRRef.current) wingRRef.current.rotation.z = -flap;
  });

  return (
    <group ref={groupRef} position={[0, 7.5, -10]}>
      <Interactable
        target={{
          id: 'ark-dove',
          type: 'world_plaque',
          title: 'The Dove With the Olive Leaf',
          prompt: 'Press E to Read Genesis 8:8–12',
          subtitle: 'The Waters Were Abated From Off the Earth',
          priority: 5,
        }}
        onInteract={() => openBookReader('Gen', 8, 8)}
      >
        {/* Sculpted White Body */}
        <mesh scale={[0.14, 0.13, 0.28]} castShadow>
          <sphereGeometry args={[1, 14, 12]} />
          <meshStandardMaterial color="#fbfaf5" roughness={0.62} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.08, 0.24]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#fbfaf5" roughness={0.62} />
        </mesh>
        {/* Beak */}
        <mesh position={[0, 0.07, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.025, 0.09, 6]} />
          <meshStandardMaterial color="#d4a056" roughness={0.5} />
        </mesh>
        {/* Olive Sprig */}
        <mesh position={[0.06, 0.05, 0.37]} rotation={[0.4, 0.3, 0.4]}>
          <coneGeometry args={[0.028, 0.14, 5]} />
          <meshStandardMaterial color="#4f7c3a" roughness={0.7} />
        </mesh>
        {/* Fan Tail */}
        <mesh position={[0, 0.02, -0.32]} rotation={[-0.12, 0, 0]} scale={[1.2, 0.2, 1]}>
          <coneGeometry args={[0.14, 0.26, 6]} />
          <meshStandardMaterial color="#f2efe4" roughness={0.7} />
        </mesh>
        {/* Swept Curved Wings */}
        <group ref={wingLRef} position={[0.11, 0.03, 0.04]}>
          <mesh geometry={wingGeo} castShadow>
            <meshStandardMaterial color="#fbfaf5" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <group ref={wingRRef} position={[-0.11, 0.03, 0.04]} scale={[-1, 1, 1]}>
          <mesh geometry={wingGeo} castShadow>
            <meshStandardMaterial color="#fbfaf5" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Interactable>
    </group>
  );
};

// =========================================================================
// SOFT MIST & POST-STORM PARTICLES — circular radial glow (no squares!)
// =========================================================================

const RainAndMist: React.FC = () => {
  const particleTex = useMemo(() => getSoftParticleTexture(), []);
  const mistRef = useRef<THREE.Points>(null);

  const mistGeo = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 62;
      pos[i * 3 + 1] = 0.6 + Math.random() * 5.2;
      pos[i * 3 + 2] = -34 + Math.random() * 44;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const motesGeo = useMemo(() => {
    const count = 110;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 44;
      pos[i * 3 + 1] = 0.8 + Math.random() * 9;
      pos[i * 3 + 2] = -24 + Math.random() * 38;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (mistRef.current) {
      mistRef.current.position.x = Math.sin(performance.now() * 0.00018) * 2.2;
      mistRef.current.rotation.y += delta * 0.004;
    }
  });

  return (
    <group>
      <points ref={mistRef} geometry={mistGeo}>
        <pointsMaterial
          map={particleTex}
          color="#e8eff5"
          size={4.4}
          transparent
          opacity={0.11}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>
      <points geometry={motesGeo}>
        <pointsMaterial
          map={particleTex}
          color="#fff1cf"
          size={0.16}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

// =========================================================================
// SCULPTED MOUNT ARARAT RANGE — multi-peak organic vertex-colored mountain
// =========================================================================

const AraratRange: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(118, 42, 64, 28);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const colBase = new THREE.Color('#4a5f52');
    const colRock = new THREE.Color('#5a6773');
    const colAlpine = new THREE.Color('#7b8690');
    const colSnow = new THREE.Color('#eef2f6');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Greater Ararat main peak + Little Ararat sister peak + flanks
      const dMain = Math.hypot((x + 17) / 1.15, z + 2);
      const dLittle = Math.hypot((x + 2) / 0.9, z - 1.5);
      const dEast = Math.hypot((x - 24) / 1.4, z + 3);
      const dWest = Math.hypot((x + 40) / 1.2, z + 4);

      const ridge =
        Math.sin(x * 0.22 + z * 0.19) * 1.1 +
        Math.cos(x * 0.45 - z * 0.31) * 0.55 +
        Math.sin(x * 0.9 + z * 0.7) * 0.25;

      let h =
        Math.max(0, 24.5 - dMain * 1.12) +
        Math.max(0, 14.5 - dLittle * 1.05) +
        Math.max(0, 11.5 - dEast * 0.72) +
        Math.max(0, 10.5 - dWest * 0.85);

      if (h > 0.3) h += ridge * Math.min(1, h / 8);
      h = Math.max(-0.4, h);
      pos.setY(i, h);

      if (h < 3.2) {
        tmp.copy(colBase).lerp(colRock, Math.max(0, h / 3.2));
      } else if (h < 13.5) {
        tmp.copy(colRock).lerp(colAlpine, (h - 3.2) / 10.3);
      } else {
        const snowMix = THREE.MathUtils.clamp((h - 14.0 + Math.sin(x * 0.5) * 1.4) / 4.2, 0, 1);
        tmp.copy(colAlpine).lerp(colSnow, snowMix);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geo} position={[0, -0.35, -56]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

// =========================================================================
// STONE SCRIPTURE MARKER & GENESIS PEDESTAL
// =========================================================================

const StoneMarker: React.FC<{
  id: string;
  position: [number, number, number];
  rotationY?: number;
  title: string;
  prompt: string;
  subtitle: string;
  signLine1: string;
  signLine2: string;
  onOpen: () => void;
}> = ({ id, position, rotationY = 0, title, prompt, subtitle, signLine1, signLine2, onOpen }) => (
  <StoneScriptureMonument
    id={id}
    position={position}
    rotationY={rotationY}
    title={title}
    prompt={prompt}
    subtitle={subtitle}
    signLine1={signLine1}
    signLine2={signLine2}
    stoneColor="#cfc1a8"
    baseColor="#998b76"
    onInteract={onOpen}
  />
);

const ArkBookPedestal: React.FC = () => {
  const gen = BOOK_BY_OSIS['Gen'];

  const coverTex = useMemo(
    () =>
      gen
        ? getBookCoverTexture(
            gen.name,
            'Gen',
            gen.color ?? '#6a3822',
            true,
            {
              testament: gen.testament,
              category: gen.category,
              chapters: gen.chapters,
              selectedChapter: 6,
              description: gen.description,
            },
          )
        : undefined,
    [gen],
  );

  if (!gen) return null;

  const bookWorldPos: [number, number, number] = [0, 1.35, 10.6];

  return (
    <group position={[0, 0, 10.6]}>
      <CuboidCollider args={[0.6, 0.7, 0.5]} position={[0, 0.65, 0]} />
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.64, 0.74, 0.28, 12]} />
        <meshStandardMaterial color="#8f7e66" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.64, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.34, 0.88, 12]} />
        <meshStandardMaterial color="#4e3522" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[1.18, 0.1, 0.88]} />
        <meshStandardMaterial color="#c9a252" metalness={0.62} roughness={0.32} />
      </mesh>
      <Interactable
        position={[0, 1.35, 0]}
        target={{
          id: 'ark-pedestal-gen',
          type: 'book',
          osis: 'Gen',
          chapter: 6,
          title: 'Genesis — The Great Flood',
          prompt: 'Press E to Read Genesis 6–9',
          subtitle: 'Noah, the Ark & the Covenant',
          priority: 5,
          worldPos: bookWorldPos,
          worldRotationY: 0,
          bookColor: gen.color ?? '#6a3822',
          bookKind: 'pedestal',
        }}
        onInteract={() =>
          interactWithWorldBook({
            id: 'ark-pedestal-gen',
            osis: 'Gen',
            bookName: gen.name,
            color: gen.color ?? '#6a3822',
            chapter: 6,
            worldPos: bookWorldPos,
            rotationY: 0,
            kind: 'pedestal',
          })
        }
      >
        <mesh position={[0, -0.068, 0.005]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[0.56, 0.028, 0.7]} />
          <meshStandardMaterial color="#8a6529" metalness={0.6} roughness={0.35} />
        </mesh>
        <group rotation={[0.22, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.11, 0.78]} />
            <meshStandardMaterial color={gen.color ?? '#6a3822'} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.54, 0.74]} />
            <meshStandardMaterial map={coverTex} roughness={0.44} />
          </mesh>
        </group>
      </Interactable>
    </group>
  );
};

// =========================================================================
// GANGWAY DOCK — timber bridge from the beach to the ark's boarding door
// =========================================================================

const GangwayDock: React.FC<{ woodTex: THREE.Texture }> = ({ woodTex }) => (
  <group position={[0, 0, -2.5]}>
    {Array.from({ length: 16 }).map((_, i) => {
      const z = 6.4 - i * 1.04;
      return (
        <mesh key={i} position={[0, 0.34, z]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.12, 1.02]} />
          <meshStandardMaterial map={woodTex} color="#8f633a" roughness={0.78} />
        </mesh>
      );
    })}
    {[-1.05, 1.05].map((x) => (
      <mesh key={x} position={[x, 0.26, -1.4]} castShadow>
        <boxGeometry args={[0.22, 0.18, 16.6]} />
        <meshStandardMaterial color="#5a3b22" roughness={0.85} />
      </mesh>
    ))}
    {[-8.6, -5.8, -3.0, -0.2, 2.6].map((z, i) =>
      [-1.05, 1.05].map((x) => (
        <mesh key={`${i}-${x}`} position={[x, -0.4, z]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 1.6, 8]} />
          <meshStandardMaterial color="#4e3420" roughness={0.9} />
        </mesh>
      )),
    )}
    {[-1, 1].map((side) => (
      <group key={side}>
        {Array.from({ length: 8 }).map((_, i) => {
          const z = 6.2 - i * 2.1;
          return (
            <mesh key={i} position={[side * 1.22, 0.85, z]} castShadow>
              <cylinderGeometry args={[0.045, 0.055, 1.0, 7]} />
              <meshStandardMaterial color="#876340" roughness={0.88} />
            </mesh>
          );
        })}
        <mesh position={[side * 1.22, 1.32, -1.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 16.4, 6]} />
          <meshStandardMaterial color="#a68356" roughness={0.88} />
        </mesh>
      </group>
    ))}
    <CuboidCollider args={[1.3, 0.18, 8.3]} position={[0, 0.4, -1.4]} />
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
    t.repeat.set(8, 5);
    return t;
  }, []);
  const meadowTex = useMemo(() => {
    const t = getEdenMeadowTexture();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 8);
    return t;
  }, []);
  const gopherWoodTex = useMemo(() => {
    const t = getGopherWoodTexture();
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
      <fog attach="fog" args={['#b8c5d0', 48, 128]} />

      {/* Natural Sky-Bounce IBL so hull timber & animal hides are richly lit */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#cfe2f5"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={24}
        />
        <Lightformer
          form="circle"
          intensity={2.6}
          color="#ffe2b0"
          position={[18, 9, 20]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#8fa37e"
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[32, 32, 1]}
        />
      </Environment>

      {/* Balanced Post-Storm Dawn Lighting (zero crushed black hull!) */}
      <hemisphereLight args={['#b4cbe0', '#5a614a', 1.15]} />
      <directionalLight
        position={[24, 18, 22]}
        intensity={2.15}
        color="#ffe2b4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-18, 12, -30]} intensity={1.05} color="#ffd090" />
      <pointLight
        position={[0, 5.2, -12.6]}
        intensity={14}
        distance={22}
        decay={2}
        color="#ffb868"
      />

      <ArkSkyDome />
      <AraratRange />
      <CovenantRainbow />

      {/* Ground — fertile post-flood shoreline meadow */}
      <CuboidCollider args={[26, 0.5, 24]} position={[0, -0.5, 12]} />
      <mesh position={[0, -0.02, 8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 52]} />
        <meshStandardMaterial map={meadowTex} color="#a6a976" roughness={0.95} />
      </mesh>

      {/* Ocean — receding reflective floodwater */}
      <mesh ref={waterRef} position={[0, 0.05, -26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[130, 66]} />
        <meshStandardMaterial
          map={waterTex}
          color="#467a8e"
          transparent
          opacity={0.92}
          roughness={0.2}
          metalness={0.28}
        />
      </mesh>

      {/* Subtle Foam Collar around the Ark */}
      <mesh position={[0, 0.09, -16]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.18, 0.44, 1]}>
        <ringGeometry args={[10.2, 11.4, 56]} />
        <meshBasicMaterial color="#eaf2f4" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* The Great Ark */}
      <ArkVessel woodTex={gopherWoodTex} />

      {/* Gangway Dock */}
      <GangwayDock woodTex={gopherWoodTex} />

      {/* Soft Mist & Golden Motes (zero square particles) */}
      <RainAndMist />

      {/* Realistic Sculpted Animal Pairs */}
      <AnimalPairs />

      {/* ============ INTERACTIVE SCRIPTURE LAYER ============ */}
      <group position={[0, 3.85, -13.1]}>
        <Interactable
          position={[0, 1.0, 0.18]}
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
          <mesh position={[0, -0.4, 0.1]}>
            <boxGeometry args={[2.4, 3.2, 0.6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </Interactable>
      </group>

      {/* Sloped Walkable Timber Boarding Ramp — dock (z=-5.8, y=0.42) up to Ark deck (z=-12.6, y=3.56) */}
      <group position={[0, 1.99, -9.2]} rotation={[0.4326, 0, 0]}>
        {/* Smooth sloped physics collider */}
        <CuboidCollider args={[1.25, 0.14, 3.8]} position={[0, -0.02, 0]} />
        {/* Ramp Deck */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.16, 7.65]} />
          <meshStandardMaterial map={gopherWoodTex} color="#8c5f36" roughness={0.82} />
        </mesh>
        {/* Cross-step Traction Cleats */}
        {Array.from({ length: 13 }).map((_, i) => (
          <mesh key={i} position={[0, 0.1, -3.4 + i * 0.56]} castShadow>
            <boxGeometry args={[2.32, 0.06, 0.14]} />
            <meshStandardMaterial color="#5c3c22" roughness={0.88} />
          </mesh>
        ))}
        {/* Side Stringers & Rope Handrails */}
        {[-1.18, 1.18].map((rx) => (
          <group key={rx} position={[rx, 0, 0]}>
            <mesh position={[0, -0.08, 0]} castShadow>
              <boxGeometry args={[0.18, 0.28, 7.7]} />
              <meshStandardMaterial color="#54361e" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.92, 0]} castShadow>
              <boxGeometry args={[0.09, 0.08, 7.6]} />
              <meshStandardMaterial color="#a67c52" roughness={0.78} />
            </mesh>
            {[-3.2, -1.6, 0, 1.6, 3.2].map((pz) => (
              <mesh key={pz} position={[0, 0.46, pz]} castShadow>
                <boxGeometry args={[0.09, 0.92, 0.09]} />
                <meshStandardMaterial color="#5c3c22" roughness={0.86} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Noah's Altar */}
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
      <group position={[-7.9, 0, 8.2]} rotation={[0, 0.6, 0]}>
        <CuboidCollider args={[0.7, 0.5, 0.45]} position={[0, 0.5, 0]} />
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.18, 0.9]} />
          <meshStandardMaterial color="#b2a086" roughness={0.75} />
        </mesh>
        <mesh position={[-0.4, 0.78, 0]} castShadow>
          <boxGeometry args={[0.4, 0.3, 0.4]} />
          <meshStandardMaterial color="#968162" roughness={0.78} />
        </mesh>
      </group>

      {/* Rainbow Covenant Stone */}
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

      {/* Two of Every Sort Stone */}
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

      {/* Returning Dove */}
      <Dove />

      {/* Genesis Reader Pedestal */}
      <ArkBookPedestal />

      {/* Return Portal */}
      <ReturnPortalArch id="ark-return-portal" position={[0, 0, 21.5]} />

      {/* Invisible boundary colliders */}
      <CuboidCollider args={[0.5, 4, 30]} position={[-25.5, 2, 4]} />
      <CuboidCollider args={[0.5, 4, 30]} position={[25.5, 2, 4]} />
      <CuboidCollider args={[26, 4, 0.5]} position={[0, 2, -28]} />
      <CuboidCollider args={[26, 4, 0.5]} position={[0, 2, 28]} />
      <CuboidCollider args={[12.4, 2, 0.5]} position={[-13.9, 1, 6.5]} />
      <CuboidCollider args={[12.4, 2, 0.5]} position={[13.9, 1, 6.5]} />
    </group>
  );
};

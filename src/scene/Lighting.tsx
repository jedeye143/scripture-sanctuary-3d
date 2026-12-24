import React, { useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSettingsStore } from '../stores/useSettingsStore';
import { resolveGraphicsQuality } from '../utils/graphicsQuality';
import { getSoftParticleTexture } from './proceduralTextures';

export const LibraryLighting: React.FC = () => {
  const quality = resolveGraphicsQuality(
    useSettingsStore((s) => s.graphicsQuality),
  );
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const dustRef = useRef<THREE.Points>(null);

  const shadowMapSize = quality === 'high' ? 2048 : 1024;
  const castShadows = quality === 'high';

  const dustGeometry = useMemo(() => {
    const count = quality === 'low' ? 140 : quality === 'medium' ? 300 : 500;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 46;
      positions[i * 3 + 1] = 0.8 + Math.random() * 14.5;
      positions[i * 3 + 2] = -29 + Math.random() * 54;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [quality]);

  useFrame(({ clock }) => {
    if (!dustRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    dustRef.current.rotation.y = Math.sin(t * 0.03) * 0.04;
    dustRef.current.position.y = Math.sin(t * 0.24) * 0.14;
  });

  return (
    <>
      <color attach="background" args={['#140e0a']} />
      <fog attach="fog" args={['#18110c', 26, 76]} />

      {/* Offline Procedural IBL Environment for luminous marble, brass, and leather reflections */}
      {quality !== 'low' && (
      <Environment frames={1} resolution={quality === 'high' ? 256 : 128}>
        <color attach="background" args={['#1d140e']} />
        {/* Warm golden oculus ring */}
        <Lightformer
          form="ring"
          intensity={3.4}
          color="#ffe2a3"
          position={[0, 14, 3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
        />
        {/* East & West warm stained-glass clerestory panels */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f7cf84"
          position={[-16, 6, 4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[26, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f7cf84"
          position={[16, 6, 4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[26, 8, 1]}
        />
        {/* North Rose Window warm sapphire-amber bounce */}
        <Lightformer
          form="circle"
          intensity={2.6}
          color="#f2c478"
          position={[0, 8, -22]}
          scale={9}
        />
        {/* Soft warm floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#8c6d48"
          position={[0, -4, 4]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[40, 48, 1]}
        />
      </Environment>
      )}

      {/* Warm cathedral base fill */}
      <hemisphereLight args={['#fae3ba', '#2e1f14', 0.85]} />
      <ambientLight intensity={0.32} color="#f5e2c3" />

      {/* Primary sunlit key beam */}
      <directionalLight
        position={[18, 24, 12]}
        intensity={1.75}
        color="#ffe5b5"
        castShadow={castShadows}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={2}
        shadow-camera-far={76}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0004}
      />

      {/* Counter-fill from West stained glass */}
      <directionalLight
        position={[-18, 18, -4]}
        intensity={0.68}
        color="#edd09a"
      />

      {/* Central Illuminated Bible Monument Oculus & Warm Halo */}
      <pointLight
        position={[0, 8.2, 3]}
        intensity={38}
        distance={26}
        decay={1.75}
        color="#ffd488"
      />

      {/* Chandelier Pools along the Central Nave */}
      <pointLight
        position={[0, 9.6, 14.5]}
        intensity={22}
        distance={20}
        decay={1.85}
        color="#ffcf7d"
      />
      <pointLight
        position={[0, 9.6, -7.5]}
        intensity={22}
        distance={20}
        decay={1.85}
        color="#ffcf7d"
      />

      {/* West & East Wing Bookshelf Gallery Pools */}
      <pointLight
        position={[-16.5, 4.8, 11.5]}
        intensity={22}
        distance={22}
        decay={1.8}
        color="#ffd288"
      />
      <pointLight
        position={[-16.5, 4.8, -1.5]}
        intensity={22}
        distance={22}
        decay={1.8}
        color="#ffd288"
      />
      <pointLight
        position={[16.5, 4.8, 11.5]}
        intensity={22}
        distance={22}
        decay={1.8}
        color="#ffd288"
      />
      <pointLight
        position={[16.5, 4.8, 2.0]}
        intensity={20}
        distance={20}
        decay={1.8}
        color="#ffd288"
      />

      {/* North Apse Mezzanine & Rose Window Pool */}
      <pointLight
        position={[0, 8.8, -26]}
        intensity={26}
        distance={28}
        decay={1.75}
        color="#ffd894"
      />

      {/* Volumetric Sunbeams & Central Dome Oculus Light Shaft */}
      {quality !== 'low' && (
        <group>
          {/* Central Rotunda Oculus Beam onto Monument (from Y=22.45 down to dais) */}
          <mesh position={[0, 11.4, 3]}>
            <cylinderGeometry args={[1.6, 4.4, 22.1, 24, 1, true]} />
            <meshBasicMaterial
              color="#ffe09e"
              transparent
              opacity={0.048}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Lancet Window Sunbeams */}
          {[-14, -4, 6, 16].map((z) => (
            <React.Fragment key={`beam-${z}`}>
              <mesh position={[-20, 6.8, z]} rotation={[0, 0, -0.46]}>
                <coneGeometry args={[3.4, 13, 16, 1, true]} />
                <meshBasicMaterial
                  color="#f8d792"
                  transparent
                  opacity={0.042}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[20, 6.8, z]} rotation={[0, 0, 0.46]}>
                <coneGeometry args={[3.4, 13, 16, 1, true]} />
                <meshBasicMaterial
                  color="#f8d792"
                  transparent
                  opacity={0.042}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </React.Fragment>
          ))}
        </group>
      )}

      {/* Floating Golden Dust Motes */}
      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          map={getSoftParticleTexture()}
          color="#fae3b7"
          size={0.12}
          transparent
          opacity={0.58}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
};

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import { BIBLICAL_WORLDS } from '../data/worlds';
import { useGameStore } from '../stores/useGameStore';
import { useProgressionStore } from '../stores/useProgressionStore';
import { interactWithWorldBook } from '../utils/bookInteraction';
import type { InteractableTarget, WorldId } from '../types';
import { BibleBookObject, UprightShelfBooks } from './BibleBookObject';
import { BookendsInstanced, BookshelfStack } from './Bookshelf';
import { CatalogPortal } from './CatalogPortal';
import { getFrescoTexture } from './frescoTextures';
import { getScriptureBannerTexture } from './bannerTextures';
import { Interactable, useInteractableRegistry } from './InteractableContext';
import { LibraryLighting } from './Lighting';
import {
  getIlluminatedPageTexture,
  getLimestoneTexture,
  getMarbleCompassTexture,
  getMarbleFloorTexture,
  getParadiseDomeTexture,
  getParadiseVaultTexture,
  getRoseWindowTexture,
  getRotundaClerestoryTexture,
  getSignageTexture,
  getStainedGlassTexture,
  getWalnutWoodTexture,
} from './proceduralTextures';

const LIBRARY_STACKS = [
  // West Wing — Old Testament
  {
    id: 'W1',
    x: -16.5,
    z: 15.0,
    southSign: { title: 'BOOKS OF THE LAW', subtitle: 'Genesis – Deuteronomy' },
    northSign: { title: 'HISTORICAL BOOKS I', subtitle: 'Joshua – 1 Kings' },
  },
  {
    id: 'W2',
    x: -16.5,
    z: 8.5,
    southSign: { title: 'HISTORICAL BOOKS II', subtitle: '2 Kings – Esther' },
    northSign: { title: 'WISDOM & POETRY', subtitle: 'Job · Psalms · Proverbs' },
  },
  {
    id: 'W3',
    x: -16.5,
    z: 2.0,
    southSign: { title: 'MAJOR PROPHETS', subtitle: 'Isaiah – Daniel' },
    northSign: { title: 'MINOR PROPHETS I', subtitle: 'Hosea – Micah' },
  },
  {
    id: 'W4',
    x: -16.5,
    z: -4.5,
    southSign: { title: 'MINOR PROPHETS II', subtitle: 'Nahum – Malachi' },
    northSign: { title: 'HEBREW ARCHIVE', subtitle: 'Messianic Promise' },
  },
  // East Wing — New Testament
  {
    id: 'E1',
    x: 16.5,
    z: 15.0,
    southSign: { title: 'THE FOUR GOSPELS', subtitle: 'Matthew – John' },
    northSign: { title: 'EARLY CHURCH & PAUL I', subtitle: 'Acts – Ephesians' },
  },
  {
    id: 'E2',
    x: 16.5,
    z: 8.5,
    southSign: { title: 'PAULINE EPISTLES II', subtitle: 'Philippians – 2 Timothy' },
    northSign: { title: 'PASTORAL & GENERAL I', subtitle: 'Titus – 1 Peter' },
  },
  {
    id: 'E3',
    x: 16.5,
    z: 2.0,
    southSign: { title: 'GENERAL & PROPHECY', subtitle: '2 Peter – Revelation' },
    northSign: { title: 'APOSTOLIC ARCHIVE', subtitle: 'Letters & New Creation' },
  },
];

const NAV_PILLARS: Array<[number, number]> = [
  [-6.8, 18],
  [6.8, 18],
  [-6.8, 10],
  [6.8, 10],
  [-6.8, 2],
  [6.8, 2],
  [-6.8, -6],
  [6.8, -6],
];

const DecorativePlanter: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => (
  <group position={position}>
    <CylinderCollider args={[0.45, 0.48]} position={[0, 0.45, 0]} />
    <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.46, 0.33, 0.7, 16]} />
      <meshStandardMaterial color="#b9a98e" roughness={0.68} />
    </mesh>
    <mesh position={[0, 0.69, 0]}>
      <cylinderGeometry args={[0.49, 0.46, 0.07, 16]} />
      <meshStandardMaterial color="#9e7a43" metalness={0.5} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.71, 0]}>
      <cylinderGeometry args={[0.4, 0.4, 0.05, 12]} />
      <meshStandardMaterial color="#2b1e16" roughness={0.95} />
    </mesh>
    <mesh position={[0, 1.1, 0]} castShadow>
      <cylinderGeometry args={[0.055, 0.08, 0.9, 8]} />
      <meshStandardMaterial color="#4a3322" roughness={0.85} />
    </mesh>
    <mesh position={[0, 1.66, 0]} castShadow>
      <dodecahedronGeometry args={[0.48, 1]} />
      <meshStandardMaterial color="#445c39" roughness={0.8} />
    </mesh>
    <mesh position={[0.24, 1.46, 0.14]} castShadow>
      <dodecahedronGeometry args={[0.31, 1]} />
      <meshStandardMaterial color="#4e6a42" roughness={0.8} />
    </mesh>
    <mesh position={[-0.22, 1.5, -0.15]} castShadow>
      <dodecahedronGeometry args={[0.32, 1]} />
      <meshStandardMaterial color="#3c5233" roughness={0.8} />
    </mesh>
  </group>
);

const TieredChandelier: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => (
  <group position={position}>
    {/* Suspension rod reaching cleanly up to vault crown (Y=20.62) + golden ceiling boss */}
    <mesh position={[0, 4.61, 0]}>
      <cylinderGeometry args={[0.035, 0.035, 9.22, 8]} />
      <meshStandardMaterial color="#8f6b3e" metalness={0.76} roughness={0.28} />
    </mesh>
    <mesh position={[0, 9.15, 0]}>
      <cylinderGeometry args={[0.38, 0.14, 0.22, 16]} />
      <meshStandardMaterial color="#cfa857" metalness={0.78} roughness={0.26} />
    </mesh>
    {/* Lower large brass ring */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.35, 0.055, 12, 32]} />
      <meshStandardMaterial color="#b38a42" metalness={0.78} roughness={0.28} />
    </mesh>
    {/* Upper smaller brass ring */}
    <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.78, 0.04, 10, 24]} />
      <meshStandardMaterial color="#b38a42" metalness={0.78} roughness={0.28} />
    </mesh>
    {/* Radial arms */}
    {[0, 1, 2, 3].map((k) => (
      <mesh
        key={k}
        position={[0, 0.02, 0]}
        rotation={[0, (k / 4) * Math.PI, 0]}
      >
        <boxGeometry args={[2.7, 0.035, 0.035]} />
        <meshStandardMaterial color="#9c773a" metalness={0.75} roughness={0.32} />
      </mesh>
    ))}
    {/* Lower ring candles */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <group
          key={`c1-${i}`}
          position={[Math.cos(a) * 1.35, 0.14, Math.sin(a) * 1.35]}
        >
          <mesh>
            <cylinderGeometry args={[0.06, 0.055, 0.24, 10]} />
            <meshStandardMaterial
              color="#fff0c9"
              emissive="#ffbe5c"
              emissiveIntensity={1.8}
              roughness={0.2}
            />
          </mesh>
        </group>
      );
    })}
    {/* Upper ring candles */}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <group
          key={`c2-${i}`}
          position={[Math.cos(a) * 0.78, 0.84, Math.sin(a) * 0.78]}
        >
          <mesh>
            <cylinderGeometry args={[0.045, 0.045, 0.19, 8]} />
            <meshStandardMaterial
              color="#fff0c9"
              emissive="#ffbe5c"
              emissiveIntensity={1.7}
              roughness={0.2}
            />
          </mesh>
        </group>
      );
    })}
  </group>
);

const StudyReadingTable: React.FC<{
  position: [number, number, number];
  walnutTexture: THREE.Texture;
}> = ({ position, walnutTexture }) => (
  <group position={position}>
    <CuboidCollider args={[0.8, 0.42, 1.35]} position={[0, 0.42, 0]} />
    {/* Table top */}
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.45, 0.09, 2.5]} />
      <meshStandardMaterial map={walnutTexture} color="#342217" roughness={0.46} />
    </mesh>
    {/* Brass edge trim */}
    <mesh position={[0, 0.74, 0]}>
      <boxGeometry args={[1.48, 0.03, 2.53]} />
      <meshStandardMaterial color="#a67e3e" metalness={0.65} roughness={0.32} />
    </mesh>
    {/* Pedestal legs */}
    {[-0.82, 0.82].map((lz) => (
      <mesh key={lz} position={[0, 0.38, lz]} castShadow>
        <boxGeometry args={[0.95, 0.74, 0.16]} />
        <meshStandardMaterial map={walnutTexture} color="#281a11" roughness={0.58} />
      </mesh>
    ))}
    {/* Twin Warm Brass Banker Lamps */}
    {[-0.62, 0.62].map((lz) => (
      <group key={`lamp-${lz}`} position={[0, 0.84, lz]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.1, 0.13, 0.06, 12]} />
          <meshStandardMaterial color="#b38a42" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.022, 0.025, 0.34, 8]} />
          <meshStandardMaterial color="#b38a42" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.11, 0.16, 0.12, 12]} />
          <meshStandardMaterial
            color="#305740"
            emissive="#87b57a"
            emissiveIntensity={0.45}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0.33, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial
            color="#fff2cb"
            emissive="#ffc46b"
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>
    ))}
  </group>
);

const NaveReadingBench: React.FC<{
  position: [number, number, number];
  walnutTexture: THREE.Texture;
}> = ({ position, walnutTexture }) => (
  <group position={position}>
    <CuboidCollider args={[0.45, 0.3, 1.15]} position={[0, 0.3, 0]} />
    <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.76, 0.09, 2.2]} />
      <meshStandardMaterial map={walnutTexture} color="#342217" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.5, 0]} castShadow>
      <boxGeometry args={[0.68, 0.05, 2.08]} />
      <meshStandardMaterial color="#4c1f1b" roughness={0.82} />
    </mesh>
    {[-0.86, 0.86].map((lz) => (
      <mesh key={lz} position={[0, 0.22, lz]} castShadow>
        <boxGeometry args={[0.66, 0.42, 0.12]} />
        <meshStandardMaterial map={walnutTexture} color="#281a11" roughness={0.58} />
      </mesh>
    ))}
  </group>
);

// Framed illuminated-manuscript fresco hung flush on a library wall.
// Local +Z faces into the room; caller supplies world position + yaw.
const WallFresco: React.FC<{
  position: [number, number, number];
  rotationY: number;
  variant: number;
}> = ({ position, rotationY, variant }) => {
  const artTex = useMemo(() => getFrescoTexture(variant), [variant]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dark walnut frame backing */}
      <mesh castShadow>
        <boxGeometry args={[3.2, 3.4, 0.14]} />
        <meshStandardMaterial color="#2e1d10" roughness={0.62} />
      </mesh>
      {/* Gold keyline border */}
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[2.98, 3.18]} />
        <meshStandardMaterial color="#b8862e" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* The fresco itself */}
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[2.8, 3.04]} />
        <meshStandardMaterial
          map={artTex}
          roughness={0.55}
          emissive="#8a6428"
          emissiveMap={artTex}
          emissiveIntensity={0.14}
        />
      </mesh>
    </group>
  );
};

const WorldPortalArch: React.FC<{
  worldId: WorldId;
  position: [number, number, number];
  rotationY?: number;
}> = ({ worldId, position, rotationY = 0 }) => {
  const worldInfo = BIBLICAL_WORLDS[worldId];
  const unlocked = useProgressionStore((s) => s.unlockedWorlds.includes(worldId));
  const enterWorld = useGameStore((s) => s.enterWorld);
  const pushNotification = useGameStore((s) => s.pushNotification);
  const recordWorldVisit = useProgressionStore((s) => s.recordWorldVisit);
  const portalCoreRef = useRef<THREE.Mesh>(null);

  const signTex = useMemo(
    () =>
      getSignageTexture(
        worldInfo.name.toUpperCase(),
        unlocked ? worldInfo.scriptureRef : 'Complete Quests to Unlock',
      ),
    [worldInfo, unlocked],
  );

  // True arched doorway geometry matching the semicircular arch top (radius 1.12)
  const archDoorGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, 0.12);
    shape.lineTo(-1.12, 2.25);
    shape.absarc(0, 2.25, 1.12, Math.PI, 0, true);
    shape.lineTo(1.12, 0.12);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 28);
  }, []);

  useFrame(({ clock }) => {
    if (portalCoreRef.current) {
      portalCoreRef.current.rotation.z = clock.getElapsedTime() * 0.25;
    }
  });

  const target: InteractableTarget = useMemo(
    () => ({
      id: `portal:${worldId}`,
      type: 'portal',
      title: worldInfo.name,
      prompt: unlocked
        ? `Press E to Enter ${worldInfo.name}`
        : `${worldInfo.name} (Locked — Check Quests)`,
      subtitle: worldInfo.subtitle,
      priority: 4,
      worldId,
    }),
    [worldId, worldInfo, unlocked],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Solid side pier colliders */}
      <CuboidCollider args={[0.35, 1.9, 0.35]} position={[-1.44, 1.9, 0]} />
      <CuboidCollider args={[0.35, 1.9, 0.35]} position={[1.44, 1.9, 0]} />

      {/* Stepped Marble Threshold */}
      <mesh position={[0, 0.06, 0.06]} receiveShadow castShadow>
        <boxGeometry args={[3.5, 0.12, 0.92]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.42} />
      </mesh>

      {/* Outer Limestone Piers & Fluted Flanking Columns */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 1.44, 1.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 3.55, 0.56]} />
            <meshStandardMaterial color="#a6957b" roughness={0.66} />
          </mesh>
          {/* Column plinth, shaft, brass collar, capital */}
          <mesh position={[side * 1.24, 0.24, 0.18]} castShadow>
            <boxGeometry args={[0.44, 0.24, 0.44]} />
            <meshStandardMaterial color="#b8a78c" roughness={0.55} />
          </mesh>
          <mesh position={[side * 1.24, 1.32, 0.18]} castShadow>
            <cylinderGeometry args={[0.15, 0.18, 1.95, 16]} />
            <meshStandardMaterial color="#cbb99e" roughness={0.56} />
          </mesh>
          <mesh position={[side * 1.24, 2.34, 0.18]}>
            <cylinderGeometry args={[0.21, 0.16, 0.14, 16]} />
            <meshStandardMaterial color="#b38a42" metalness={0.68} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Stone & Gold Semicircular Archivolts */}
      <mesh position={[0, 2.25, 0]}>
        <torusGeometry args={[1.34, 0.21, 14, 34, Math.PI]} />
        <meshStandardMaterial color="#b5a48a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.25, 0.08]}>
        <torusGeometry args={[1.15, 0.075, 12, 34, Math.PI]} />
        <meshStandardMaterial color="#b88f44" metalness={0.72} roughness={0.28} />
      </mesh>
      {/* Arch Keystone Crest */}
      <mesh position={[0, 3.52, 0.14]}>
        <boxGeometry args={[0.32, 0.36, 0.26]} />
        <meshStandardMaterial color="#c49b46" metalness={0.68} roughness={0.3} />
      </mesh>

      {/* Classical Entablature Cornice Beam & Recessed Brass Nameplate */}
      <mesh position={[0, 3.84, 0.02]} castShadow>
        <boxGeometry args={[3.42, 0.56, 0.62]} />
        <meshStandardMaterial color="#342318" roughness={0.54} />
      </mesh>
      <mesh position={[0, 4.16, 0.02]} castShadow>
        <boxGeometry args={[3.62, 0.12, 0.74]} />
        <meshStandardMaterial color="#9e763e" metalness={0.58} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.84, 0.34]}>
        <planeGeometry args={[2.76, 0.44]} />
        <meshStandardMaterial map={signTex} roughness={0.38} />
      </mesh>

      {/* Interactive Arched Doorway / World Gateway */}
      <Interactable
        target={target}
        onInteract={() => {
          if (!unlocked) {
            pushNotification({
              kind: 'info',
              title: `${worldInfo.name} is Locked`,
              subtitle:
                worldId === 'eden'
                  ? 'Complete "The Eternal Word" (read John Chapter 1) to unlock Eden.'
                  : 'Complete "Hidden Treasures of Wisdom" to unlock Galilee.',
            });
            return;
          }
          recordWorldVisit(worldId);
          enterWorld(worldId, true);
          pushNotification({
            kind: 'world',
            title: `Entered ${worldInfo.name}`,
            subtitle: worldInfo.scriptureRef,
          });
        }}
      >
        {unlocked ? (
          <>
            <mesh geometry={archDoorGeometry} position={[0, 0, -0.02]}>
              <meshStandardMaterial
                color={worldInfo.accentColor}
                emissive={worldInfo.accentColor}
                emissiveIntensity={0.68}
                transparent
                opacity={0.82}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh ref={portalCoreRef} position={[0, 1.75, 0.04]}>
              <ringGeometry args={[0.56, 0.68, 28]} />
              <meshBasicMaterial
                color="#faebc4"
                transparent
                opacity={0.85}
                side={THREE.DoubleSide}
              />
            </mesh>
          </>
        ) : (
          <group>
            {/* Carved Walnut Double Sanctuary Doors matching the curved arch */}
            <mesh geometry={archDoorGeometry} position={[0, 0, -0.03]}>
              <meshStandardMaterial color="#382317" roughness={0.62} side={THREE.DoubleSide} />
            </mesh>
            {/* Center Brass Astragal Seam */}
            <mesh position={[0, 1.65, 0.01]}>
              <boxGeometry args={[0.07, 3.05, 0.06]} />
              <meshStandardMaterial color="#9c753d" metalness={0.68} roughness={0.32} />
            </mesh>
            {/* Recessed Door Wing Moldings & Brass Ring Pulls */}
            {[-0.52, 0.52].map((dx) => (
              <group key={dx} position={[dx, 0, 0.01]}>
                <mesh position={[0, 1.65, 0]}>
                  <boxGeometry args={[0.68, 1.05, 0.04]} />
                  <meshStandardMaterial color="#2a1910" roughness={0.58} />
                </mesh>
                <mesh position={[0, 0.68, 0]}>
                  <boxGeometry args={[0.68, 0.65, 0.04]} />
                  <meshStandardMaterial color="#2a1910" roughness={0.58} />
                </mesh>
                <mesh position={[dx < 0 ? 0.28 : -0.28, 1.25, 0.04]}>
                  <torusGeometry args={[0.07, 0.018, 8, 16]} />
                  <meshStandardMaterial color="#c49a4c" metalness={0.75} roughness={0.28} />
                </mesh>
              </group>
            ))}
            {/* Centered Bronze Seal Medallion */}
            <mesh position={[0, 1.75, 0.05]}>
              <cylinderGeometry args={[0.2, 0.2, 0.04, 16]} />
              <meshStandardMaterial
                color="#b38a42"
                emissive="#8a6526"
                emissiveIntensity={0.35}
                metalness={0.75}
                roughness={0.28}
              />
            </mesh>
          </group>
        )}
      </Interactable>
    </group>
  );
};

export const LibraryScene: React.FC = () => {
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const openPlaque = useGameStore((s) => s.openPlaque);
  const pushNotification = useGameStore((s) => s.pushNotification);
  const recordHiddenDiscovery = useProgressionStore(
    (s) => s.recordHiddenDiscovery,
  );
  const { registerOccluder, unregisterOccluder } = useInteractableRegistry();

  const wallGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const grp = wallGroupRef.current;
    if (!grp) return;
    registerOccluder('library-walls', grp);
    return () => unregisterOccluder('library-walls');
  }, [registerOccluder, unregisterOccluder]);

  const marbleTexture = useMemo(() => getMarbleFloorTexture(), []);
  const compassTexture = useMemo(() => getMarbleCompassTexture(), []);
  const walnutTexture = useMemo(() => getWalnutWoodTexture(), []);
  const limestoneTexture = useMemo(() => getLimestoneTexture(), []);
  const stainedGlassTexture = useMemo(() => getStainedGlassTexture(), []);
  const roseWindowTexture = useMemo(() => getRoseWindowTexture(), []);
  const pageTexture = useMemo(() => getIlluminatedPageTexture(), []);
  const naveVaultTexture = useMemo(() => getParadiseVaultTexture(5, 6), []);
  const wingVaultTexture = useMemo(() => getParadiseVaultTexture(6, 10), []);
  const paradiseDomeTexture = useMemo(() => getParadiseDomeTexture(), []);
  const clerestoryTexture = useMemo(() => getRotundaClerestoryTexture(), []);

  // Square pendentive spandrel with circular rotunda cutout (13.6m x 13.6m, hole radius 6.8m)
  const pendentiveSpandrelGeo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(-6.85, -6.85);
    outer.lineTo(6.85, -6.85);
    outer.lineTo(6.85, 6.85);
    outer.lineTo(-6.85, 6.85);
    outer.closePath();

    const hole = new THREE.Path();
    hole.absarc(0, 0, 6.82, 0, Math.PI * 2, true);
    outer.holes.push(hole);

    const geo = new THREE.ShapeGeometry(outer, 48);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  // Eight illustrated scripture banners — four per wing, aligned with
  // NAV_PILLARS order: W(z18), E(z18), W(z10), E(z10), W(z2), E(z2), W(z-6), E(z-6)
  const pillarBannerTexs = useMemo(() => {
    const westSpecs: Array<[string, string, number]> = [
      ['GENESIS', 'THE BEGINNING', 0],
      ['EXODUS', 'DELIVERANCE', 1],
      ['THE KINGDOMS', 'LION OF JUDAH', 3],
      ['WISDOM', 'BOOKS OF POETRY', 5],
    ];
    const eastSpecs: Array<[string, string, number]> = [
      ['MATTHEW', 'THE STAR', 2],
      ['RESURRECTION', 'THE EMPTY TOMB', 4],
      ['THE CHURCH', 'FISHERS OF MEN', 6],
      ['REVELATION', 'THE LAMB', 8],
    ];
    const west = westSpecs.map(([t, s, e]) =>
      getScriptureBannerTexture(t, s, e),
    );
    const east = eastSpecs.map(([t, s, e]) =>
      getScriptureBannerTexture(t, s, e),
    );
    return [west[0], east[0], west[1], east[1], west[2], east[2], west[3], east[3]];
  }, []);
  const centralSignTex = useMemo(
    () =>
      getSignageTexture(
        'SANCTUARY OF SCRIPTURE',
        'OLD TESTAMENT WEST · NEW TESTAMENT EAST',
      ),
    [],
  );
  const apseSignTex = useMemo(
    () =>
      getSignageTexture(
        'ARCHIVE OF ALL WORLDS',
        'EDEN · GALILEE · 66 BOOK WORLDS',
      ),
    [],
  );

  const stairTheta = Math.atan2(4.2, 10.0);
  const stairLen = Math.hypot(10.0, 4.2);

  const lecternTarget: InteractableTarget = useMemo(
    () => ({
      id: 'central-lectern',
      type: 'lectern',
      title: 'Grand Illuminated Polyglot Bible',
      prompt: 'Press E to Read Central Scripture',
      subtitle: 'John 1:1 · "In the beginning was the Word..."',
      priority: 4,
      worldPos: [0, 1.39, 3],
      worldRotationY: 0,
      bookColor: '#4e2118',
      bookKind: 'lectern',
    }),
    [],
  );

  const quizTarget: InteractableTarget = useMemo(
    () => ({
      id: 'mezzanine-quiz',
      type: 'quiz',
      title: 'Scholar’s Examination Lectern',
      prompt: 'Press E to Begin Bible Knowledge Quiz',
      subtitle: 'Test your knowledge across Old & New Testaments',
      priority: 4,
    }),
    [],
  );

  const hiddenScrollMezzTarget: InteractableTarget = useMemo(
    () => ({
      id: 'hidden-isaiah-scroll',
      type: 'hidden_scroll',
      title: 'Great Isaiah Scroll Alcove',
      prompt: 'Press E to Inspect Hidden Scripture',
      subtitle: 'Isaiah 40:8 · Hidden Scriptorium Discovery',
      priority: 5,
      discoveryId: 'isaiah-scroll-mezzanine',
    }),
    [],
  );

  const hiddenScrollWestTarget: InteractableTarget = useMemo(
    () => ({
      id: 'hidden-psalm-scroll',
      type: 'hidden_scroll',
      title: 'Quiet Meditation Scroll',
      prompt: 'Press E to Inspect Hidden Scripture',
      subtitle: 'Psalm 119:105 · West Sanctuary Alcove',
      priority: 5,
      discoveryId: 'psalm-scroll-west',
    }),
    [],
  );

  const stackPositions = useMemo(
    () => LIBRARY_STACKS.map((s) => ({ x: s.x, z: s.z })),
    [],
  );

  return (
    <>
      <LibraryLighting />

      {/* ================= FLOOR, MEDALLION & PERIMETER WALLS ================= */}
      <group>
        {/* Reflective Polished Marble Floor */}
        <CuboidCollider args={[27, 0.25, 31]} position={[0, -0.25, -3]} />
        <mesh position={[0, 0, -3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[54, 62]} />
          <meshPhysicalMaterial
            map={marbleTexture}
            roughness={0.2}
            metalness={0.04}
            clearcoat={0.85}
            clearcoatRoughness={0.14}
            envMapIntensity={1.25}
          />
        </mesh>

        {/* Sanctuary Octagonal Marble Compass Rose Inlay beneath Monument */}
        <mesh position={[0, 0.005, 3]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[5.4, 48]} />
          <meshPhysicalMaterial
            map={compassTexture}
            roughness={0.22}
            clearcoat={0.8}
            envMapIntensity={1.3}
          />
        </mesh>

        {/* Central Crimson & Gold Ceremonial Carpet Runner */}
        <mesh position={[0, 0.009, 13.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.4, 18.5]} />
          <meshStandardMaterial color="#4e201c" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.007, 13.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.76, 18.85]} />
          <meshStandardMaterial color="#c49b46" roughness={0.42} metalness={0.48} />
        </mesh>

        {/* Outer Enclosure Walls (Colliders + Occluders) */}
        <group ref={wallGroupRef}>
          <CuboidCollider args={[0.5, 9.0, 31]} position={[-26.5, 9.0, -3]} />
          <mesh position={[-26.2, 9.0, -3]} receiveShadow>
            <boxGeometry args={[0.8, 18, 62]} />
            <meshStandardMaterial
              map={limestoneTexture}
              color="#b3a186"
              roughness={0.76}
            />
          </mesh>

          <CuboidCollider args={[0.5, 9.0, 31]} position={[26.5, 9.0, -3]} />
          <mesh position={[26.2, 9.0, -3]} receiveShadow>
            <boxGeometry args={[0.8, 18, 62]} />
            <meshStandardMaterial
              map={limestoneTexture}
              color="#b3a186"
              roughness={0.76}
            />
          </mesh>

          <CuboidCollider args={[27, 11.0, 0.5]} position={[0, 11.0, 26.5]} />
          <mesh position={[0, 11.0, 26.2]} receiveShadow>
            <boxGeometry args={[54, 22, 0.8]} />
            <meshStandardMaterial
              map={limestoneTexture}
              color="#b3a186"
              roughness={0.76}
            />
          </mesh>

          <CuboidCollider args={[27, 11.0, 0.5]} position={[0, 11.0, -32.5]} />
          <mesh position={[0, 11.0, -32.2]} receiveShadow>
            <boxGeometry args={[54, 22, 0.8]} />
            <meshStandardMaterial
              map={limestoneTexture}
              color="#b3a186"
              roughness={0.76}
            />
          </mesh>
        </group>

        {/* Walnut Wainscoting & Gold Dado Rail along Side Walls */}
        {[-25.7, 25.7].map((wx) => (
          <group key={`wain-${wx}`} position={[wx, 1.35, -3]}>
            <mesh>
              <boxGeometry args={[0.16, 2.7, 60]} />
              <meshStandardMaterial map={walnutTexture} color="#281a11" roughness={0.58} />
            </mesh>
            <mesh position={[wx < 0 ? 0.08 : -0.08, 1.38, 0]}>
              <boxGeometry args={[0.08, 0.09, 60]} />
              <meshStandardMaterial color="#9e763e" metalness={0.6} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* ================= WALL FRESCO GALLERY =================
            Illuminated-manuscript artworks hung in the clear wall bands
            between the stained-glass lancets and above the wainscoting. */}
        {[
          // West wall (faces +X) — clear bands only: mezzanine edge → first
          // window, and south of the bookshelf stacks → south wall corner
          { p: [-25.78, 4.15, -18] as [number, number, number], ry: Math.PI / 2, v: 0 },
          { p: [-25.78, 4.15, 21] as [number, number, number], ry: Math.PI / 2, v: 3 },
          { p: [-25.78, 4.15, 24] as [number, number, number], ry: Math.PI / 2, v: 5 },
          // East wall (faces -X)
          { p: [25.78, 4.15, -18] as [number, number, number], ry: -Math.PI / 2, v: 4 },
          { p: [25.78, 4.15, 21] as [number, number, number], ry: -Math.PI / 2, v: 1 },
          { p: [25.78, 4.15, 24] as [number, number, number], ry: -Math.PI / 2, v: 2 },
          // North wall above the mezzanine deck (faces +Z)
          { p: [-22, 7.4, -31.72] as [number, number, number], ry: 0, v: 2 },
          { p: [-15, 7.4, -31.72] as [number, number, number], ry: 0, v: 5 },
          { p: [15, 7.4, -31.72] as [number, number, number], ry: 0, v: 0 },
          { p: [22, 7.4, -31.72] as [number, number, number], ry: 0, v: 3 },
          // South wall above the entrance (faces -Z)
          { p: [-24, 5.6, 25.74] as [number, number, number], ry: Math.PI, v: 1 },
          { p: [-18, 5.6, 25.74] as [number, number, number], ry: Math.PI, v: 4 },
          { p: [-12, 5.6, 25.74] as [number, number, number], ry: Math.PI, v: 0 },
          { p: [12, 5.6, 25.74] as [number, number, number], ry: Math.PI, v: 3 },
          { p: [18, 5.6, 25.74] as [number, number, number], ry: Math.PI, v: 5 },
          { p: [24, 5.6, 25.74] as [number, number, number], ry: Math.PI, v: 2 },
        ].map((f, i) => (
          <WallFresco
            key={`fresco-${i}`}
            position={f.p}
            rotationY={f.ry}
            variant={f.v}
          />
        ))}

        {/* Longitudinal Nave Colonnade Entablature Beams resting atop Pillars */}
        {[-6.8, 6.8].map((ex) => (
          <group key={`entab-${ex}`} position={[ex, 13.92, -3]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.96, 0.52, 58.6]} />
              <meshStandardMaterial color="#cbb99e" roughness={0.56} />
            </mesh>
            <mesh position={[0, -0.26, 0]}>
              <boxGeometry args={[1.06, 0.1, 58.6]} />
              <meshStandardMaterial color="#b38a42" metalness={0.68} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* ================= LUMINOUS PARADISE VAULTED CEILINGS ================= */}
        {/* North Nave Barrel Vault (Z = -32.2 to -3.8) */}
        <mesh
          position={[0, 13.8, -18.0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[6.82, 6.82, 28.4, 36, 1, true, Math.PI / 2, Math.PI]} />
          <meshStandardMaterial
            map={naveVaultTexture}
            emissive="#f5deb0"
            emissiveMap={naveVaultTexture}
            emissiveIntensity={0.34}
            roughness={0.58}
            side={THREE.BackSide}
          />
        </mesh>

        {/* South Nave Barrel Vault (Z = 9.8 to 26.2) */}
        <mesh
          position={[0, 13.8, 18.0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[6.82, 6.82, 16.4, 36, 1, true, Math.PI / 2, Math.PI]} />
          <meshStandardMaterial
            map={naveVaultTexture}
            emissive="#f5deb0"
            emissiveMap={naveVaultTexture}
            emissiveIntensity={0.34}
            roughness={0.58}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Transverse Gilded Nave Vault Ribs (skipping dome span -3.8..+9.8) */}
        {[-26, -18, -10, -3.85, 9.85, 16, 22].map((z) => (
          <group key={`nave-rib-${z}`} position={[0, 13.8, z]}>
            <mesh>
              <torusGeometry args={[6.76, 0.22, 12, 36, Math.PI]} />
              <meshStandardMaterial color="#d2c1a4" roughness={0.52} />
            </mesh>
            <mesh>
              <torusGeometry args={[6.56, 0.07, 8, 36, Math.PI]} />
              <meshStandardMaterial color="#cfa857" metalness={0.72} roughness={0.28} />
            </mesh>
          </group>
        ))}

        {/* West & East Wing Elliptical Coffered Paradise Vaults */}
        {[-16.5, 16.5].map((wx) => (
          <group key={`wing-vault-${wx}`} position={[wx, 13.8, -3]} scale={[1, 0.36, 1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry
                args={[9.72, 9.72, 58.6, 32, 1, true, Math.PI / 2, Math.PI]}
              />
              <meshStandardMaterial
                map={wingVaultTexture}
                emissive="#f3d8a4"
                emissiveMap={wingVaultTexture}
                emissiveIntensity={0.28}
                roughness={0.62}
                side={THREE.BackSide}
              />
            </mesh>
            {[-23, -15, -7, 1, 9, 17, 25].map((rz) => (
              <mesh key={`wrib-${rz}`} position={[0, 0, rz]}>
                <torusGeometry args={[9.64, 0.2, 10, 32, Math.PI]} />
                <meshStandardMaterial color="#c8b79b" roughness={0.55} />
              </mesh>
            ))}
          </group>
        ))}

        {/* ================= SOARING CENTRAL PARADISE DOME & CLERESTORY ================= */}
        <group position={[0, 13.8, 3]}>
          {/* Pendentive Spandrel Collar sealing the square bay corners cleanly to the dome */}
          <mesh geometry={pendentiveSpandrelGeo} position={[0, 0.04, 0]}>
            <meshStandardMaterial
              color="#d6c6aa"
              emissive="#b89b66"
              emissiveIntensity={0.14}
              roughness={0.52}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Four Gilded Pendentive Corner Rosettes */}
          {[
            [-5.55, -5.55],
            [5.55, -5.55],
            [-5.55, 5.55],
            [5.55, 5.55],
          ].map(([rx, rz], ri) => (
            <mesh key={`pend-ros-${ri}`} position={[rx, -0.02, rz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.48, 0.48, 0.08, 16]} />
              <meshStandardMaterial color="#cfa857" metalness={0.74} roughness={0.28} />
            </mesh>
          ))}

          {/* Lower Rotunda Golden Cornice Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[6.88, 0.32, 16, 48]} />
            <meshStandardMaterial color="#cfa857" metalness={0.74} roughness={0.26} />
          </mesh>

          {/* Illuminated 12-Window Stained Glass Clerestory Drum (Y = 13.8 to 15.8) */}
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[6.86, 6.86, 2.0, 48, 1, true]} />
            <meshStandardMaterial
              map={clerestoryTexture}
              emissive="#ffe3a8"
              emissiveMap={clerestoryTexture}
              emissiveIntensity={0.85}
              roughness={0.32}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Upper Rotunda Golden Cornice Ring (Y = 15.8) */}
          <mesh position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[6.82, 0.25, 14, 48]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.74} roughness={0.26} />
          </mesh>

          {/* Paradise Fresco Dome Cupola (Y = 15.8 up to Oculus at Y = 22.48) */}
          <mesh position={[0, 2.0, 0]}>
            <sphereGeometry
              args={[6.84, 48, 24, 0, Math.PI * 2, 0.24, Math.PI * 0.5 - 0.24]}
            />
            <meshStandardMaterial
              map={paradiseDomeTexture}
              emissive="#ffe6b8"
              emissiveMap={paradiseDomeTexture}
              emissiveIntensity={0.44}
              roughness={0.48}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* 12 Sweeping Golden Dome Ribs */}
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <mesh
              key={`rib-${idx}`}
              position={[0, 2.0, 0]}
              rotation={[0, (idx / 6) * Math.PI, 0]}
            >
              <torusGeometry args={[6.76, 0.085, 8, 40, Math.PI]} />
              <meshStandardMaterial color="#d9b45a" metalness={0.76} roughness={0.24} />
            </mesh>
          ))}

          {/* Radiant Golden Oculus Ring & Heavenward Lantern Cupola */}
          <mesh position={[0, 8.64, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.64, 0.18, 12, 32]} />
            <meshStandardMaterial color="#e0be6c" metalness={0.78} roughness={0.22} />
          </mesh>
          {/* Glowing Sunlit Lantern Shaft above the Oculus */}
          <mesh position={[0, 9.5, 0]}>
            <cylinderGeometry args={[1.55, 1.58, 1.8, 28, 1, true]} />
            <meshBasicMaterial color="#fff6db" side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, 10.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.6, 28]} />
            <meshBasicMaterial color="#fffaf0" />
          </mesh>
        </group>

        {/* Grand North Apse Rose Stained Glass Window (cleanly above apse frieze) */}
        <group position={[0, 12.75, -31.65]}>
          <mesh>
            <torusGeometry args={[2.55, 0.22, 14, 40]} />
            <meshStandardMaterial color="#b38a42" metalness={0.68} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, -0.04]}>
            <torusGeometry args={[2.76, 0.16, 12, 40]} />
            <meshStandardMaterial color="#9e8c72" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <circleGeometry args={[2.46, 40]} />
            <meshStandardMaterial
              map={roseWindowTexture}
              emissive="#f2c474"
              emissiveMap={roseWindowTexture}
              emissiveIntensity={1.15}
              roughness={0.25}
            />
          </mesh>
        </group>

        {/* North Apse Architectural Pilasters & Molded Stringcourse */}
        {[-8.5, -1.85, 1.85, 8.5].map((px) => (
          <mesh key={`apse-pil-${px}`} position={[px, 9.5, -31.68]} receiveShadow>
            <boxGeometry args={[0.55, 11.0, 0.36]} />
            <meshStandardMaterial map={limestoneTexture} color="#baa78c" roughness={0.68} />
          </mesh>
        ))}
        <mesh position={[0, 9.95, -31.62]}>
          <boxGeometry args={[52, 0.22, 0.32]} />
          <meshStandardMaterial color="#9e763e" metalness={0.55} roughness={0.38} />
        </mesh>

        {/* Stained Glass Lancet Windows along East & West Clerestory */}
        {[-14, -4, 6, 16].map((z) => (
          <React.Fragment key={`win-${z}`}>
            {[
              { x: -25.62, ry: Math.PI / 2 },
              { x: 25.62, ry: -Math.PI / 2 },
            ].map(({ x, ry }) => (
              <group key={x} position={[x, 8.8, z]} rotation={[0, ry, 0]}>
                {/* Recessed Walnut Frame */}
                <mesh position={[0, 0, -0.04]}>
                  <boxGeometry args={[3.72, 7.45, 0.14]} />
                  <meshStandardMaterial color="#3c2a1d" roughness={0.6} />
                </mesh>
                {/* Luminous Stained-Glass Lancet (placed cleanly in front of frame face!) */}
                <mesh position={[0, 0, 0.042]}>
                  <planeGeometry args={[3.28, 6.96]} />
                  <meshStandardMaterial
                    map={stainedGlassTexture}
                    emissive="#f0bd66"
                    emissiveMap={stainedGlassTexture}
                    emissiveIntensity={1.15}
                    roughness={0.24}
                  />
                </mesh>
                {/* Center Stone & Brass Vertical Mullion + Transom */}
                <mesh position={[0, 0, 0.068]}>
                  <boxGeometry args={[0.09, 7.0, 0.06]} />
                  <meshStandardMaterial color="#2c1d13" roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.6, 0.068]}>
                  <boxGeometry args={[3.32, 0.09, 0.06]} />
                  <meshStandardMaterial color="#2c1d13" roughness={0.55} />
                </mesh>
                {/* Carved Limestone & Brass Window Sill */}
                <mesh position={[0, -3.72, 0.12]}>
                  <boxGeometry args={[3.96, 0.22, 0.34]} />
                  <meshStandardMaterial color="#cbb99e" roughness={0.52} />
                </mesh>
                <mesh position={[0, 3.72, 0.09]}>
                  <boxGeometry args={[3.9, 0.16, 0.26]} />
                  <meshStandardMaterial color="#b38a42" metalness={0.66} roughness={0.3} />
                </mesh>
              </group>
            ))}
          </React.Fragment>
        ))}

        {/* Grand Colonnade Pillars, Brass Collar Rings, Sconces & Wing Banners */}
        {NAV_PILLARS.map(([px, pz], i) => (
          <group key={`pillar-${i}`} position={[px, 0, pz]}>
            <CylinderCollider args={[6.8, 0.58]} position={[0, 6.8, 0]} />
            {/* Tiered Marble Plinth */}
            <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.45, 0.7, 1.45]} />
              <meshStandardMaterial color="#a6967d" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.78, 0]} castShadow>
              <boxGeometry args={[1.22, 0.22, 1.22]} />
              <meshStandardMaterial color="#9e763e" metalness={0.55} roughness={0.35} />
            </mesh>
            {/* Fluted Column Shaft */}
            <mesh position={[0, 7.1, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.48, 0.56, 12.6, 20]} />
              <meshStandardMaterial
                map={limestoneTexture}
                color="#cbb99e"
                roughness={0.58}
              />
            </mesh>
            {/* Bronze necking ring & Carved Capital */}
            <mesh position={[0, 12.9, 0]}>
              <cylinderGeometry args={[0.56, 0.52, 0.18, 16]} />
              <meshStandardMaterial color="#b38a42" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 13.45, 0]} castShadow>
              <boxGeometry args={[1.48, 0.68, 1.48]} />
              <meshStandardMaterial color="#b5a48a" roughness={0.6} />
            </mesh>

            {/* Ornate Bronze Pillar Sconce Lantern */}
            <group position={[px < 0 ? 0.64 : -0.64, 3.25, 0]}>
              <mesh position={[px < 0 ? -0.14 : 0.14, 0, 0]}>
                <boxGeometry args={[0.28, 0.06, 0.06]} />
                <meshStandardMaterial color="#9c753d" metalness={0.7} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.16, 14, 14]} />
                <meshStandardMaterial
                  color="#fff0ca"
                  emissive="#ffbe5c"
                  emissiveIntensity={1.85}
                />
              </mesh>
            </group>

            {/* Hanging Illustrated Scripture Banners on every colonnade pillar */}
            {pillarBannerTexs[i] && (
              <group position={[px < 0 ? -0.05 : 0.05, 8.3, 0.64]}>
                <mesh position={[0, 1.85, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 1.9, 10]} />
                  <meshStandardMaterial color="#b38a42" metalness={0.72} roughness={0.3} />
                </mesh>
                <mesh>
                  <planeGeometry args={[1.7, 3.7]} />
                  <meshStandardMaterial
                    map={pillarBannerTexs[i]}
                    roughness={0.82}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            )}
          </group>
        ))}

        {/* Tiered Brass Chandeliers down the Central Nave */}
        <TieredChandelier position={[0, 11.4, 14.5]} />
        <TieredChandelier position={[0, 11.4, -7.5]} />

        {/* Entrance Arch Signage */}
        <mesh position={[0, 6.2, 25.6]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[6.6, 1.25]} />
          <meshStandardMaterial map={centralSignTex} roughness={0.38} />
        </mesh>

        {/* Decorative Olive Planters */}
        <DecorativePlanter position={[-4.5, 0, 22.5]} />
        <DecorativePlanter position={[4.5, 0, 22.5]} />
        <DecorativePlanter position={[-4.8, 0, -9.5]} />
        <DecorativePlanter position={[4.8, 0, -9.5]} />

        {/* Scholar Reading Tables with Banker Lamps in Outer Side Galleries */}
        <StudyReadingTable position={[-23.2, 0, 11.7]} walnutTexture={walnutTexture} />
        <StudyReadingTable position={[-23.2, 0, -1.2]} walnutTexture={walnutTexture} />
        <StudyReadingTable position={[23.2, 0, 11.7]} walnutTexture={walnutTexture} />
        <StudyReadingTable position={[23.2, 0, -1.2]} walnutTexture={walnutTexture} />

        {/* Quiet Nave Reading Benches */}
        <NaveReadingBench position={[-4.3, 0, 14]} walnutTexture={walnutTexture} />
        <NaveReadingBench position={[4.3, 0, 14]} walnutTexture={walnutTexture} />
      </group>

      {/* ================= CENTRAL ILLUMINATED BIBLE MONUMENT ================= */}
      <group position={[0, 0, 3]}>
        <CylinderCollider args={[0.05, 3.65]} position={[0, 0.05, 0]} />
        <mesh position={[0, 0.05, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[3.55, 3.75, 0.1, 8]} />
          <meshPhysicalMaterial
            color="#d8cab0"
            roughness={0.26}
            clearcoat={0.75}
          />
        </mesh>

        <CylinderCollider args={[0.05, 2.6]} position={[0, 0.15, 0]} />
        <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.5, 2.7, 0.1, 8]} />
          <meshPhysicalMaterial
            color="#e4d8c2"
            roughness={0.24}
            clearcoat={0.75}
          />
        </mesh>

        {/* Concentric Bronze Inlay Rings on Dais */}
        <mesh position={[0, 0.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 1.82, 32]} />
          <meshStandardMaterial color="#c9a252" metalness={0.72} roughness={0.28} />
        </mesh>

        {/* Four Corner Sanctuary Brass Candelabras on the Dais */}
        {[
          [-1.9, -1.9],
          [1.9, -1.9],
          [-1.9, 1.9],
          [1.9, 1.9],
        ].map(([cx, cz], i) => (
          <group key={`candelabra-${i}`} position={[cx, 0.2, cz]}>
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.12, 1.2, 10]} />
              <meshStandardMaterial color="#a67e3e" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 1.28, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial
                color="#fff1cb"
                emissive="#ffbe5c"
                emissiveIntensity={1.9}
              />
            </mesh>
          </group>
        ))}

        {/* Carved Lectern Pedestal */}
        <CuboidCollider args={[0.55, 0.65, 0.55]} position={[0, 0.85, 0]} />
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.6, 1.05, 16]} />
          <meshStandardMaterial map={walnutTexture} color="#2d1d14" roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.18, 0.12, 0.88]} />
          <meshStandardMaterial color="#b38a42" metalness={0.72} roughness={0.28} />
        </mesh>

        {/* Open Illuminated Polyglot Bible */}
        <Interactable
          target={lecternTarget}
          onInteract={() =>
            interactWithWorldBook({
              id: 'central-lectern',
              osis: 'John',
              bookName: 'Holy Bible',
              color: '#4e2118',
              chapter: 1,
              verse: 1,
              worldPos: [0, 1.39, 3],
              rotationY: 0,
              kind: 'lectern',
            })
          }
          position={[0, 1.39, 0]}
        >
          <group rotation={[0.28, 0, 0]} visible={reachingId !== 'central-lectern'}>
            <mesh castShadow>
              <boxGeometry args={[1.04, 0.08, 0.7]} />
              <meshStandardMaterial color="#4e2118" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <planeGeometry args={[0.94, 0.64]} />
              <meshStandardMaterial
                map={pageTexture}
                emissive="#f5deb0"
                emissiveIntensity={0.28}
                roughness={0.62}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.052, 0]}>
              <planeGeometry args={[0.94, 0.64]} />
              <meshStandardMaterial
                map={pageTexture}
                emissive="#f5deb0"
                emissiveIntensity={0.28}
                roughness={0.62}
              />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[1.28, 0.52, 0.92]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        </Interactable>
      </group>

      {/* ================= SUBTLE SCRIPTURE DISPLAY PLAQUES ================= */}
      {[
        {
          id: 'plaque-psalm',
          pos: [-6.1, 1.65, 10] as [number, number, number],
          rotY: Math.PI / 2,
          title: 'Lamp Unto My Feet',
          ref: 'Psalm 119:105',
          body: 'Thy word is a lamp unto my feet, and a light unto my path.',
        },
        {
          id: 'plaque-isaiah',
          pos: [6.1, 1.65, 10] as [number, number, number],
          rotY: -Math.PI / 2,
          title: 'The Word Endures Forever',
          ref: 'Isaiah 40:8',
          body: 'The grass withereth, the flower fadeth: but the word of our God shall stand for ever.',
        },
      ].map((plaque) => (
        <Interactable
          key={plaque.id}
          position={plaque.pos}
          rotation={[0, plaque.rotY, 0]}
          target={{
            id: plaque.id,
            type: 'world_plaque',
            title: plaque.title,
            prompt: `Press E to Read ${plaque.ref}`,
            subtitle: plaque.title,
            plaqueTitle: plaque.title,
            plaqueRef: plaque.ref,
            plaqueBody: plaque.body,
            priority: 3,
          }}
          onInteract={() =>
            openPlaque({
              title: plaque.title,
              reference: plaque.ref,
              body: plaque.body,
            })
          }
        >
          <mesh>
            <boxGeometry args={[1.58, 0.74, 0.08]} />
            <meshStandardMaterial color="#8c683a" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.44, 0.6]} />
            <meshStandardMaterial
              map={getSignageTexture(plaque.ref.toUpperCase(), plaque.title)}
              emissive="#8a6830"
              emissiveIntensity={0.26}
              roughness={0.38}
            />
          </mesh>
        </Interactable>
      ))}

      {/* ================= BOOKSHELVES & ALL 100% INTERACTIVE BOOKS ================= */}
      {LIBRARY_STACKS.map((stack) => (
        <BookshelfStack
          key={stack.id}
          id={stack.id}
          position={[stack.x, 0, stack.z]}
          southSign={stack.southSign}
          northSign={stack.northSign}
        />
      ))}

      <BookendsInstanced stacks={stackPositions} />

      {/* Every single upright book on every shelf across all 14 bookcase faces */}
      <UprightShelfBooks />

      {/* Showcase waist-ledge & landmark pedestal volumes for all 66 canonical books */}
      {BIBLE_BOOKS.map((book) => (
        <BibleBookObject key={book.osis} book={book} />
      ))}

      {/* ================= GRAND NORTH STAIRCASE & UPPER MEZZANINE ================= */}
      <group>
        <CuboidCollider
          args={[3.1, 0.2, stairLen / 2]}
          position={[
            0,
            2.1 - 0.2 * Math.cos(stairTheta),
            -15.5 - 0.2 * Math.sin(stairTheta),
          ]}
          rotation={[stairTheta, 0, 0]}
        />
        <CuboidCollider args={[0.25, 2.8, 5.2]} position={[-3.35, 2.8, -15.5]} />
        <CuboidCollider args={[0.25, 2.8, 5.2]} position={[3.35, 2.8, -15.5]} />

        {Array.from({ length: 18 }).map((_, i) => {
          const t = (i + 0.5) / 18;
          const stepY = t * 4.2 - 0.12;
          const stepZ = -10.5 - t * 10.0;
          return (
            <mesh key={`step-${i}`} position={[0, stepY, stepZ]} receiveShadow castShadow>
              <boxGeometry args={[6.2, 0.24, 0.62]} />
              <meshStandardMaterial color="#dcd0b8" roughness={0.32} />
            </mesh>
          );
        })}

        {[-3.3, 3.3].map((bx) => (
          <mesh
            key={`rail-${bx}`}
            position={[bx, 2.65, -15.5]}
            rotation={[stairTheta, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.32, 0.95, stairLen]} />
            <meshStandardMaterial color="#baa98d" roughness={0.55} />
          </mesh>
        ))}

        {/* Upper Mezzanine Floor Deck */}
        <CuboidCollider args={[26, 0.25, 6]} position={[0, 3.95, -26.5]} />
        <mesh position={[0, 4.18, -26.5]} receiveShadow>
          <boxGeometry args={[52, 0.16, 12]} />
          <meshPhysicalMaterial
            map={marbleTexture}
            roughness={0.24}
            clearcoat={0.75}
          />
        </mesh>

        {/* Turned Mezzanine Balustrades overlooking the Nave */}
        {[
          { cx: -14.6, width: 22.8 },
          { cx: 14.6, width: 22.8 },
        ].map(({ cx, width }) => (
          <group key={`bal-${cx}`}>
            <CuboidCollider args={[width / 2, 0.75, 0.25]} position={[cx, 4.95, -20.5]} />
            {/* Top handrail & bottom curb */}
            <mesh position={[cx, 5.2, -20.5]} castShadow>
              <boxGeometry args={[width, 0.14, 0.34]} />
              <meshStandardMaterial color="#baa98d" roughness={0.52} />
            </mesh>
            <mesh position={[cx, 4.32, -20.5]} castShadow>
              <boxGeometry args={[width, 0.16, 0.34]} />
              <meshStandardMaterial color="#a8977c" roughness={0.58} />
            </mesh>
            {/* Carved Stone Balusters */}
            {Array.from({ length: 14 }).map((_, bi) => {
              const bx = cx - width / 2 + 0.8 + bi * (width / 14);
              return (
                <mesh key={bi} position={[bx, 4.76, -20.5]} castShadow>
                  <cylinderGeometry args={[0.075, 0.1, 0.76, 8]} />
                  <meshStandardMaterial color="#cbb99e" roughness={0.58} />
                </mesh>
              );
            })}
          </group>
        ))}

        {/* North Apse Signboard (framed cleanly between portals & Rose Window) */}
        <group position={[0, 9.18, -31.58]}>
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[6.4, 1.12, 0.12]} />
            <meshStandardMaterial color="#8f6b3e" metalness={0.58} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[6.15, 0.94]} />
            <meshStandardMaterial map={apseSignTex} roughness={0.38} />
          </mesh>
        </group>

        {/* Twin Biblical World Portals + Grand Worlds Archive (apse) */}
        <WorldPortalArch worldId="eden" position={[-4.35, 4.26, -29.0]} />
        <WorldPortalArch worldId="galilee" position={[4.35, 4.26, -29.0]} />
        <CatalogPortal id="worlds-archive-portal-apse" position={[0, 4.26, -29.0]} />

        {/* Entrance Worlds Archive Portal (ground floor, facing arriving pilgrims) */}
        <CatalogPortal
          id="worlds-archive-portal-entrance"
          position={[0, 0, 24.0]}
          rotationY={Math.PI}
          scale={0.92}
        />

        {/* Noah's Ark World Portal (ground floor west of entrance) */}
        <WorldPortalArch
          worldId="ark"
          position={[-8.5, 0, 24.0]}
          rotationY={Math.PI}
        />

        {/* Golgotha & Empty Tomb World Portal (ground floor east of entrance) */}
        <WorldPortalArch
          worldId="calvary"
          position={[8.5, 0, 24.0]}
          rotationY={Math.PI}
        />

        {/* Upper Mezzanine West Alcove — Bible Knowledge Quiz Lectern */}
        <group position={[-15.5, 4.2, -26]}>
          <CuboidCollider args={[0.55, 0.6, 0.55]} position={[0, 0.6, 0]} />
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.85, 1.1, 0.75]} />
            <meshStandardMaterial map={walnutTexture} color="#2f1f16" roughness={0.52} />
          </mesh>
          <Interactable
            target={quizTarget}
            onInteract={() => setActivePanel('quiz')}
            position={[0, 1.2, 0]}
          >
            <mesh rotation={[-0.25, 0, 0]} castShadow>
              <boxGeometry args={[0.56, 0.08, 0.42]} />
              <meshStandardMaterial
                color="#8c672f"
                emissive="#c9a252"
                emissiveIntensity={0.28}
                roughness={0.38}
              />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <planeGeometry args={[1.6, 0.42]} />
              <meshStandardMaterial
                map={getSignageTexture('BIBLE KNOWLEDGE QUIZ', 'Test Your Scripture Wisdom')}
                roughness={0.38}
              />
            </mesh>
          </Interactable>
        </group>

        {/* Upper Mezzanine East Alcove — Hidden Discovery Scroll */}
        <group position={[18.5, 4.2, -27]}>
          <CuboidCollider args={[1.6, 1.4, 0.2]} position={[-1.4, 1.4, 2.2]} />
          <mesh position={[-1.4, 1.4, 2.2]} castShadow>
            <boxGeometry args={[3.2, 2.8, 0.22]} />
            <meshStandardMaterial map={walnutTexture} color="#281a12" roughness={0.58} />
          </mesh>

          <CuboidCollider args={[0.45, 0.55, 0.45]} position={[0, 0.55, 0]} />
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.42, 1.1, 14]} />
            <meshStandardMaterial color="#9c753d" metalness={0.52} roughness={0.38} />
          </mesh>
          <Interactable
            target={hiddenScrollMezzTarget}
            onInteract={() => {
              const isNew = recordHiddenDiscovery('isaiah-scroll-mezzanine');
              openPlaque({
                title: 'Great Isaiah Scroll — Hidden Discovery',
                reference: 'Isaiah 40:8',
                body: 'The grass withereth, the flower fadeth: but the word of our God shall stand for ever.\n\nHistorically preserved among the Dead Sea Scrolls at Qumran, the Great Isaiah Scroll is one of the oldest complete surviving copies of a biblical book.',
              });
              if (isNew) {
                pushNotification({
                  kind: 'quest',
                  title: 'Hidden Scripture Discovered',
                  subtitle: 'Great Isaiah Scroll in the East Scriptorium',
                });
              }
            }}
            position={[0, 1.2, 0]}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.65, 16]} />
              <meshStandardMaterial
                color="#ead9b7"
                emissive="#c9a252"
                emissiveIntensity={0.32}
                roughness={0.68}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.8, 0.5, 0.6]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </Interactable>
        </group>
      </group>

      {/* Ground-floor Hidden West Sanctuary Alcove */}
      <group position={[-22.5, 0, -14]}>
        <CuboidCollider args={[0.45, 0.55, 0.45]} position={[0, 0.55, 0]} />
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.42, 1.1, 14]} />
          <meshStandardMaterial color="#8f6b3e" metalness={0.5} roughness={0.38} />
        </mesh>
        <Interactable
          target={hiddenScrollWestTarget}
          onInteract={() => {
            const isNew = recordHiddenDiscovery('psalm-scroll-west');
            openPlaque({
              title: 'West Sanctuary Wisdom Scroll',
              reference: 'Psalm 119:105',
              body: 'Thy word is a lamp unto my feet, and a light unto my path.',
            });
            if (isNew) {
              pushNotification({
                kind: 'quest',
                title: 'Hidden Scripture Discovered',
                subtitle: 'Found the West Sanctuary Wisdom Scroll',
              });
            }
          }}
          position={[0, 1.2, 0]}
        >
          <mesh rotation={[0, 0.4, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.62, 16]} />
            <meshStandardMaterial
              color="#ead9b7"
              emissive="#c9a252"
              emissiveIntensity={0.28}
              roughness={0.68}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.8, 0.5, 0.6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </Interactable>
      </group>
    </>
  );
};

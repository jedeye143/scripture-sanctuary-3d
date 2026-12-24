import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { SPINE_ATLAS_SPECS, UPRIGHT_SHELF_VOLUMES, type UprightBookVolume } from '../data/shelfVolumes';
import type { BibleBookMeta, InteractableTarget } from '../types';
import { useBibleStore } from '../stores/useBibleStore';
import { useGameStore } from '../stores/useGameStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { interactWithWorldBook } from '../utils/bookInteraction';
import { resolveGraphicsQuality } from '../utils/graphicsQuality';
import { Interactable, useInteractableRegistry } from './InteractableContext';
import {
  buildSpineAtlases,
  getBookCoverTexture,
  getLeatherBoardTexture,
  getPaperEdgesTexture,
  getSignageTexture,
  getWalnutWoodTexture,
} from './proceduralTextures';

interface BibleBookObjectProps {
  book: BibleBookMeta;
}

export const BibleBookObject: React.FC<BibleBookObjectProps> = ({ book }) => {
  const discovered = useBibleStore((s) => s.discoveredBooks.includes(book.osis));
  const interactTargetId = useGameStore((s) => s.interactTarget?.id);
  const reachingId = useGameStore((s) => s.reachingBook?.id);
  const isTargeted = interactTargetId === `book:${book.osis}`;
  const isPickedUp = reachingId === `book:${book.osis}`;

  const bookMeshRef = useRef<THREE.Group>(null);
  const glowMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const coverTexture = useMemo(
    () =>
      getBookCoverTexture(book.name, book.osis, book.color, discovered, {
        testament: book.testament,
        category: book.category,
        chapters: book.chapters,
        description: book.description,
      }),
    [book, discovered],
  );
  const walnutTexture = useMemo(() => getWalnutWoodTexture(), []);
  const paperEdgesTex = useMemo(() => getPaperEdgesTexture(), []);
  const pedestalSignTex = useMemo(
    () =>
      book.onPedestal
        ? getSignageTexture(
            book.name.toUpperCase(),
            `${book.testament === 'OT' ? 'Old Testament' : 'New Testament'} · ${book.chapters} Ch.`,
          )
        : null,
    [book.onPedestal, book.name, book.testament, book.chapters],
  );

  const target: InteractableTarget = useMemo(
    () => ({
      id: `book:${book.osis}`,
      type: 'book',
      title: book.name,
      prompt: `Press E to Explore ${book.name}`,
      subtitle: `${book.testament === 'OT' ? 'Old Testament' : 'New Testament'} · ${book.category} · ${book.chapters} Ch. · ${book.verses} Vrs · Key ${book.keyVerseRef}`,
      priority: book.onPedestal ? 3 : 2,
      osis: book.osis,
      worldPos: book.onPedestal
        ? [book.position[0], 1.09, book.position[2]]
        : book.position,
      worldRotationY: book.rotationY,
      bookColor: book.color,
      bookKind: book.onPedestal ? 'pedestal' : 'shelf',
    }),
    [book],
  );

  useFrame(({ clock }) => {
    if (bookMeshRef.current) {
      if (book.onPedestal) {
        const lift = isTargeted ? 0.08 : 0.04;
        bookMeshRef.current.position.y = THREE.MathUtils.lerp(
          bookMeshRef.current.position.y,
          lift + Math.sin(clock.getElapsedTime() * 1.4 + book.id) * 0.012,
          0.14,
        );
      } else {
        const targetZ = isTargeted ? 0.085 : 0;
        const targetY = isTargeted ? 0.02 : 0;
        bookMeshRef.current.position.z = THREE.MathUtils.lerp(
          bookMeshRef.current.position.z,
          targetZ,
          0.16,
        );
        bookMeshRef.current.position.y = THREE.MathUtils.lerp(
          bookMeshRef.current.position.y,
          targetY,
          0.16,
        );
      }
    }
    if (glowMatRef.current) {
      const targetEmissive = isTargeted ? 0.56 : discovered ? 0.14 : 0.04;
      glowMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        glowMatRef.current.emissiveIntensity,
        targetEmissive,
        0.16,
      );
    }
  });

  if (book.onPedestal) {
    return (
      <group position={[book.position[0], 0, book.position[2]]} rotation={[0, book.rotationY, 0]}>
        <CuboidCollider args={[0.48, 0.55, 0.48]} position={[0, 0.55, 0]} />

        {/* Carved Walnut, Marble & Bronze Pedestal Base */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.12, 0.96]} />
          <meshStandardMaterial color="#cbbba0" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.86, 0.1, 0.86]} />
          <meshStandardMaterial map={walnutTexture} color="#3a271c" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.58, 0.72, 0.58]} />
          <meshStandardMaterial map={walnutTexture} color="#2b1c14" roughness={0.56} />
        </mesh>
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.86, 0.1, 0.78]} />
          <meshStandardMaterial color="#9e763e" roughness={0.36} metalness={0.62} />
        </mesh>

        {/* Brass Nameplate on Pedestal Front */}
        {pedestalSignTex && (
          <mesh position={[0, 0.62, 0.295]}>
            <planeGeometry args={[0.48, 0.14]} />
            <meshStandardMaterial map={pedestalSignTex} roughness={0.38} metalness={0.25} />
          </mesh>
        )}

        {/* Interactive Highlighted Volume resting on angled cradle */}
        <Interactable
          target={target}
          onInteract={() =>
            interactWithWorldBook({
              id: target.id,
              osis: book.osis,
              bookName: book.name,
              color: book.color,
              chapter: 1,
              worldPos: [book.position[0], 1.16, book.position[2]],
              rotationY: book.rotationY,
              kind: 'pedestal',
            })
          }
          position={[0, 1.16, 0]}
        >
          {/* Angled brass reading rest clearing the pedestal top plate */}
          <mesh position={[0, -0.058, 0.005]} rotation={[0.22, 0, 0]}>
            <boxGeometry args={[0.45, 0.024, 0.52]} />
            <meshStandardMaterial color="#8a6529" metalness={0.6} roughness={0.35} />
          </mesh>
          <group ref={bookMeshRef} rotation={[0.22, 0, 0]} visible={!isPickedUp}>
            {/* Main leather cover board */}
            <mesh castShadow>
              <boxGeometry args={[0.46, 0.092, 0.58]} />
              <meshStandardMaterial
                ref={glowMatRef}
                color={book.color}
                emissive={isTargeted ? '#e6c06d' : '#63471b'}
                emissiveIntensity={0.08}
                roughness={0.46}
                metalness={0.18}
              />
            </mesh>
            {/* Dedicated right-side-up embossed cover plane on top (+Y) face */}
            <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.455, 0.575]} />
              <meshStandardMaterial
                map={coverTexture}
                emissive={isTargeted ? '#e6c06d' : '#8a6529'}
                emissiveIntensity={isTargeted ? 0.25 : 0.05}
                roughness={0.4}
                metalness={0.16}
              />
            </mesh>
            {/* Rounded Spine Ridge */}
            <mesh position={[-0.228, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.575, 12]} />
              <meshStandardMaterial color={book.color} roughness={0.45} />
            </mesh>
            {/* Gilt Cream Page Block */}
            <mesh position={[0.018, 0, 0]}>
              <boxGeometry args={[0.425, 0.068, 0.54]} />
              <meshStandardMaterial map={paperEdgesTex} roughness={0.7} />
            </mesh>
            {/* Target selection rim */}
            {isTargeted && (
              <mesh>
                <boxGeometry args={[0.49, 0.115, 0.61]} />
                <meshBasicMaterial color="#ebd088" wireframe transparent opacity={0.55} />
              </mesh>
            )}
            {/* Invisible hit box */}
            <mesh>
              <boxGeometry args={[0.7, 0.4, 0.76]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        </Interactable>
      </group>
    );
  }

  return (
    <Interactable
      target={target}
      onInteract={() =>
        interactWithWorldBook({
          id: target.id,
          osis: book.osis,
          bookName: book.name,
          color: book.color,
          chapter: 1,
          worldPos: book.position,
          rotationY: book.rotationY,
          kind: 'shelf',
        })
      }
      position={book.position}
      rotation={[0, book.rotationY, 0]}
    >
      <group ref={bookMeshRef} visible={!isPickedUp}>
        {/* Angled bronze reading cradle */}
        <mesh position={[0, -0.145, 0.02]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.4, 0.024, 0.28]} />
          <meshStandardMaterial color="#8f6b3e" roughness={0.38} metalness={0.65} />
        </mesh>

        {/* Standing slightly tilted Bible Volume */}
        <mesh position={[0, 0.03, 0.05]} rotation={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.29, 0.37, 0.092]} />
          <meshStandardMaterial
            ref={glowMatRef}
            map={coverTexture}
            emissive={isTargeted ? '#e8c370' : '#8c692a'}
            emissiveIntensity={0.05}
            roughness={0.44}
            metalness={0.18}
          />
        </mesh>

        {/* Rounded spine ridge */}
        <mesh position={[-0.142, 0.03, 0.05]} rotation={[-0.22, 0, 0]}>
          <cylinderGeometry args={[0.046, 0.046, 0.368, 10]} />
          <meshStandardMaterial color={book.color} roughness={0.48} />
        </mesh>

        {/* Gilt Cream page edges */}
        <mesh position={[0.012, 0.03, 0.042]} rotation={[-0.22, 0, 0]}>
          <boxGeometry args={[0.26, 0.34, 0.068]} />
          <meshStandardMaterial map={paperEdgesTex} roughness={0.75} />
        </mesh>

        {/* Target highlight wireframe */}
        {isTargeted && (
          <mesh position={[0, 0.03, 0.05]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.32, 0.4, 0.115]} />
            <meshBasicMaterial color="#ebd088" wireframe transparent opacity={0.55} />
          </mesh>
        )}

        {/* Generous invisible hit box */}
        <mesh position={[0, 0.03, 0.06]}>
          <boxGeometry args={[0.46, 0.5, 0.34]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </Interactable>
  );
};

// =========================================================================
// UPRIGHT INTERACTIVE SHELF BOOKS (ALL ~840 REAL VOLUMES ACROSS ALL SHELVES)
// =========================================================================

const slotGeoCache = new Map<string, THREE.BoxGeometry>();

function getAtlasSlotBoxGeometry(
  key: string,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
): THREE.BoxGeometry {
  const existing = slotGeoCache.get(key);
  if (existing) return existing;

  const geo = new THREE.BoxGeometry(1, 1, 1);
  const uv = geo.attributes.uv;
  // Group 4 (+Z front spine face) vertex indices: 16=(0,1), 17=(1,1), 18=(0,0), 19=(1,0)
  uv.setXY(16, u0, v1);
  uv.setXY(17, u1, v1);
  uv.setXY(18, u0, v0);
  uv.setXY(19, u1, v0);
  uv.needsUpdate = true;

  slotGeoCache.set(key, geo);
  return geo;
}

interface UprightVolumeMeshProps {
  vol: UprightBookVolume;
  geometry: THREE.BoxGeometry;
  materials: THREE.Material[];
  onMountMesh: (id: string, mesh: THREE.Mesh | null) => void;
}

const UprightVolumeMesh: React.FC<UprightVolumeMeshProps> = React.memo(
  ({ vol, geometry, materials, onMountMesh }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const isPickedUp = useGameStore((s) => s.reachingBook?.id === vol.id);
    const { registerInteractable, unregisterInteractable } =
      useInteractableRegistry();

    const target: InteractableTarget = useMemo(() => {
      const chDesc = vol.chapterLabel
        ? ` · Ch. ${vol.chapter} (${vol.chapterLabel})`
        : vol.chapter > 1
          ? ` · Ch. ${vol.chapter}`
          : '';
      return {
        id: vol.id,
        type: 'book',
        title: `${vol.bookName}${chDesc} (${vol.translationShort})`,
        prompt: `Press E to Read ${vol.bookName}${
          vol.chapter > 1 || vol.chapterLabel ? ` ${vol.chapter}` : ''
        } (${vol.translationShort})`,
        subtitle: `${vol.translationName}${
          vol.chapterLabel ? ` · ${vol.chapterLabel}` : ''
        } · ${vol.shelfLabel}`,
        priority: 2,
        osis: vol.osis,
        chapter: vol.chapter,
        translation: vol.translation,
        worldPos: vol.position,
        worldRotationY: vol.rotationY,
        bookColor: vol.leatherColor,
        bookKind: 'upright',
      };
    }, [vol]);

    useEffect(() => {
      const mesh = meshRef.current;
      if (!mesh) return;
      mesh.userData.__interactableId = vol.id;
      onMountMesh(vol.id, mesh);

      registerInteractable(vol.id, {
        object: mesh,
        target,
        worldPos: new THREE.Vector3(
          vol.position[0],
          vol.position[1],
          vol.position[2],
        ),
        onInteract: () =>
          interactWithWorldBook({
            id: vol.id,
            osis: vol.osis,
            bookName: vol.bookName,
            color: vol.leatherColor,
            chapter: vol.chapter,
            translation: vol.translation,
            worldPos: vol.position,
            rotationY: vol.rotationY,
            kind: 'upright',
          }),
      });

      return () => {
        onMountMesh(vol.id, null);
        unregisterInteractable(vol.id);
      };
    }, [
      vol,
      target,
      registerInteractable,
      unregisterInteractable,
      onMountMesh,
    ]);

    return (
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={materials}
        position={vol.position}
        rotation={[0, vol.rotationY, 0]}
        scale={vol.size}
        visible={!isPickedUp}
        castShadow
        receiveShadow
      />
    );
  },
);

export const UprightShelfBooks: React.FC = () => {
  const quality = resolveGraphicsQuality(
    useSettingsStore((s) => s.graphicsQuality),
  );
  const interactTargetId = useGameStore((s) => s.interactTarget?.id);

  const meshMapRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const basePosMapRef = useRef<Map<string, UprightBookVolume>>(new Map());
  const activeIdRef = useRef<string | null>(null);
  const animatingIdsRef = useRef<Set<string>>(new Set());
  const highlightBoxRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    for (const v of UPRIGHT_SHELF_VOLUMES) {
      basePosMapRef.current.set(v.id, v);
    }
  }, []);

  useEffect(() => {
    if (activeIdRef.current !== interactTargetId) {
      if (activeIdRef.current && activeIdRef.current.startsWith('vol:')) {
        animatingIdsRef.current.add(activeIdRef.current);
      }
      if (interactTargetId && interactTargetId.startsWith('vol:')) {
        animatingIdsRef.current.add(interactTargetId);
      }
      activeIdRef.current = interactTargetId ?? null;
    }
  }, [interactTargetId]);

  const registerMesh = useMemo(
    () => (id: string, mesh: THREE.Mesh | null) => {
      if (mesh) meshMapRef.current.set(id, mesh);
      else meshMapRef.current.delete(id);
    },
    [],
  );

  const atlasBundle = useMemo(
    () => buildSpineAtlases(SPINE_ATLAS_SPECS, quality === 'low'),
    [quality],
  );

  const sharedMaterialsByAtlas = useMemo(() => {
    const leatherTex = getLeatherBoardTexture();
    const paperTex = getPaperEdgesTexture();

    const leatherMat = new THREE.MeshStandardMaterial({
      map: leatherTex,
      color: '#5a3a29',
      roughness: 0.65,
      metalness: 0.06,
    });
    const paperMat = new THREE.MeshStandardMaterial({
      map: paperTex,
      roughness: 0.72,
      metalness: 0.04,
    });

    return atlasBundle.textures.map((atlasTex) => {
      const spineMat = new THREE.MeshStandardMaterial({
        map: atlasTex,
        roughness: 0.48,
        metalness: 0.14,
      });
      // BoxGeometry 6 faces: [+X, -X, +Y, -Y, +Z(spine), -Z(pages)]
      return [leatherMat, leatherMat, paperMat, leatherMat, spineMat, paperMat];
    });
  }, [atlasBundle]);

  // Single shared animator for active & recently active shelf books
  useFrame(() => {
    const curId = activeIdRef.current;

    for (const id of Array.from(animatingIdsRef.current)) {
      const mesh = meshMapRef.current.get(id);
      const vol = basePosMapRef.current.get(id);
      if (!mesh || !vol) {
        animatingIdsRef.current.delete(id);
        continue;
      }
      const pullDir = vol.rotationY === 0 ? 1 : -1;
      const goalZ =
        id === curId ? vol.position[2] + pullDir * 0.085 : vol.position[2];
      mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, goalZ, 0.2);

      if (id !== curId && Math.abs(mesh.position.z - goalZ) < 0.002) {
        mesh.position.z = goalZ;
        animatingIdsRef.current.delete(id);
      }
    }

    const hlBox = highlightBoxRef.current;
    if (curId && curId.startsWith('vol:')) {
      const curMesh = meshMapRef.current.get(curId);
      const curVol = basePosMapRef.current.get(curId);
      if (curMesh && curVol) {
        if (hlBox) {
          hlBox.visible = true;
          hlBox.position.copy(curMesh.position);
          hlBox.rotation.copy(curMesh.rotation);
          hlBox.scale.set(
            curVol.size[0] + 0.018,
            curVol.size[1] + 0.018,
            curVol.size[2] + 0.018,
          );
        }
        return;
      }
    }
    if (hlBox) hlBox.visible = false;
  });

  return (
    <group>
      {UPRIGHT_SHELF_VOLUMES.map((vol) => {
        const slot = atlasBundle.slotMap.get(vol.atlasSpecId);
        if (!slot) return null;
        const geo = getAtlasSlotBoxGeometry(
          `${vol.atlasSpecId}:${quality === 'low' ? 'l' : 'h'}`,
          slot.u0,
          slot.v0,
          slot.u1,
          slot.v1,
        );
        const mats = sharedMaterialsByAtlas[slot.atlasIndex];
        return (
          <UprightVolumeMesh
            key={vol.id}
            vol={vol}
            geometry={geo}
            materials={mats}
            onMountMesh={registerMesh}
          />
        );
      })}

      {/* Single shared wireframe highlight mesh for whichever upright book is targeted */}
      <mesh ref={highlightBoxRef} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ebd088" wireframe transparent opacity={0.65} />
      </mesh>
    </group>
  );
};

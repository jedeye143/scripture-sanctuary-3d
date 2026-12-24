import React, { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { BOOK_WORLD_BY_OSIS } from '../data/bookWorlds';
import { useBookWorldStore } from '../stores/useBookWorldStore';
import { useGameStore } from '../stores/useGameStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { resolveGraphicsQuality } from '../utils/graphicsQuality';
import { InteractableProvider } from './InteractableContext';
import { LibraryScene } from './LibraryScene';
import { PlayerController } from './PlayerController';
import { ReachingBookRig } from './ReachingBookRig';
import { BookWorldScene } from './worlds/BookWorldScene';
import { EdenScene } from './worlds/EdenScene';
import { GalileeScene } from './worlds/GalileeScene';
import { ArkScene } from './worlds/ArkScene';
import { CalvaryScene } from './worlds/CalvaryScene';

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

export const WorldCanvas: React.FC = () => {
  const currentWorld = useGameStore((s) => s.currentWorld);
  const activeBookWorldOsis = useBookWorldStore((s) => s.activeBookWorldOsis);
  const activeBookWorldConfig = activeBookWorldOsis
    ? BOOK_WORLD_BY_OSIS[activeBookWorldOsis] ?? null
    : null;
  const activePanel = useGameStore((s) => s.activePanel);
  const quality = resolveGraphicsQuality(
    useSettingsStore((s) => s.graphicsQuality),
  );
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const [webglError, setWebglError] = useState(false);

  const isOverlayActive = activePanel !== 'none' && activePanel !== 'home';

  const webglSupported = useMemo(() => detectWebGL(), []);

  // Tight pixel budgets — phones render far fewer pixels per frame for silky 60fps.
  const dpr: [number, number] =
    quality === 'high' ? [1, 1.75] : quality === 'medium' ? [0.9, 1.2] : [0.75, 0.95];

  if (!webglSupported || webglError) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#130e0b] p-6 text-center">
        <div className="max-w-md border border-[#c9a252]/30 bg-[#1c140f] p-8">
          <h2 className="font-serif-scripture text-2xl font-semibold text-[#f3ebd9]">
            3D View Unavailable
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#cbbba0]">
            WebGL hardware acceleration is unavailable or blocked in this browser.
            You can still use the full 66-book Bible Reader, Scripture Search,
            Quests, and Bible Knowledge Quiz directly below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setActivePanel('reader')}
              className="border border-[#c9a252]/60 bg-[#c9a252]/15 px-4 py-2 text-sm font-medium text-[#f6efe2] hover:bg-[#c9a252]/25"
            >
              Open Bible Reader
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('books')}
              className="border border-[#c9a252]/30 px-4 py-2 text-sm text-[#e1d4bc] hover:bg-white/5"
            >
              Browse 66 Books
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 h-full w-full select-none">
      <Canvas
        frameloop={isOverlayActive ? 'demand' : 'always'}
        shadows={quality === 'high'}
        dpr={dpr}
        camera={{ fov: 60, near: 0.1, far: 140 }}
        gl={{
          antialias: quality === 'high',
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
          stencil: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setWebglError(true);
          });
        }}
      >
        <InteractableProvider>
          <Suspense fallback={null}>
            <Physics
              key={activeBookWorldConfig ? `book:${activeBookWorldConfig.osis}` : currentWorld}
              gravity={[0, -18, 0]}
              paused={isOverlayActive}
            >
              <PlayerController />
              {activeBookWorldConfig ? (
                <BookWorldScene config={activeBookWorldConfig} />
              ) : (
                <>
                  {currentWorld === 'library' && <LibraryScene />}
                  {currentWorld === 'eden' && <EdenScene />}
                  {currentWorld === 'galilee' && <GalileeScene />}
                  {currentWorld === 'ark' && <ArkScene />}
                  {currentWorld === 'calvary' && <CalvaryScene />}
                </>
              )}
            </Physics>
            <ReachingBookRig />
          </Suspense>
        </InteractableProvider>
      </Canvas>
    </div>
  );
};

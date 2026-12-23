import React, { useRef, useState } from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { useBibleStore } from '../../stores/useBibleStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import { audioService } from '../../services/audioService';
import { interactWithWorldBook } from '../../utils/bookInteraction';

export const TouchControls: React.FC = () => {
  const hasEnteredWorld = useGameStore((s) => s.hasEnteredWorld);
  const activePanel = useGameStore((s) => s.activePanel);
  const interactTarget = useGameStore((s) => s.interactTarget);
  const setTouchMove = useGameStore((s) => s.setTouchMove);
  const addTouchLookDelta = useGameStore((s) => s.addTouchLookDelta);
  const touchSprint = useGameStore((s) => s.touchSprint);
  const setTouchSprint = useGameStore((s) => s.setTouchSprint);
  const triggerTouchJump = useGameStore((s) => s.triggerTouchJump);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const enterWorld = useGameStore((s) => s.enterWorld);
  const openPlaque = useGameStore((s) => s.openPlaque);
  const openBookReader = useBibleStore((s) => s.openBookReader);
  const recordHiddenDiscovery = useProgressionStore((s) => s.recordHiddenDiscovery);
  const recordWorldVisit = useProgressionStore((s) => s.recordWorldVisit);
  const unlockedWorlds = useProgressionStore((s) => s.unlockedWorlds);

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lookLastRef = useRef<{ x: number; y: number } | null>(null);

  if (!hasEnteredWorld || activePanel !== 'none') return null;

  const isTouchCapable =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.innerWidth < 900);

  if (!isTouchCapable) return null;

  const handleInteractTap = () => {
    if (!interactTarget) return;
    audioService.unlockAndStartAmbient();
    audioService.playInteract();
    if (interactTarget.type === 'book' && interactTarget.osis) {
      if (interactTarget.worldPos) {
        interactWithWorldBook({
          id: interactTarget.id,
          osis: interactTarget.osis,
          bookName: interactTarget.title,
          color: interactTarget.bookColor ?? '#5b2a1e',
          chapter: interactTarget.chapter ?? 1,
          translation: interactTarget.translation,
          worldPos: interactTarget.worldPos,
          rotationY: interactTarget.worldRotationY ?? 0,
          kind: interactTarget.bookKind ?? 'shelf',
        });
      } else {
        openBookReader(
          interactTarget.osis,
          interactTarget.chapter ?? 1,
          undefined,
          interactTarget.translation,
        );
      }
    } else if (interactTarget.type === 'lectern') {
      if (interactTarget.worldPos) {
        interactWithWorldBook({
          id: interactTarget.id,
          osis: 'John',
          bookName: 'Holy Bible',
          color: interactTarget.bookColor ?? '#4e2118',
          chapter: 1,
          verse: 1,
          worldPos: interactTarget.worldPos,
          rotationY: interactTarget.worldRotationY ?? 0,
          kind: 'lectern',
        });
      } else {
        openBookReader('John', 1, 1);
      }
    } else if (interactTarget.type === 'quiz') {
      setActivePanel('quiz');
    } else if (interactTarget.type === 'worlds_catalog') {
      setActivePanel('worlds');
    } else if (interactTarget.type === 'hidden_scroll' && interactTarget.discoveryId) {
      recordHiddenDiscovery(interactTarget.discoveryId);
      openPlaque({
        title: interactTarget.title,
        reference: interactTarget.subtitle ?? '',
        body: 'Thy word is a lamp unto my feet, and a light unto my path.',
      });
    } else if (interactTarget.type === 'portal' && interactTarget.worldId) {
      const targetWorld = interactTarget.worldId;
      if (targetWorld === 'library' || unlockedWorlds.includes(targetWorld)) {
        if (targetWorld !== 'library') recordWorldVisit(targetWorld);
        enterWorld(targetWorld, targetWorld !== 'library');
      }
    } else if (interactTarget.type === 'world_plaque') {
      openPlaque({
        title: interactTarget.plaqueTitle ?? interactTarget.title,
        reference: interactTarget.plaqueRef ?? interactTarget.subtitle ?? '',
        body:
          interactTarget.plaqueBody ??
          'Explore this passage in the Bible Reader.',
      });
    }
  };

  const handleJoyUpdate = (clientX: number, clientY: number) => {
    if (!joyOriginRef.current) return;
    const dx = clientX - joyOriginRef.current.x;
    const dy = clientY - joyOriginRef.current.y;
    const maxR = 34;
    const dist = Math.min(maxR, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle) * dist;
    const ny = Math.sin(angle) * dist;
    setKnobOffset({ x: nx, y: ny });
    setTouchMove(nx / maxR, -ny / maxR);
  };

  const resetJoy = () => {
    joyOriginRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    setTouchMove(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex items-end justify-between p-3 sm:p-4 safe-pad">
      {/* Right-half invisible full-height drag-to-look area for effortless mobile camera control */}
      <div
        className="pointer-events-auto fixed right-0 top-24 bottom-0 w-1/2 touch-none"
        onTouchStart={(e) => {
          audioService.unlockAndStartAmbient();
          const t = e.changedTouches[0];
          lookLastRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          if (!lookLastRef.current) return;
          const t = e.changedTouches[0];
          addTouchLookDelta(
            t.clientX - lookLastRef.current.x,
            t.clientY - lookLastRef.current.y,
          );
          lookLastRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={() => {
          lookLastRef.current = null;
        }}
        onTouchCancel={() => {
          lookLastRef.current = null;
        }}
      />

      {/* Left Virtual Movement Joystick */}
      <div
        className="pointer-events-auto relative z-20 h-24 w-24 sm:h-28 sm:w-28 rounded-full border border-[#c9a252]/45 bg-[#16100c]/60 backdrop-blur-[1px] touch-none"
        onTouchStart={(e) => {
          audioService.unlockAndStartAmbient();
          const t = e.changedTouches[0];
          const rect = e.currentTarget.getBoundingClientRect();
          joyOriginRef.current = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };
          handleJoyUpdate(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.changedTouches[0];
          handleJoyUpdate(t.clientX, t.clientY);
        }}
        onTouchEnd={resetJoy}
        onTouchCancel={resetJoy}
      >
        <div
          className="absolute left-1/2 top-1/2 h-10 w-10 sm:h-11 sm:w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e1c685]/70 bg-[#c9a252]/35 shadow"
          style={{
            transform: `translate(calc(-50% + ${knobOffset.x}px), calc(-50% + ${knobOffset.y}px))`,
          }}
        />
      </div>

      {/* Right Thumb-Friendly Action Buttons */}
      <div className="pointer-events-auto relative z-20 flex flex-col gap-2">
        {interactTarget && (
          <button
            type="button"
            onClick={handleInteractTap}
            className="min-h-[44px] min-w-[82px] border border-[#e1c685] bg-[#c9a252]/32 px-4 py-2 text-xs font-semibold text-[#fbf6ec] shadow-lg active:scale-95"
          >
            Interact
          </button>
        )}
        <button
          type="button"
          onClick={() => setTouchSprint(!touchSprint)}
          className={`min-h-[42px] min-w-[74px] border px-3.5 py-2 text-xs font-medium active:scale-95 ${
            touchSprint
              ? 'border-[#e1c685] bg-[#c9a252]/30 text-[#fbf6ec]'
              : 'border-[#c9a252]/40 bg-[#16100c]/75 text-[#d8cab0]'
          }`}
        >
          {touchSprint ? 'Sprinting' : 'Sprint'}
        </button>
        <button
          type="button"
          onClick={triggerTouchJump}
          className="min-h-[44px] min-w-[74px] border border-[#c9a252]/40 bg-[#16100c]/75 px-3.5 py-2 text-xs font-medium text-[#f3ebd9] active:scale-95"
        >
          Jump
        </button>
      </div>
    </div>
  );
};

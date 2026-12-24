import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { useBibleStore } from '../../stores/useBibleStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import { audioService } from '../../services/audioService';
import { interactWithWorldBook } from '../../utils/bookInteraction';

function findTouchById(
  touches: React.TouchList,
  id: number | null,
): React.Touch | null {
  if (id === null) return null;
  for (let i = 0; i < touches.length; i++) {
    if (touches[i].identifier === id) return touches[i];
  }
  return null;
}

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

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const joyTouchIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lookTouchIdRef = useRef<number | null>(null);
  const lookLastRef = useRef<{ x: number; y: number } | null>(null);

  const resetJoy = () => {
    joyTouchIdRef.current = null;
    joyOriginRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    useGameStore.getState().setTouchMove(0, 0);
  };

  const resetLook = () => {
    lookTouchIdRef.current = null;
    lookLastRef.current = null;
  };

  // Prevent stuck auto-walk when switching panels, unmounting, or backgrounding app
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        resetJoy();
        resetLook();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      resetJoy();
      resetLook();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasEnteredWorld || activePanel !== 'none') {
      resetJoy();
      resetLook();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasEnteredWorld, activePanel]);

  if (!hasEnteredWorld || activePanel !== 'none') return null;

  const isTouchCapable =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.innerWidth < 900);

  if (!isTouchCapable) return null;

  const handleInteractTap = () => {
    if (!interactTarget) return;
    resetJoy();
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
    } else if (
      interactTarget.type === 'hidden_scroll' &&
      interactTarget.discoveryId
    ) {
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
    const maxR = 36;
    const rawDist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxR, rawDist);
    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle) * clampedDist;
    const ny = Math.sin(angle) * clampedDist;
    setKnobOffset({ x: nx, y: ny });

    // Smooth radial deadzone + responsive gentle curve for natural walk/run control
    const norm = clampedDist / maxR;
    const deadzone = 0.08;
    if (norm < deadzone) {
      setTouchMove(0, 0);
      return;
    }
    const scaled = (norm - deadzone) / (1 - deadzone);
    const eased = Math.pow(scaled, 1.15);
    setTouchMove(Math.cos(angle) * eased, -Math.sin(angle) * eased);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex items-end justify-between p-3 sm:p-4 safe-pad select-none">
      {/* Right-half invisible drag-to-look area with isolated touch.identifier tracking */}
      <div
        className="pointer-events-auto fixed right-0 top-20 bottom-0 w-[55%] touch-none"
        onTouchStart={(e) => {
          if (lookTouchIdRef.current !== null) return;
          audioService.unlockAndStartAmbient();
          const t = e.changedTouches[0];
          if (!t) return;
          lookTouchIdRef.current = t.identifier;
          lookLastRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          const t = findTouchById(e.touches, lookTouchIdRef.current);
          if (!t || !lookLastRef.current) return;
          const dx = t.clientX - lookLastRef.current.x;
          const dy = t.clientY - lookLastRef.current.y;
          // Guard against abnormal OS touch jumps
          if (Math.abs(dx) < 120 && Math.abs(dy) < 120) {
            addTouchLookDelta(dx, dy);
          }
          lookLastRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (findTouchById(e.changedTouches, lookTouchIdRef.current)) {
            resetLook();
          }
        }}
        onTouchCancel={(e) => {
          if (findTouchById(e.changedTouches, lookTouchIdRef.current)) {
            resetLook();
          }
        }}
      />

      {/* Left Virtual Movement Joystick with isolated touch.identifier tracking */}
      <div
        className="pointer-events-auto relative z-20 h-24 w-24 sm:h-28 sm:w-28 rounded-full border border-[#c9a252]/45 bg-[#16100c]/55 touch-none select-none"
        onTouchStart={(e) => {
          if (joyTouchIdRef.current !== null) return;
          audioService.unlockAndStartAmbient();
          const t = e.changedTouches[0];
          if (!t) return;
          joyTouchIdRef.current = t.identifier;
          const rect = e.currentTarget.getBoundingClientRect();
          joyOriginRef.current = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };
          handleJoyUpdate(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = findTouchById(e.touches, joyTouchIdRef.current);
          if (!t) return;
          handleJoyUpdate(t.clientX, t.clientY);
        }}
        onTouchEnd={(e) => {
          if (findTouchById(e.changedTouches, joyTouchIdRef.current)) {
            resetJoy();
          }
        }}
        onTouchCancel={(e) => {
          if (findTouchById(e.changedTouches, joyTouchIdRef.current)) {
            resetJoy();
          }
        }}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-10 w-10 sm:h-11 sm:w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e1c685]/75 bg-[#c9a252]/40 shadow will-change-transform"
          style={{
            transform: `translate(calc(-50% + ${knobOffset.x}px), calc(-50% + ${knobOffset.y}px))`,
          }}
        />
      </div>

      {/* Right Thumb-Friendly Instant Action Buttons */}
      <div className="pointer-events-auto relative z-20 flex flex-col gap-2 select-none">
        {interactTarget && (
          <button
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              handleInteractTap();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (!('ontouchstart' in window)) handleInteractTap();
            }}
            className="min-h-[46px] min-w-[84px] border border-[#e1c685] bg-[#c9a252]/38 px-4 py-2 text-xs font-semibold text-[#fbf6ec] shadow-lg active:scale-95 touch-manipulation"
          >
            Interact
          </button>
        )}
        <button
          type="button"
          onTouchStart={(e) => {
            e.stopPropagation();
            audioService.unlockAndStartAmbient();
            setTouchSprint(!touchSprint);
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (!('ontouchstart' in window)) setTouchSprint(!touchSprint);
          }}
          className={`min-h-[44px] min-w-[78px] border px-3.5 py-2 text-xs font-medium active:scale-95 touch-manipulation ${
            touchSprint
              ? 'border-[#e1c685] bg-[#c9a252]/34 text-[#fbf6ec]'
              : 'border-[#c9a252]/40 bg-[#16100c]/75 text-[#d8cab0]'
          }`}
        >
          {touchSprint ? 'Running' : 'Run'}
        </button>
        <button
          type="button"
          onTouchStart={(e) => {
            e.stopPropagation();
            audioService.unlockAndStartAmbient();
            triggerTouchJump();
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (!('ontouchstart' in window)) triggerTouchJump();
          }}
          className="min-h-[46px] min-w-[78px] border border-[#c9a252]/40 bg-[#16100c]/75 px-3.5 py-2 text-xs font-medium text-[#f3ebd9] active:scale-95 touch-manipulation"
        >
          Jump
        </button>
      </div>
    </div>
  );
};

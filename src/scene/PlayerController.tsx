import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, useRapier } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../stores/useGameStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { audioService } from '../services/audioService';
import {
  useInteractableRegistry,
  type RegisteredInteractable,
} from './InteractableContext';

const WALK_SPEED = 4.9;
const SPRINT_SPEED = 8.1;
const JUMP_IMPULSE = 6.2;
const INTERACT_DISTANCE = 4.4;
const PREFILTER_RADIUS_SQ = 64; // 8m squared spatial pre-filter
const PLAYER_EYE_OFFSET = 0.68; // Capsule center sits ~0.90m above floor -> eye at ~1.58m

export const PlayerController: React.FC = () => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const { camera, gl } = useThree();
  const { world, rapier } = useRapier();
  const { getInteractables, getInteractableById, getOccluders } =
    useInteractableRegistry();
  const nearbyObjectsRef = useRef<THREE.Object3D[]>([]);
  const centerNdcRef = useRef(new THREE.Vector2(0, 0));

  const currentWorld = useGameStore((s) => s.currentWorld);
  const activePanel = useGameStore((s) => s.activePanel);
  const teleportNonce = useGameStore((s) => s.teleportNonce);
  const touchJumpNonce = useGameStore((s) => s.touchJumpNonce);

  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef(0);
  const pitchRef = useRef(0.03);
  const velocityRef = useRef(new THREE.Vector2(0, 0));
  const bobTimeRef = useRef(0);
  const wasGroundedRef = useRef(true);
  const landingDipRef = useRef(0);
  const jumpQueuedRef = useRef(false);
  const lastTouchJumpNonceRef = useRef(touchJumpNonce);
  const lastSavePosRef = useRef(0);
  const lastRaycastRef = useRef(0);
  const fpsAccumRef = useRef({ frames: 0, elapsed: 0 });
  const raycasterRef = useRef(new THREE.Raycaster());
  const activeActionRef = useRef<(() => void) | null>(null);
  const reachLeanRef = useRef(0);
  const reachDirRef = useRef(new THREE.Vector3());

  // Sync initial or teleported position/orientation
  useEffect(() => {
    const snapshot = useGameStore.getState().worldSnapshots[currentWorld];
    yawRef.current = snapshot.yaw;
    pitchRef.current = snapshot.pitch;
    velocityRef.current.set(0, 0);

    const body = bodyRef.current;
    if (body) {
      const [x, y, z] = snapshot.position;
      // Capsule halfHeight 0.55 + radius 0.35 = 0.90 center above floor
      body.setTranslation({ x, y: Math.max(0.92, y - 0.65), z }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  }, [currentWorld, teleportNonce]);

  useEffect(() => {
    if (touchJumpNonce !== lastTouchJumpNonceRef.current) {
      lastTouchJumpNonceRef.current = touchJumpNonce;
      jumpQueuedRef.current = true;
    }
  }, [touchJumpNonce]);

  // Pointer Lock + Keyboard + Interact listeners
  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === dom;
      useGameStore.getState().setPointerLocked(locked);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== dom) return;
      const game = useGameStore.getState();
      if (!game.hasEnteredWorld || game.activePanel !== 'none') return;

      const settings = useSettingsStore.getState();
      const sens = 0.0021 * settings.mouseSensitivity;
      const invert = settings.invertMouse ? -1 : 1;

      yawRef.current -= e.movementX * sens;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - e.movementY * sens * invert,
        -1.38,
        1.38,
      );
    };

    const handleCanvasClick = () => {
      const game = useGameStore.getState();
      if (!game.hasEnteredWorld || game.activePanel !== 'none') return;
      audioService.unlockAndStartAmbient();
      if (
        document.pointerLockElement !== dom &&
        typeof dom.requestPointerLock === 'function'
      ) {
        try {
          const maybePromise = dom.requestPointerLock() as unknown as Promise<void> | undefined;
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {});
          }
        } catch {
          // Touch / restricted browsers fall back cleanly
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      keysRef.current[e.code] = true;

      const game = useGameStore.getState();

      if (e.code === 'Escape') {
        if (game.activePanel !== 'none') {
          e.preventDefault();
          game.setActivePanel('none');
          return;
        }
      }

      if (!game.hasEnteredWorld || game.activePanel !== 'none') return;

      if (e.code === 'Space') {
        e.preventDefault();
        jumpQueuedRef.current = true;
      }

      if (e.code === 'KeyE') {
        e.preventDefault();
        if (activeActionRef.current) {
          audioService.unlockAndStartAmbient();
          audioService.playInteract();
          activeActionRef.current();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const handleWindowBlur = () => {
      keysRef.current = {};
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    document.addEventListener('mousemove', handleMouseMove);
    dom.addEventListener('click', handleCanvasClick);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      document.removeEventListener('mousemove', handleMouseMove);
      dom.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [gl]);

  // Clear held keys & touch inputs when modal panel opens
  useEffect(() => {
    if (activePanel !== 'none') {
      keysRef.current = {};
      jumpQueuedRef.current = false;
      useGameStore.getState().setTouchMove(0, 0);
    }
  }, [activePanel]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const body = bodyRef.current;
    if (!body) return;

    const game = useGameStore.getState();
    const settings = useSettingsStore.getState();

    // FPS tracking when enabled
    if (settings.showFps) {
      fpsAccumRef.current.frames += 1;
      fpsAccumRef.current.elapsed += rawDelta;
      if (fpsAccumRef.current.elapsed >= 0.5) {
        const fps = Math.round(
          fpsAccumRef.current.frames / fpsAccumRef.current.elapsed,
        );
        game.setFps(fps);
        fpsAccumRef.current.frames = 0;
        fpsAccumRef.current.elapsed = 0;
      }
    }

    // Consume touch look delta
    const touchDelta = game.consumeTouchLookDelta();
    if (
      game.hasEnteredWorld &&
      game.activePanel === 'none' &&
      (touchDelta.x !== 0 || touchDelta.y !== 0)
    ) {
      const touchSens = 0.0045 * settings.mouseSensitivity;
      const invert = settings.invertMouse ? -1 : 1;
      yawRef.current -= touchDelta.x * touchSens;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - touchDelta.y * touchSens * invert,
        -1.38,
        1.38,
      );
    }

    const pos = body.translation();
    const linvel = body.linvel();

    // Ground detection raycast excluding player rigid body
    const rayOrigin = { x: pos.x, y: pos.y - 0.55, z: pos.z };
    const downRay = new rapier.Ray(rayOrigin, { x: 0, y: -1, z: 0 });
    const groundHit = world.castRay(
      downRay,
      0.52,
      true,
      undefined,
      undefined,
      undefined,
      body,
    );
    const grounded = groundHit !== null && groundHit.timeOfImpact <= 0.44;

    if (grounded && !wasGroundedRef.current && linvel.y < -2.2) {
      audioService.playLanding();
      if (!settings.reducedMotion) {
        landingDipRef.current = -0.09;
      }
    }
    wasGroundedRef.current = grounded;

    const isReaching = Boolean(game.reachingBook) && game.activePanel === 'none';
    const canControl =
      game.hasEnteredWorld && game.activePanel === 'none' && !isReaching;

    let inputForward = 0;
    let inputRight = 0;
    let isSprinting = false;

    if (canControl) {
      const k = keysRef.current;
      if (k.KeyW || k.ArrowUp) inputForward += 1;
      if (k.KeyS || k.ArrowDown) inputForward -= 1;
      if (k.KeyD || k.ArrowRight) inputRight += 1;
      if (k.KeyA || k.ArrowLeft) inputRight -= 1;

      if (Math.abs(game.touchMove.x) > 0.05 || Math.abs(game.touchMove.y) > 0.05) {
        inputRight += game.touchMove.x;
        inputForward += game.touchMove.y;
      }

      isSprinting = Boolean(k.ShiftLeft || k.ShiftRight || game.touchSprint);
    }

    const inputLen = Math.hypot(inputForward, inputRight);
    if (inputLen > 1) {
      inputForward /= inputLen;
      inputRight /= inputLen;
    }

    const sinYaw = Math.sin(yawRef.current);
    const cosYaw = Math.cos(yawRef.current);

    // Camera forward = (-sinYaw, -cosYaw), Camera right = (cosYaw, -sinYaw)
    const moveDirX = -sinYaw * inputForward + cosYaw * inputRight;
    const moveDirZ = -cosYaw * inputForward - sinYaw * inputRight;

    const targetSpeed =
      (isSprinting ? SPRINT_SPEED : WALK_SPEED) * settings.movementSpeed;
    const targetVx = moveDirX * targetSpeed;
    const targetVz = moveDirZ * targetSpeed;

    const accel = inputLen > 0.02 ? (grounded ? 14 : 5) : grounded ? 16 : 2;
    velocityRef.current.x = THREE.MathUtils.lerp(
      velocityRef.current.x,
      targetVx,
      1 - Math.exp(-accel * dt),
    );
    velocityRef.current.y = THREE.MathUtils.lerp(
      velocityRef.current.y,
      targetVz,
      1 - Math.exp(-accel * dt),
    );

    let nextVy = linvel.y;
    if (canControl && jumpQueuedRef.current && grounded) {
      nextVy = JUMP_IMPULSE;
      audioService.playJump();
    }
    jumpQueuedRef.current = false;

    body.setLinvel(
      {
        x: velocityRef.current.x,
        y: nextVy,
        z: velocityRef.current.y,
      },
      true,
    );

    // Subtle walk bob & sprint FOV
    const horizontalSpeed = Math.hypot(
      velocityRef.current.x,
      velocityRef.current.y,
    );
    let bobOffsetY = 0;
    if (grounded && horizontalSpeed > 0.45 && !settings.reducedMotion) {
      const freq = isSprinting ? 12.2 : 8.6;
      const amp = isSprinting ? 0.042 : 0.026;
      bobTimeRef.current += dt * freq;
      bobOffsetY = Math.sin(bobTimeRef.current) * amp;
      audioService.playFootstep(isSprinting);
    } else {
      bobTimeRef.current = 0;
    }

    landingDipRef.current = THREE.MathUtils.lerp(
      landingDipRef.current,
      0,
      1 - Math.exp(-12 * dt),
    );

    if (isReaching && game.reachingBook) {
      const dx = game.reachingBook.worldPos[0] - pos.x;
      const dz = game.reachingBook.worldPos[2] - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        reachDirRef.current.set(dx / dist, 0, dz / dist);
      }
      reachLeanRef.current = THREE.MathUtils.lerp(
        reachLeanRef.current,
        0.16,
        1 - Math.exp(-10 * dt),
      );
    } else if (game.activePanel === 'none') {
      reachLeanRef.current = THREE.MathUtils.lerp(
        reachLeanRef.current,
        0,
        1 - Math.exp(-12 * dt),
      );
    }

    // Update camera transform
    camera.position.set(
      pos.x + reachDirRef.current.x * reachLeanRef.current,
      pos.y +
        PLAYER_EYE_OFFSET +
        bobOffsetY +
        landingDipRef.current -
        reachLeanRef.current * 0.14,
      pos.z + reachDirRef.current.z * reachLeanRef.current,
    );
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    if (camera instanceof THREE.PerspectiveCamera) {
      const desiredFov =
        !settings.reducedMotion && isSprinting && horizontalSpeed > 5.0
          ? 65
          : 60;
      if (Math.abs(camera.fov - desiredFov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, 1 - Math.exp(-8 * dt));
        camera.updateProjectionMatrix();
      }
    }

    // Periodically save player transform so Reader/Menu never teleports
    const now = performance.now();
    if (!isReaching && now - lastSavePosRef.current > 250) {
      lastSavePosRef.current = now;
      game.savePlayerTransform(
        currentWorld,
        [pos.x, pos.y + PLAYER_EYE_OFFSET, pos.z],
        yawRef.current,
        pitchRef.current,
      );
    }

    // Interaction raycast (throttled ~22Hz for silky mobile FPS, still feels instant)
    if (!canControl) {
      activeActionRef.current = null;
      game.setInteractTarget(null);
      return;
    }
    if (now - lastRaycastRef.current < 45) return;
    lastRaycastRef.current = now;

    const interactables = getInteractables();
    if (interactables.length === 0) {
      activeActionRef.current = null;
      game.setInteractTarget(null);
      return;
    }

    const camX = camera.position.x;
    const camY = camera.position.y;
    const camZ = camera.position.z;

    const nearby = nearbyObjectsRef.current;
    nearby.length = 0;
    for (let i = 0; i < interactables.length; i++) {
      const entry = interactables[i];
      const wp = entry.worldPos;
      if (wp) {
        const dx = wp.x - camX;
        const dy = wp.y - camY;
        const dz = wp.z - camZ;
        if (dx * dx + dy * dy + dz * dz > PREFILTER_RADIUS_SQ) continue;
      }
      nearby.push(entry.object);
    }

    if (nearby.length === 0) {
      activeActionRef.current = null;
      game.setInteractTarget(null);
      return;
    }

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(centerNdcRef.current, camera);
    raycaster.far = INTERACT_DISTANCE;

    const hits = raycaster.intersectObjects(nearby, true);

    if (hits.length === 0) {
      activeActionRef.current = null;
      game.setInteractTarget(null);
      return;
    }

    // Check closest occluder (walls / bookshelf solid backings)
    const occluders = getOccluders();
    let closestOccluderDist = Infinity;
    if (occluders.length > 0) {
      const occHits = raycaster.intersectObjects(occluders, true);
      if (occHits.length > 0) {
        closestOccluderDist = occHits[0].distance;
      }
    }

    // Pick closest non-occluded hit (preferring higher priority only when distances match closely)
    let bestEntry: RegisteredInteractable | null = null;
    let bestDist = Infinity;
    for (const hit of hits) {
      if (hit.distance > closestOccluderDist + 0.04) break;
      if (bestEntry && hit.distance > bestDist + 0.22) break;

      let cursor: THREE.Object3D | null = hit.object;
      let foundId: string | undefined;
      while (cursor) {
        if (cursor.userData?.__interactableId) {
          foundId = cursor.userData.__interactableId as string;
          break;
        }
        cursor = cursor.parent;
      }
      if (foundId) {
        const match = getInteractableById(foundId);
        if (match) {
          if (
            bestEntry === null ||
            match.target.priority > bestEntry.target.priority
          ) {
            bestEntry = match;
            bestDist = hit.distance;
          }
        }
      }
    }

    if (bestEntry) {
      activeActionRef.current = bestEntry.onInteract;
      game.setInteractTarget(bestEntry.target);
    } else {
      activeActionRef.current = null;
      game.setInteractTarget(null);
    }
  });

  const initialSnap = useGameStore.getState().worldSnapshots[currentWorld];

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      colliders={false}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
      mass={1}
      ccd={true}
      position={[
        initialSnap.position[0],
        Math.max(0.95, initialSnap.position[1] - 0.65),
        initialSnap.position[2],
      ]}
    >
      <CapsuleCollider args={[0.55, 0.35]} friction={0} restitution={0} />
    </RigidBody>
  );
};

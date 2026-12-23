import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { InteractableTarget } from '../types';

export interface RegisteredInteractable {
  object: THREE.Object3D;
  target: InteractableTarget;
  onInteract: () => void;
  worldPos?: THREE.Vector3;
}

interface InteractableRegistryContextValue {
  registerInteractable: (id: string, entry: RegisteredInteractable) => void;
  unregisterInteractable: (id: string) => void;
  registerOccluder: (id: string, object: THREE.Object3D) => void;
  unregisterOccluder: (id: string) => void;
  getInteractables: () => RegisteredInteractable[];
  getInteractableById: (id: string) => RegisteredInteractable | undefined;
  getOccluders: () => THREE.Object3D[];
}

const InteractableContext = createContext<InteractableRegistryContextValue | null>(null);

export const InteractableProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const interactablesRef = useRef<Map<string, RegisteredInteractable>>(new Map());
  const interactablesCacheRef = useRef<RegisteredInteractable[]>([]);
  const interactablesDirtyRef = useRef(false);

  const occludersRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const occludersCacheRef = useRef<THREE.Object3D[]>([]);
  const occludersDirtyRef = useRef(false);

  const registerInteractable = useCallback(
    (id: string, entry: RegisteredInteractable) => {
      if (!entry.worldPos) {
        entry.object.updateWorldMatrix(true, false);
        entry.worldPos = new THREE.Vector3();
        entry.object.getWorldPosition(entry.worldPos);
      }
      interactablesRef.current.set(id, entry);
      interactablesDirtyRef.current = true;
    },
    [],
  );

  const unregisterInteractable = useCallback((id: string) => {
    interactablesRef.current.delete(id);
    interactablesDirtyRef.current = true;
  }, []);

  const registerOccluder = useCallback((id: string, object: THREE.Object3D) => {
    occludersRef.current.set(id, object);
    occludersDirtyRef.current = true;
  }, []);

  const unregisterOccluder = useCallback((id: string) => {
    occludersRef.current.delete(id);
    occludersDirtyRef.current = true;
  }, []);

  const getInteractables = useCallback(() => {
    if (interactablesDirtyRef.current) {
      interactablesCacheRef.current = Array.from(interactablesRef.current.values());
      interactablesDirtyRef.current = false;
    }
    return interactablesCacheRef.current;
  }, []);

  const getInteractableById = useCallback(
    (id: string) => interactablesRef.current.get(id),
    [],
  );

  const getOccluders = useCallback(() => {
    if (occludersDirtyRef.current) {
      occludersCacheRef.current = Array.from(occludersRef.current.values());
      occludersDirtyRef.current = false;
    }
    return occludersCacheRef.current;
  }, []);

  return (
    <InteractableContext.Provider
      value={{
        registerInteractable,
        unregisterInteractable,
        registerOccluder,
        unregisterOccluder,
        getInteractables,
        getInteractableById,
        getOccluders,
      }}
    >
      {children}
    </InteractableContext.Provider>
  );
};

export function useInteractableRegistry(): InteractableRegistryContextValue {
  const ctx = useContext(InteractableContext);
  if (!ctx) {
    throw new Error('useInteractableRegistry must be used inside InteractableProvider');
  }
  return ctx;
}

interface InteractableProps {
  target: InteractableTarget;
  onInteract: () => void;
  children: React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const Interactable: React.FC<InteractableProps> = ({
  target,
  onInteract,
  children,
  position,
  rotation,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { registerInteractable, unregisterInteractable } = useInteractableRegistry();
  const callbackRef = useRef(onInteract);
  callbackRef.current = onInteract;

  useEffect(() => {
    const obj = groupRef.current;
    if (!obj) return;
    obj.userData.__interactableId = target.id;
    registerInteractable(target.id, {
      object: obj,
      target,
      onInteract: () => callbackRef.current(),
    });
    return () => {
      unregisterInteractable(target.id);
    };
  }, [target, registerInteractable, unregisterInteractable]);

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {children}
    </group>
  );
};

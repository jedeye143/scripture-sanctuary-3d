const DB_NAME = 'bibleverse-world-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const LS_PREFIX = 'bvw_';

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadPersistedState<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDb();
    if (db) {
      const val = await new Promise<T | undefined>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result as T | undefined);
        req.onerror = () => resolve(undefined);
      });
      if (val !== undefined) return val;
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const raw = window.localStorage.getItem(`${LS_PREFIX}${key}`);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return fallback;
}

export async function savePersistedState<T>(key: string, value: T): Promise<void> {
  try {
    window.localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore localStorage quota error
  }

  try {
    const db = await openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch {
    // Ignore IndexedDB error
  }
}

export function loadSyncFromLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${LS_PREFIX}${key}`);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // Ignore
  }
  return fallback;
}

export function saveSyncToLocalStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore
  }
}

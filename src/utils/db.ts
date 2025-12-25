import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'sen-game-store';
const STORE_NAME = 'assets';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

/**
 * Saves a blob (image) to IndexedDB.
 * @param key Unique identifier for the asset.
 * @param blob The image data.
 */
export async function saveAsset(key: string, blob: Blob): Promise<void> {
  const db = await getDB();
  await db.put(STORE_NAME, blob, key);
}

/**
 * Retrieves a blob from IndexedDB and returns a temporary URL.
 * @param key Unique identifier for the asset.
 * @returns A temporary URL for the blob, or null if not found.
 */
export async function getAssetUrl(key: string): Promise<string | null> {
  const db = await getDB();
  const blob = await db.get(STORE_NAME, key);
  if (blob instanceof Blob) {
    return URL.createObjectURL(blob);
  }
  return null;
}

/**
 * Deletes an asset from IndexedDB.
 * @param key Unique identifier for the asset.
 */
export async function deleteAsset(key: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_NAME, key);
}

/**
 * Lists all asset keys in the store.
 */
export async function listAssets(): Promise<string[]> {
  const db = await getDB();
  return db.getAllKeys(STORE_NAME) as Promise<string[]>;
}

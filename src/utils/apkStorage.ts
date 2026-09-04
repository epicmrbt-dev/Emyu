/**
 * APK Storage using browser IndexedDB for large binary storage.
 */

const DB_NAME = 'switch_apk_storage_db';
const DB_VERSION = 1;
const STORE_NAME = 'apks';

interface StoredApkRecord {
  id: string;
  blob: Blob;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

// Memory fallback if IndexedDB fails or is unavailable
const memoryFallback = new Map<string, StoredApkRecord>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB is not supported'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveApkBlob(id: string, blob: Blob, fileName: string): Promise<void> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredApkRecord = {
        id,
        blob,
        fileName,
        fileSize: blob.size,
        uploadedAt: new Date().toISOString(),
      };
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Falling back to memory storage for APK:', err);
    memoryFallback.set(id, {
      id,
      blob,
      fileName,
      fileSize: blob.size,
      uploadedAt: new Date().toISOString(),
    });
  }
}

export async function getApkBlob(id: string): Promise<Blob | null> {
  if (memoryFallback.has(id)) {
    return memoryFallback.get(id)!.blob;
  }

  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => {
        if (req.result && req.result.blob) {
          resolve(req.result.blob);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to get APK blob from IndexedDB:', err);
    return null;
  }
}

export async function deleteApkBlob(id: string): Promise<void> {
  memoryFallback.delete(id);
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to delete APK blob from IndexedDB:', err);
  }
}

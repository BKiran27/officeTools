"use client";

/**
 * Lightweight IndexedDB file handoff store so files dropped on the home page
 * (or passed between compatible tools via "Continue with") load automatically
 * without uploading a single byte to any server.
 */

const DB_NAME = "officetools-handoff";
const STORE_NAME = "pending-files";
const PENDING_KEY = "latest";
const TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface PendingHandoffRecord {
  file: File;
  name: string;
  type: string;
  size: number;
  savedAt: number;
}

function openHandoffDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

export async function savePendingFile(file: File): Promise<void> {
  try {
    const db = await openHandoffDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const record: PendingHandoffRecord = {
        file,
        name: file.name,
        type: file.type,
        size: file.size,
        savedAt: Date.now(),
      };
      store.put(record, PENDING_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Failed to store pending file"));
    });
    db.close();
  } catch {
    // Graceful no-op if browser blocks IndexedDB (e.g., strict private mode)
  }
}

export async function consumePendingFile(): Promise<File | null> {
  try {
    const db = await openHandoffDb();
    const record = await new Promise<PendingHandoffRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(PENDING_KEY);
      getReq.onsuccess = () => {
        const res = getReq.result as PendingHandoffRecord | undefined;
        store.delete(PENDING_KEY);
        resolve(res);
      };
      getReq.onerror = () => reject(getReq.error ?? new Error("Failed to read pending file"));
    });
    db.close();
    if (!record || !record.file) return null;
    if (Date.now() - record.savedAt > TTL_MS) return null;
    return record.file;
  } catch {
    return null;
  }
}

export async function clearPendingFiles(): Promise<void> {
  try {
    const db = await openHandoffDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function getPendingFileSize(): Promise<number> {
  try {
    const db = await openHandoffDb();
    const record = await new Promise<PendingHandoffRecord | undefined>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(PENDING_KEY);
      req.onsuccess = () => resolve(req.result as PendingHandoffRecord | undefined);
      req.onerror = () => resolve(undefined);
    });
    db.close();
    if (!record || Date.now() - record.savedAt > TTL_MS) return 0;
    return record.size || 0;
  } catch {
    return 0;
  }
}

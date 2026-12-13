'use client';

import { useEffect, useState } from 'react';

/*
 * Demo wish storage: everything lives in this browser (IndexedDB), no server, no sign-in.
 * IndexedDB (not localStorage) because photos and videos are far bigger than localStorage's ~5MB.
 * Every wish stored here was sent from this browser, so the sender can edit or delete it.
 */

export type WishType = 'text' | 'image' | 'video';

export type StoredWish = {
    id: string;
    name: string;
    type: WishType;
    message: string | null;
    file: Blob | null;
    created_at: string;
    updated_at: string;
};

/** A stored wish ready to display: the file becomes an object URL. */
export type LocalWish = Omit<StoredWish, 'file'> & { file_url: string | null; local: true };

export const MAX_VIDEO_MB = 50;

const DB_NAME = 'birthday-demo';
const STORE = 'wishes';
const CHANNEL = 'birthday-demo-wishes';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
    dbPromise ??= new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
            dbPromise = null;
            reject(req.error);
        };
    });
    return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
}

// --- Change notifications (this tab + other tabs) ---

const listeners = new Set<() => void>();

function notify() {
    listeners.forEach((fn) => fn());
    try {
        const bc = new BroadcastChannel(CHANNEL);
        bc.postMessage('changed');
        bc.close();
    } catch {}
}

function subscribe(fn: () => void) {
    listeners.add(fn);
    let bc: BroadcastChannel | null = null;
    try {
        bc = new BroadcastChannel(CHANNEL);
        bc.onmessage = fn;
    } catch {}
    return () => {
        listeners.delete(fn);
        bc?.close();
    };
}

// --- Reading and writing ---

export async function listWishes(): Promise<StoredWish[]> {
    const all = await run<StoredWish[]>('readonly', (s) => s.getAll());
    return all.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getWish(id: string): Promise<StoredWish | undefined> {
    return run<StoredWish | undefined>('readonly', (s) => s.get(id));
}

export async function saveWish(input: Omit<StoredWish, 'id' | 'created_at' | 'updated_at'> & { id?: string }): Promise<StoredWish> {
    const now = new Date().toISOString();
    const existing = input.id ? await getWish(input.id) : undefined;
    const wish: StoredWish = {
        ...input,
        id: input.id ?? crypto.randomUUID(),
        created_at: existing?.created_at ?? now,
        updated_at: now,
    };
    await run('readwrite', (s) => s.put(wish));
    notify();
    return wish;
}

export async function deleteWish(id: string) {
    await run('readwrite', (s) => s.delete(id));
    notify();
}

/** Wishes saved in this browser, newest first, with object URLs for their files. */
export function useLocalWishes() {
    const [wishes, setWishes] = useState<LocalWish[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let urls: string[] = [];
        let cancelled = false;

        const load = async () => {
            let stored: StoredWish[] = [];
            try {
                stored = await listWishes();
            } catch {
                // IndexedDB unavailable (e.g. some private windows): show no local wishes.
            }
            if (cancelled) return;
            const nextUrls: string[] = [];
            const next = stored.map(({ file, ...rest }) => {
                const file_url = file ? URL.createObjectURL(file) : null;
                if (file_url) nextUrls.push(file_url);
                return { ...rest, file_url, local: true as const };
            });
            urls.forEach((u) => URL.revokeObjectURL(u));
            urls = nextUrls;
            setWishes(next);
            setReady(true);
        };

        load();
        const unsubscribe = subscribe(load);
        return () => {
            cancelled = true;
            unsubscribe();
            urls.forEach((u) => URL.revokeObjectURL(u));
        };
    }, []);

    return { wishes, ready };
}

/** Shrinks a large photo so the browser's storage isn't filled by one picture. GIFs are kept as-is. */
export async function shrinkImage(file: File, maxSide = 1600, quality = 0.85): Promise<Blob> {
    if (file.type === 'image/gif') return file;
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        return file;
    }
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
        bitmap.close();
        return file;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    return blob ?? file;
}

'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

export const LEVELS = ['memory', 'balloons', 'quiz'] as const;
export type LevelId = (typeof LEVELS)[number];

const KEY = 'demoQuestProgress';
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
    listeners.add(cb);
    window.addEventListener('storage', cb);
    return () => {
        listeners.delete(cb);
        window.removeEventListener('storage', cb);
    };
}

const getSnapshot = () => {
    try {
        return localStorage.getItem(KEY) ?? '[]';
    } catch {
        return '[]';
    }
};
const getServerSnapshot = () => null;

function parse(raw: string): LevelId[] {
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((id): id is LevelId => LEVELS.includes(id)) : [];
    } catch {
        return [];
    }
}

function write(value: LevelId[]) {
    try {
        localStorage.setItem(KEY, JSON.stringify(value));
    } catch {}
    listeners.forEach((l) => l());
}

/** Completed quest levels, saved in the browser. `completed` is null until loaded. */
export function useProgress() {
    const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const completed = useMemo<LevelId[] | null>(() => (raw === null ? null : parse(raw)), [raw]);

    const complete = useCallback((id: LevelId) => {
        const current = parse(getSnapshot());
        if (!current.includes(id)) write([...current, id]);
    }, []);

    const completeAll = useCallback(() => write([...LEVELS]), []);
    const reset = useCallback(() => write([]), []);

    const allDone = completed !== null && LEVELS.every((l) => completed.includes(l));

    return { completed, complete, completeAll, reset, allDone };
}

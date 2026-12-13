'use client';

import confetti from 'canvas-confetti';

const COLORS = ['#FFD1DC', '#A7C7E7', '#FDFD97', '#cb7d8f', '#ffffff'];

export function celebrate() {
    const burst = (origin: { x: number; y: number }, angle: number) =>
        confetti({ particleCount: 80, spread: 70, angle, origin, colors: COLORS, zIndex: 200 });
    burst({ x: 0, y: 0.7 }, 60);
    burst({ x: 1, y: 0.7 }, 120);
}

const cache: Record<string, HTMLAudioElement> = {};

export function playSound(name: 'pop' | 'swipe', volume = 0.4) {
    try {
        const audio = (cache[name] ??= new Audio(`/sounds/${name}.mp3`));
        audio.volume = volume;
        audio.currentTime = 0;
        audio.play().catch(() => {});
    } catch {
        // Sound is a nice-to-have; ignore failures.
    }
}

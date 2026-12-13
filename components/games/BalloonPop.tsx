'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Balloon as BalloonIcon, Timer } from 'lucide-react';
import { playSound } from '@/lib/effects';
import { Rich, useT } from '@/lib/i18n';
import { BalloonArt } from '../Art';

export const BALLOON_GOAL = 15;
export const BALLOON_SECONDS = 30;
const GOAL = BALLOON_GOAL;
const SECONDS = BALLOON_SECONDS;

type Balloon = { id: number; x: number; color: string; duration: number };

const COLORS = ['#f28aa5', '#f7b6c8', '#8fb8e3', '#b7a6e8', '#f6c76b', '#7fcfb6'];
type Status = 'ready' | 'playing' | 'won' | 'lost';

/** Pop enough balloons before the timer runs out. */
export default function BalloonPop({ onWin }: { onWin: () => void }) {
    const [status, setStatus] = useState<Status>('ready');
    const [balloons, setBalloons] = useState<Balloon[]>([]);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(SECONDS);
    const nextId = useRef(0);
    const { t } = useT();

    useEffect(() => {
        if (status !== 'playing') return;
        const startedAt = Date.now();

        const spawner = setInterval(() => {
            setBalloons((list) => [
                ...list,
                {
                    id: nextId.current++,
                    x: 5 + Math.random() * 80,
                    color: COLORS[Math.floor(Math.random() * COLORS.length)],
                    duration: 3 + Math.random() * 2.5,
                },
            ]);
        }, 550);

        const clock = setInterval(() => {
            const left = Math.max(0, SECONDS - Math.floor((Date.now() - startedAt) / 1000));
            setTimeLeft(left);
            if (left === 0) setStatus((s) => (s === 'playing' ? 'lost' : s));
        }, 250);

        return () => {
            clearInterval(spawner);
            clearInterval(clock);
        };
    }, [status]);

    const begin = () => {
        setScore(0);
        setTimeLeft(SECONDS);
        setBalloons([]);
        setStatus('playing');
    };

    const pop = (id: number) => {
        if (status !== 'playing') return;
        playSound('pop', 0.3);
        setBalloons((list) => list.filter((b) => b.id !== id));
        const next = score + 1;
        setScore(next);
        if (next >= GOAL) {
            setStatus('won');
            setBalloons([]);
            setTimeout(onWin, 600);
        }
    };

    const drift = (id: number) => setBalloons((list) => list.filter((b) => b.id !== id));

    return (
        <div>
            <div className="mb-3 flex justify-between px-1 font-semibold text-gray-700">
                <span className="flex items-center gap-1.5"><BalloonIcon size={18} className="text-rose-deep" /> {score}/{GOAL}</span>
                <span className={`flex items-center gap-1.5 ${timeLeft <= 5 && status === 'playing' ? 'text-red-500' : ''}`}><Timer size={18} /> {t('balloon.seconds', { n: timeLeft })}</span>
            </div>

            <div className="relative h-[55vh] max-h-[460px] touch-manipulation overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-b from-sky/60 to-blush/60 select-none">
                <AnimatePresence>
                    {balloons.map((b) => (
                        <motion.button
                            key={b.id}
                            aria-label={t('balloon.pop')}
                            onPointerDown={() => pop(b.id)}
                            className="absolute w-12 drop-shadow-md sm:w-14"
                            style={{ left: `${b.x}%` }}
                            initial={{ top: '100%' }}
                            animate={{ top: '-25%', transition: { duration: b.duration, ease: 'linear' } }}
                            exit={{ scale: 1.8, opacity: 0, transition: { duration: 0.15 } }}
                            onAnimationComplete={(def) => {
                                if (typeof def === 'object' && 'top' in def) drift(b.id);
                            }}
                        >
                            <BalloonArt color={b.color} className="w-full" />
                        </motion.button>
                    ))}
                </AnimatePresence>

                {status !== 'playing' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/60 p-6 text-center text-gray-800 backdrop-blur-sm">
                        {status === 'ready' && (
                            <>
                                <p className="text-lg"><Rich text={t('balloon.intro', { goal: GOAL, seconds: SECONDS })} /></p>
                                <button onClick={begin} className="rounded-xl bg-rose-deep px-6 py-3 font-bold text-white shadow-lg hover:scale-105">
                                    {t('balloon.start')}
                                </button>
                            </>
                        )}
                        {status === 'lost' && (
                            <>
                                <p className="text-lg">{t('balloon.lost', { score })}</p>
                                <button onClick={begin} className="rounded-xl bg-rose-deep px-6 py-3 font-bold text-white shadow-lg hover:scale-105">
                                    {t('balloon.retry')}
                                </button>
                            </>
                        )}
                        {status === 'won' && <p className="text-2xl font-bold text-rose-deep">{t('balloon.won')}</p>}
                    </div>
                )}
            </div>
        </div>
    );
}

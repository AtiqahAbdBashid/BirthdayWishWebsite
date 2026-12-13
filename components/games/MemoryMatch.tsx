'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { MEMORY_PHOTOS as PHOTOS, type MemoryPhoto } from '@/content/demo';
import { playSound } from '@/lib/effects';
import { useT } from '@/lib/i18n';
import { Blossom } from '../Art';

type Card = { id: number; src: string };

function shuffledDeck(): Card[] {
    const deck = [...PHOTOS, ...PHOTOS].map((photo, id) => ({ id, src: photo.src }));
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

/** Flip cards two at a time to find every matching pair; each match shows that photo's caption. */
export default function MemoryMatch({ onWin }: { onWin: () => void }) {
    const [deck] = useState(shuffledDeck);
    const [open, setOpen] = useState<number[]>([]);
    const [matched, setMatched] = useState<Set<string>>(new Set());
    const [moves, setMoves] = useState(0);
    const [reveal, setReveal] = useState<MemoryPhoto | null>(null);
    const { t, lang } = useT();

    const allMatched = matched.size === PHOTOS.length;

    const flip = (index: number) => {
        if (reveal || open.length === 2 || open.includes(index) || matched.has(deck[index].src)) return;
        playSound('swipe', 0.25);
        const next = [...open, index];
        setOpen(next);
        if (next.length < 2) return;

        setMoves((m) => m + 1);
        const [a, b] = next.map((i) => deck[i]);
        if (a.src === b.src) {
            const done = new Set(matched).add(a.src);
            setTimeout(() => {
                playSound('pop');
                setMatched(done);
                setOpen([]);
                const photo = PHOTOS.find((p) => p.src === a.src);
                if (photo?.caption[lang].trim()) setReveal(photo);
                else if (done.size === PHOTOS.length) setTimeout(onWin, 500);
            }, 400);
        } else {
            setTimeout(() => setOpen([]), 900);
        }
    };

    const closeReveal = () => {
        setReveal(null);
        if (allMatched) setTimeout(onWin, 300);
    };

    return (
        <div className="relative">
            <p className="mb-4 text-center text-gray-600">
                {t('memory.pairs')}: <b>{matched.size}</b>/{PHOTOS.length} · {t('memory.moves')}: <b>{moves}</b>
            </p>
            <div className="mx-auto grid max-w-md grid-cols-4 gap-2 sm:gap-3">
                {deck.map((card, i) => {
                    const faceUp = open.includes(i) || matched.has(card.src);
                    return (
                        <button
                            key={card.id}
                            onClick={() => flip(i)}
                            aria-label={faceUp ? t('memory.photoCard') : t('memory.hiddenCard')}
                            className="flip-card aspect-square"
                        >
                            <div className={`flip-inner relative h-full w-full ${faceUp ? 'flipped' : ''}`}>
                                <div className="flip-face absolute inset-0 flex items-center justify-center rounded-xl border-4 border-white bg-gradient-to-br from-blush to-sky shadow-md">
                                    <Blossom className="h-1/2 w-1/2" color="#fff" center="#cb7d8f" />
                                </div>
                                <div
                                    className={`flip-face flip-back absolute inset-0 overflow-hidden rounded-xl border-4 shadow-md ${
                                        matched.has(card.src) ? 'border-rose-deep' : 'border-white'
                                    }`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={card.src} alt="" draggable={false} className="h-full w-full object-cover" />
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* The memory behind each match, as a polaroid over the board. */}
            <AnimatePresence>
                {reveal && (
                    <motion.div
                        className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-paper/70 p-2 backdrop-blur-[2px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeReveal}
                    >
                        <motion.figure
                            role="dialog"
                            aria-label={t('memory.matched')}
                            className="max-h-full w-full max-w-[15rem] overflow-y-auto rounded-md bg-white p-3 pb-3.5 shadow-2xl"
                            initial={{ scale: 0.6, rotate: -8, y: 30 }}
                            animate={{ scale: 1, rotate: -2, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0, y: 20 }}
                            transition={{ type: 'spring', damping: 14, stiffness: 180 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={reveal.src} alt="" className="aspect-[4/3] w-full rounded-sm object-cover" />
                            <figcaption className="mt-2.5 text-center font-['Cormorant_Garamond'] text-lg leading-snug text-gray-700">
                                {reveal.caption[lang]}
                            </figcaption>
                            <button
                                autoFocus
                                onClick={closeReveal}
                                className="mx-auto mt-3 flex items-center gap-2 rounded-xl bg-rose-deep px-4 py-2 text-sm font-bold text-white shadow-lg transition outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-blush"
                            >
                                {allMatched ? <>{t('memory.finish')} <Check size={18} /></> : <>{t('memory.continue')} <ArrowRight size={18} /></>}
                            </button>
                        </motion.figure>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

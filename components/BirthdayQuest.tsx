'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Balloon, Brain, CircleCheck, Lock, MailOpen, MessageCircleHeart, Play, Trophy, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import BalloonPop, { BALLOON_GOAL, BALLOON_SECONDS } from '@/components/games/BalloonPop';
import MemoryMatch from '@/components/games/MemoryMatch';
import Quiz from '@/components/games/Quiz';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { useTheme } from '@/context/ThemeContext';
import { celebrate } from '@/lib/effects';
import { useT, type TKey } from '@/lib/i18n';
import { LEVELS, type LevelId, useProgress } from '@/lib/progress';

const GAMES: Record<LevelId, { Icon: LucideIcon; title: TKey; blurb: TKey; Game: React.ComponentType<{ onWin: () => void }> }> = {
    memory: { Icon: Brain, title: 'game.memory.title', blurb: 'game.memory.blurb', Game: MemoryMatch },
    balloons: { Icon: Balloon, title: 'game.balloons.title', blurb: 'game.balloons.blurb', Game: BalloonPop },
    quiz: { Icon: MessageCircleHeart, title: 'game.quiz.title', blurb: 'game.quiz.blurb', Game: Quiz },
};

/** Three levels that unlock in order. When all are done, `onFinish` opens the surprise (wishes + letter). */
export default function BirthdayQuest({ onFinish }: { onFinish: () => void }) {
    const { completed, complete, completeAll, allDone, reset } = useProgress();
    const [active, setActive] = useState<LevelId | null>(null);
    const [justWon, setJustWon] = useState(false);
    const { t } = useT();
    const { config } = useDemoConfig();
    const { currentTheme } = useTheme();

    if (completed === null) return null;

    const params = { name: config.birthday_person_name.split(' ')[0], goal: BALLOON_GOAL, seconds: BALLOON_SECONDS };
    const unlocked = (i: number) => i === 0 || completed.includes(LEVELS[i - 1]);

    const open = (id: LevelId) => {
        setJustWon(false);
        setActive(id);
    };

    const win = () => {
        if (!active) return;
        complete(active);
        setJustWon(true);
        celebrate();
    };

    const closeGame = () => {
        setActive(null);
        if (justWon && allDone) onFinish();
    };

    const game = active && GAMES[active];

    return (
        <section className="mx-auto w-full max-w-lg px-5">
            <header className="mb-6 text-center">
                <h2 className="font-['Great_Vibes'] text-5xl sm:text-6xl" style={{ color: currentTheme.titleColor }}>
                    {t('play.title')}
                </h2>
                <p className="mt-1 font-['Cormorant_Garamond'] text-xl font-semibold text-gray-700">{t('play.subtitle')}</p>
            </header>

            <div className="mb-6 h-3 overflow-hidden rounded-full bg-white/70">
                <motion.div
                    className="h-full rounded-full bg-rose-deep"
                    initial={false}
                    animate={{ width: `${(completed.length / LEVELS.length) * 100}%` }}
                />
            </div>

            <ol className="space-y-4">
                {LEVELS.map((id, i) => {
                    const g = GAMES[id];
                    const done = completed.includes(id);
                    const canPlay = unlocked(i);
                    return (
                        <motion.li key={id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <button
                                disabled={!canPlay}
                                onClick={() => open(id)}
                                className="flex w-full items-center gap-4 rounded-2xl border-4 border-white/70 bg-white/85 p-4 text-left shadow-xl backdrop-blur transition enabled:hover:scale-[1.02] disabled:opacity-60"
                            >
                                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blush">
                                    {canPlay ? <g.Icon className="text-rose-deep" size={26} strokeWidth={1.75} /> : <Lock className="text-gray-500" />}
                                </span>
                                <span className="flex-1">
                                    <span className="block text-xs font-semibold uppercase tracking-wider text-rose-deep">{t('play.level', { n: i + 1 })}</span>
                                    <span className="block text-lg font-bold text-gray-800">{t(g.title, params)}</span>
                                    <span className="block text-sm text-gray-500">{canPlay ? t(g.blurb, params) : t('play.lockedHint')}</span>
                                </span>
                                <span aria-label={done ? t('play.completed') : undefined}>
                                    {done ? (
                                        <CircleCheck className="text-emerald-500" size={28} />
                                    ) : canPlay ? (
                                        <Play className="text-rose-deep" size={24} fill="currentColor" />
                                    ) : null}
                                </span>
                            </button>
                        </motion.li>
                    );
                })}

                <motion.li initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    {allDone ? (
                        <button
                            onClick={onFinish}
                            className="flex w-full animate-pulse items-center justify-center gap-3 rounded-2xl border-4 border-white bg-rose-deep p-5 text-xl font-bold text-white shadow-2xl hover:animate-none"
                        >
                            <MailOpen size={22} /> {t('play.openSurprise')}
                        </button>
                    ) : (
                        <div className="flex w-full items-center justify-center gap-3 rounded-2xl border-4 border-dashed border-white/80 bg-white/40 p-5 font-semibold text-gray-700">
                            <Lock size={20} /> {t('play.surpriseLocked')}
                        </div>
                    )}
                </motion.li>
            </ol>

            <div className="mt-6 flex justify-between gap-4 text-sm text-gray-700">
                {completed.length > 0 ? (
                    <button onClick={() => confirm(t('play.resetConfirm')) && reset()} className="underline">
                        {t('play.reset')}
                    </button>
                ) : (
                    <span />
                )}
                {!allDone && (
                    <button
                        onClick={() => {
                            completeAll();
                            onFinish();
                        }}
                        className="underline"
                    >
                        {t('play.skip')}
                    </button>
                )}
            </div>

            <AnimatePresence>
                {game && (
                    <motion.div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            role="dialog"
                            aria-label={t(game.title, params)}
                            className="max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-paper p-5 shadow-2xl sm:p-7"
                            initial={{ scale: 0.8, y: 40 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.8, y: 40 }}
                        >
                            <div className="mb-4 flex items-center gap-3">
                                <button onClick={closeGame} aria-label={t('play.backToLevels')} className="rounded-full p-2 text-gray-700 hover:bg-blush">
                                    <ArrowLeft />
                                </button>
                                <h3 className="flex items-center gap-2 text-2xl font-bold text-gray-800">
                                    <game.Icon className="text-rose-deep" size={26} strokeWidth={1.75} /> {t(game.title, params)}
                                </h3>
                            </div>

                            {justWon ? (
                                <div className="py-10 text-center">
                                    <Trophy className="mx-auto mb-3 text-amber-400" size={64} strokeWidth={1.5} />
                                    <p className="mb-6 font-['Cormorant_Garamond'] text-3xl font-bold text-rose-deep">{t('play.levelComplete')}</p>
                                    <button onClick={closeGame} className="inline-flex items-center gap-2 rounded-xl bg-rose-deep px-6 py-3 font-bold text-white shadow-lg hover:scale-105">
                                        {allDone ? <>{t('play.claim')} <MailOpen size={18} /></> : <>{t('play.nextLevel')} <ArrowRight size={18} /></>}
                                    </button>
                                </div>
                            ) : (
                                <game.Game onWin={win} />
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}

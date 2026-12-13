'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { quizFor } from '@/content/demo';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { playSound } from '@/lib/effects';
import { useT } from '@/lib/i18n';

const isCorrect = (answer: number | number[], choice: number) =>
    Array.isArray(answer) ? answer.includes(choice) : answer === choice;

/** Answer every question correctly; a wrong pick shakes and allows another try. */
export default function Quiz({ onWin }: { onWin: () => void }) {
    const [index, setIndex] = useState(0);
    const [wrong, setWrong] = useState<number[]>([]);
    const [solved, setSolved] = useState(false);
    const [shakeKey, setShakeKey] = useState(0);
    const { t, lang } = useT();
    const { config } = useDemoConfig();

    const quiz = quizFor(lang, config.birthday_person_name.split(' ')[0], config.author_name);
    const q = quiz[index];
    const last = index === quiz.length - 1;

    const choose = (choice: number) => {
        if (solved || wrong.includes(choice)) return;
        if (isCorrect(q.answer, choice)) {
            playSound('pop');
            setSolved(true);
        } else {
            setWrong((w) => [...w, choice]);
            setShakeKey((k) => k + 1);
        }
    };

    const next = () => {
        if (last) return onWin();
        setIndex((i) => i + 1);
        setWrong([]);
        setSolved(false);
    };

    return (
        <div className="mx-auto max-w-md">
            <div className="mb-4 flex gap-1">
                {quiz.map((_, i) => (
                    <div key={i} className={`h-2 flex-1 rounded-full ${i < index || (i === index && solved) ? 'bg-rose-deep' : 'bg-blush'}`} />
                ))}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                >
                    <p className="mb-1 text-sm text-gray-500">{t('quiz.progress', { n: index + 1, total: quiz.length })}</p>
                    <h3 className="mb-5 font-['Cormorant_Garamond'] text-2xl font-bold text-gray-800">{q.question}</h3>

                    <div key={shakeKey} className={`space-y-3 ${shakeKey ? 'animate-shake' : ''}`}>
                        {q.options.map((option, i) => {
                            const isWrong = wrong.includes(i);
                            const isRight = solved && isCorrect(q.answer, i);
                            return (
                                <button
                                    key={i}
                                    onClick={() => choose(i)}
                                    disabled={isWrong || solved}
                                    className={`w-full rounded-xl border-2 px-4 py-3 text-left font-medium transition ${
                                        isRight
                                            ? 'border-rose-deep bg-blush text-gray-900'
                                            : isWrong
                                              ? 'border-gray-200 bg-gray-100 text-gray-400 line-through'
                                              : 'border-sky bg-white text-gray-800 hover:border-rose-deep hover:bg-blush/40'
                                    }`}
                                >
                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-5 min-h-24 text-center">
                        {!solved && wrong.length > 0 && <p className="text-rose-deep">{t('quiz.wrong')}</p>}
                        {solved && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <p className="mb-3 text-gray-700">{q.reaction}</p>
                                <button onClick={next} className="inline-flex items-center gap-2 rounded-xl bg-rose-deep px-6 py-3 font-bold text-white shadow-lg hover:scale-105">
                                    {last ? <>{t('quiz.finish')} <Check size={18} /></> : <>{t('quiz.next')} <ArrowRight size={18} /></>}
                                </button>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { useT } from '@/lib/i18n';

interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

export default function BirthdayCountdown() {
    const { currentTheme } = useTheme();
    const { config } = useDemoConfig();
    const { t } = useT();
    const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const [isBirthday, setIsBirthday] = useState(false);
    const [isPast, setIsPast] = useState(false);

    useEffect(() => {
        const birthdayDate = new Date(config.birthday_date);

        const calculateTimeLeft = () => {
            const now = new Date();
            const currentYear = now.getFullYear();

            let targetBirthday = new Date(currentYear, birthdayDate.getMonth(), birthdayDate.getDate());

            if (now > targetBirthday) {
                targetBirthday = new Date(currentYear + 1, birthdayDate.getMonth(), birthdayDate.getDate());
            }

            const difference = targetBirthday.getTime() - now.getTime();

            if (difference > 0) {
                setIsBirthday(false);
                setIsPast(false);
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60)
                });
            } else {
                const isToday = targetBirthday.toDateString() === now.toDateString();
                setIsBirthday(isToday);
                setIsPast(!isToday);
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [config.birthday_date]);

    if (isBirthday) {
        return (
            <div
                className="bg-gradient-to-r from-pastel-pink to-pastel-yellow rounded-lg p-2 mb-4 text-center shadow-sm"
            >
                <p className="text-sm font-bold text-gray-800">
                    {t('countdown.today')}
                </p>
            </div>
        );
    }

    if (isPast) {
        return (
            <div className="bg-gray-100 rounded-lg p-2 mb-4 text-center shadow-sm">
                <p className="text-sm text-gray-500">
                    {t('countdown.past')}
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center w-full mb-4">
            <div
                className="bg-white/80 backdrop-blur-sm rounded-lg p-2 shadow-sm inline-block mx-auto"
                style={{
                    background: `linear-gradient(135deg, ${currentTheme.primary}20, ${currentTheme.secondary}20)`,
                    border: `1px solid ${currentTheme.primary}40`
                }}
            >
                <div className="flex items-center justify-center gap-3">
                    <div className="text-center">
                        <span className="text-lg font-bold" style={{ color: currentTheme.button }}>
                            {timeLeft.days}d
                        </span>
                    </div>

                    <span className="text-gray-400 text-xs">•</span>

                    <div className="text-center">
                        <span className="text-lg font-bold" style={{ color: "#748eecff" }}>
                            {timeLeft.hours}h
                        </span>
                    </div>

                    <span className="text-gray-400 text-xs">•</span>

                    <div className="text-center">
                        <span className="text-lg font-bold" style={{ color: '#b3b32aff' }}>
                            {timeLeft.minutes}m
                        </span>
                    </div>

                    <span className="text-gray-400 text-xs">•</span>

                    <div className="text-center">
                        <span className="text-lg font-bold animate-pulse" style={{ color: currentTheme.button }}>
                            {timeLeft.seconds}s
                        </span>
                    </div>
                </div>
            </div>

            <p className="text-xs text-gray-500 mt-1 italic">
                {t('countdown.until')}
            </p>
        </div>
    );
}
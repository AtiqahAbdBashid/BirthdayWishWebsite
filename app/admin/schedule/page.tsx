'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { Save, Loader2, Bell, BellOff, Calendar, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ScheduleSettingsPageProps {
    onBack?: () => void;
    embedded?: boolean;
}

export default function ScheduleSettingsPage({ onBack, embedded = false }: ScheduleSettingsPageProps) {
    const { currentTheme } = useTheme();
    const { config, updateConfig } = useDemoConfig();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const [isBirthday, setIsBirthday] = useState(false);
    const [isPast, setIsPast] = useState(false);

    // Reminder states
    const [reminders, setReminders] = useState({
        oneDayBefore: false,
        onTheDay: false,
    });

    // Load saved reminders from config on mount
    useEffect(() => {
        if (config.reminders) {
            setReminders(config.reminders);
        }
    }, [config.reminders]);

    // Calculate time left - UPDATES EVERY SECOND
    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            const target = new Date(config.birthday_date);

            // Reset time to midnight for day comparison
            target.setHours(0, 0, 0, 0);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const difference = target.getTime() - now.getTime();

            // Check if birthday is today (date match, not time)
            const isToday = target.toDateString() === today.toDateString();
            setIsBirthday(isToday);
            setIsPast(difference < 0 && !isToday);

            if (difference > 0) {
                const days = Math.floor(difference / (1000 * 60 * 60 * 24));
                const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((difference / 1000 / 60) % 60);
                const seconds = Math.floor((difference / 1000) % 60);

                setTimeLeft({ days, hours, minutes, seconds });
            } else {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        };

        // Calculate immediately
        calculateTimeLeft();

        // Then update every second
        const timer = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(timer);
    }, [config.birthday_date]);

    const handleSave = async () => {
        setSaving(true);
        updateConfig({ reminders });
        if (reminders.oneDayBefore || reminders.onTheDay) {
            setMessage('✨ Reminder settings saved! (Demo mode: no actual emails will be sent)');
        } else {
            setMessage('Settings saved!');
        }
        setTimeout(() => setMessage(''), 3000);
        setSaving(false);
    };

    // Get a future date suggestion (7 days from now)
    const suggestedDate = new Date();
    suggestedDate.setDate(suggestedDate.getDate() + 7);
    const suggestedDateStr = suggestedDate.toISOString().split('T')[0];

    // Format the birthday date nicely
    const formattedDate = new Date(config.birthday_date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const content = (
        <div className="space-y-6">
            {message && (
                <div className="p-4 rounded-xl bg-green-100 text-green-700">
                    {message}
                </div>
            )}

            {/* Birthday Date Display */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-2 mb-3">
                    <Calendar size={18} style={{ color: currentTheme.primary }} />
                    <label className="block text-sm font-medium text-gray-700">
                        Birthday Date
                    </label>
                </div>
                <div className="text-lg font-semibold p-3 bg-gray-50 rounded-lg" style={{ color: currentTheme.text }}>
                    {formattedDate}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    You can change this date in <Link href="/admin/general" className="underline hover:text-pastel-pink">General Settings</Link>
                </p>
                {isPast && (
                    <div className="mt-3 p-2 bg-amber-50 rounded-lg flex items-center gap-2">
                        <AlertCircle size={14} className="text-amber-600" />
                        <p className="text-xs text-amber-700">
                            This date has already passed. To see the countdown, update it to a future date in General Settings.
                            <br />Suggested: <span className="font-medium">{suggestedDateStr}</span>
                        </p>
                    </div>
                )}
            </div>

            {/* Live Countdown - UPDATES LIVE */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Countdown to Birthday</h3>
                {isBirthday ? (
                    <div className="text-center py-6">
                        <div className="text-2xl font-bold text-pastel-pink mb-2 animate-pulse">🎉 TODAY IS THE DAY! 🎉</div>
                        <p className="text-gray-500">Happy Birthday!</p>
                    </div>
                ) : isPast ? (
                    <div className="text-center py-6">
                        <div className="text-lg text-gray-500 mb-2">Birthday has passed</div>
                        <p className="text-sm text-gray-400">Update the date in General Settings to see the countdown</p>
                    </div>
                ) : (
                    <div className="flex justify-center gap-6 py-4">
                        <div className="text-center">
                            <div className="text-4xl font-bold transition-all duration-300" style={{ color: currentTheme.text }}>
                                {timeLeft.days}
                            </div>
                            <div className="text-xs text-gray-500">Days</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold transition-all duration-300" style={{ color: currentTheme.secondary }}>
                                {timeLeft.hours}
                            </div>
                            <div className="text-xs text-gray-500">Hours</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold transition-all duration-300" style={{ color: currentTheme.accent }}>
                                {timeLeft.minutes}
                            </div>
                            <div className="text-xs text-gray-500">Minutes</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold transition-all duration-300 animate-pulse" style={{ color: currentTheme.text }}>
                                {timeLeft.seconds}
                            </div>
                            <div className="text-xs text-gray-500">Seconds</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Reminder Settings */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Bell size={20} style={{ color: currentTheme.primary }} />
                    <h3 className="font-semibold text-gray-800">Reminder Notifications</h3>
                </div>
                <p className="text-sm text-gray-500 mb-4">
                    Get notified before the big day (demo feature - saves preference)
                </p>
                <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={reminders.oneDayBefore}
                            onChange={(e) => setReminders({ ...reminders, oneDayBefore: e.target.checked })}
                            className="w-4 h-4 rounded"
                            style={{ accentColor: currentTheme.primary }}
                        />
                        <span className="text-sm text-gray-600">Send reminder 1 day before</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={reminders.onTheDay}
                            onChange={(e) => setReminders({ ...reminders, onTheDay: e.target.checked })}
                            className="w-4 h-4 rounded"
                            style={{ accentColor: currentTheme.primary }}
                        />
                        <span className="text-sm text-gray-600">Send reminder on the day</span>
                    </label>
                </div>
                <div className="mt-4 p-3 bg-amber-50 rounded-lg">
                    <p className="text-xs text-amber-700">
                        💡 Demo feature: Your preferences are saved, but no actual emails will be sent in this demo.
                        In a full version, this would connect to an email service.
                    </p>
                </div>
            </div>
        </div>
    );

    if (embedded) {
        return (
            <div className="space-y-6">
                {onBack && (
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
                    >
                        <ArrowLeft size={20} />
                        Back to Admin Menu
                    </button>
                )}
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Schedule</h2>
                        <p className="text-gray-500">View countdown and set reminders</p>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                        style={{ backgroundColor: currentTheme.button }}
                    >
                        {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                        {saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
                {content}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Schedule</h1>
                    <p className="text-gray-500 mt-1">View countdown and set reminders</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                    style={{ backgroundColor: currentTheme.button }}
                >
                    {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </div>
            {content}
        </div>
    );
}
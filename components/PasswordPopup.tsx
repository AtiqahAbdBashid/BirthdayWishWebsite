'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useT } from '@/lib/i18n';

interface PasswordPopupProps {
    onClose: () => void;
    correctPassword: string;
    onSuccess?: () => void;
    isAdminMode?: boolean;  // Add this prop
}

export default function PasswordPopup({ onClose, correctPassword, onSuccess, isAdminMode = false }: PasswordPopupProps) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { currentTheme, refreshTheme } = useTheme();
    const { t } = useT();

    // Force refresh theme when popup opens
    useEffect(() => {
        refreshTheme();
    }, [refreshTheme]);

    // Listen for theme changes while popup is open
    useEffect(() => {
        const handleThemeChange = (event: CustomEvent) => {
            console.log('Theme changed in popup:', event.detail);
            refreshTheme();
        };

        window.addEventListener('themeChanged', handleThemeChange as EventListener);
        return () => window.removeEventListener('themeChanged', handleThemeChange as EventListener);
    }, [refreshTheme]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Show warning if in admin mode
        if (isAdminMode) {
            setError('⚠️ Please switch to User Mode first.\n\nClick "User View" at the top right, then try again.');
            setPassword('');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const trimmedPassword = password.trim();

            if (trimmedPassword === correctPassword) {
                sessionStorage.setItem('lyndaAuth', 'true');
                onClose();
                if (onSuccess) {
                    onSuccess();
                }
            } else {
                setError(t('pw.wrong'));
                setPassword('');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full relative">
                <button
                    onClick={onClose}
                    aria-label={t('common.close')}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <X size={24} />
                </button>

                <h2 className="text-3xl font-bold mb-2 text-center" style={{ color: currentTheme.text }}>
                    🎀 {t('pw.title')} 🎀
                </h2>
                <p className="text-center text-gray-600 mb-6">
                    {t('pw.body')}
                </p>

                {/* Admin Mode Warning Banner */}
                {isAdminMode && (
                    <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 rounded-xl text-center">
                        <p className="text-sm text-yellow-800 font-medium">⚠️ Admin Mode is active</p>
                        <p className="text-xs text-yellow-700 mt-1">
                            Please toggle to <span className="font-semibold">"User View"</span> to open the birthday surprise.
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t('pw.placeholder')}
                            className="w-full px-4 py-3 border-2 rounded-xl 
                                       focus:outline-none focus:border-pastel-pink text-center text-lg
                                       transition-colors placeholder:text-gray-600 text-gray-800"
                            style={{ borderColor: currentTheme.secondary }}
                            autoFocus
                            disabled={isAdminMode}
                        />
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm text-center whitespace-pre-line">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || isAdminMode}
                        className="w-full py-3 rounded-xl text-white font-bold text-lg
                                   transition-all transform hover:scale-105 disabled:opacity-50"
                        style={{ backgroundColor: currentTheme.button }}
                    >
                        {isAdminMode ? 'Switch to User Mode First' : loading ? t('pw.checking') : `✨ ${t('pw.button')} ✨`}
                    </button>
                </form>

                <p className="text-xs text-center text-gray-400 mt-4">
                    {t('pw.demoHint')} <span className="font-mono bg-gray-100 px-1 rounded">{correctPassword}</span>
                </p>
            </div>
        </div>
    );
}
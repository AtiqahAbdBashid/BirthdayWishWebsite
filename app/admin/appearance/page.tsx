'use client';

import { useTheme } from '@/context/ThemeContext';
import { themes, ThemeKey } from '@/lib/themes';
import { ArrowLeft } from 'lucide-react';

interface AppearanceSettingsPageProps {
    onBack?: () => void;
    embedded?: boolean;
}

export default function AppearanceSettingsPage({ onBack, embedded = false }: AppearanceSettingsPageProps) {
    const { currentTheme, themeKey, setThemeKey } = useTheme();

    const content = (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(themes).map(([key, theme]) => (
                    <button
                        key={key}
                        onClick={() => setThemeKey(key as ThemeKey)}
                        className={`p-6 rounded-2xl transition-all text-left ${themeKey === key ? 'ring-4 ring-offset-2 scale-105 shadow-xl' : 'hover:scale-102 hover:shadow-lg'
                            }`}
                        style={{ backgroundColor: theme.primary }}
                    >
                        <h3 className="text-xl font-bold" style={{ color: theme.text }}>{theme.name}</h3>
                        <div className="flex gap-2 mt-4">
                            <div className="w-8 h-8 rounded-full" style={{ backgroundColor: theme.primary }} />
                            <div className="w-8 h-8 rounded-full" style={{ backgroundColor: theme.secondary }} />
                            <div className="w-8 h-8 rounded-full" style={{ backgroundColor: theme.accent }} />
                        </div>
                        <p className="text-sm mt-4 opacity-70" style={{ color: theme.text }}>
                            {themeKey === key ? '✓ Currently selected' : 'Click to preview'}
                        </p>
                    </button>
                ))}
            </div>

            <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-lg mb-4">Live Preview</h3>
                <div className="flex flex-col items-center gap-4">
                    <div className="px-6 py-3 rounded-full text-white font-semibold" style={{ backgroundColor: currentTheme.button }}>
                        Button Preview
                    </div>
                    <p style={{ color: currentTheme.text }}>Text color preview</p>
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
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Appearance</h2>
                    <p className="text-gray-500">Choose your color theme</p>
                </div>
                {content}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Appearance</h1>
                <p className="text-gray-500 mt-1">Choose your color theme</p>
            </div>
            {content}
        </div>
    );
}
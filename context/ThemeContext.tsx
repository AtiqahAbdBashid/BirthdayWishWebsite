'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { themes, ThemeKey } from '@/lib/themes';

type ViewMode = 'admin' | 'user';

interface ThemeContextType {
    themeKey: ThemeKey;
    setThemeKey: (key: ThemeKey) => void;
    currentTheme: typeof themes[ThemeKey];
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;
    refreshTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [themeKey, setThemeKey] = useState<ThemeKey>('pastel-pink');
    const [currentTheme, setCurrentTheme] = useState(themes['pastel-pink']);
    const [viewMode, setViewMode] = useState<ViewMode>('user');

    useEffect(() => {
        const savedTheme = localStorage.getItem('demoTheme') as ThemeKey;
        if (savedTheme && themes[savedTheme]) {
            setThemeKey(savedTheme);
            setCurrentTheme(themes[savedTheme]);
        }

        const savedViewMode = localStorage.getItem('viewMode') as ViewMode;
        if (savedViewMode) {
            setViewMode(savedViewMode);
        }
    }, []);

    // Expose the theme's button colour to CSS (used by the games, wish page and language toggle).
    useEffect(() => {
        document.documentElement.style.setProperty('--theme-accent', currentTheme.button);
    }, [currentTheme]);

    const handleSetTheme = (key: ThemeKey) => {
        setThemeKey(key);
        setCurrentTheme(themes[key]);
        localStorage.setItem('demoTheme', key);
        window.dispatchEvent(new CustomEvent('themeChanged', {
            detail: { theme: key, colors: themes[key] }
        }));
    };

    const handleSetViewMode = (mode: ViewMode) => {
        setViewMode(mode);
        localStorage.setItem('viewMode', mode);
        window.dispatchEvent(new CustomEvent('viewModeChanged', { detail: { viewMode: mode } }));
    };

    const refreshTheme = () => {
        const savedTheme = localStorage.getItem('demoTheme') as ThemeKey;
        if (savedTheme && themes[savedTheme]) {
            setThemeKey(savedTheme);
            setCurrentTheme(themes[savedTheme]);
        }
    };

    return (
        <ThemeContext.Provider value={{
            themeKey,
            setThemeKey: handleSetTheme,
            currentTheme,
            viewMode,
            setViewMode: handleSetViewMode,
            refreshTheme,
        }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
};
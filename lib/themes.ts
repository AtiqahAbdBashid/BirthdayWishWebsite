export const themes = {
    'pastel-pink': {
        name: 'Pastel Pink',
        primary: '#FFD1DC',
        secondary: '#A7C7E7',
        accent: '#FDFD97',
        text: '#e07fd1ff',
        button: '#e07fd1ff',
        background: '#FFD1DC',
        backgroundImage: '/images/background-pink.jpg',
        titleColor: '#1f6bb7ff',
        nameColor: '#e07fd1ff',

        petalColors: ['#e993e7ff', '#c422cdff', '#198fbaff', '#3e55e8ff', '#FFD966', '#efb146ff'],
        petalCount: 45,
        petalSpeed: 2,
        petalSize: { min: 5, max: 10 },
    },
    'pastel-blue': {
        name: 'Pastel Blue',
        primary: '#A7C7E7',
        secondary: '#FFD1DC',
        accent: '#FDFD97',
        text: '#3a84ceff',
        button: '#1b619eff',
        backgroundImage: '/images/background-blue.jpg',
        background: '#A7C7E7',
        titleColor: '#a89203d6',
        nameColor: '#1b619eff',

        petalColors: ['#e993e7ff', '#c422cdff', '#198fbaff', '#3e55e8ff', '#FFD966', '#efb146ff'],
        petalCount: 45,
        petalSpeed: 2,
        petalSize: { min: 5, max: 10 },
    },
    'pastel-yellow': {
        name: 'Pastel Yellow',
        primary: '#FDFD97',
        secondary: '#FFD1DC',
        accent: '#A7C7E7',
        text: '#a89203d6',
        button: '#a89203d6',
        background: '#FDFD97',
        backgroundImage: '/images/background-yellow.jpg',
        titleColor: '#ea6a88ff',
        nameColor: '#a89203d6',

        petalColors: ['#e993e7ff', '#c422cdff', '#198fbaff', '#3e55e8ff', '#FFD966', '#efb146ff'],
        petalCount: 45,
        petalSpeed: 2,
        petalSize: { min: 5, max: 10 },
    },
};


export type ThemeKey = keyof typeof themes;

// Helper function to get theme by key
export const getTheme = (key: ThemeKey) => themes[key];

// Default theme
export const defaultTheme = themes['pastel-pink'];
'use client';

import { createContext, useContext, useState, useEffect } from 'react';

interface CarouselPhoto {
    id: string;
    image_url: string;
    caption: string;
}

interface DemoConfig {
    birthday_person_name: string;
    author_name: string;           // ← This is your signature name
    birthday_date: string;
    password: string;
    letter_title: string;
    letter_content: string;        // ← Main letter text
    letter_caption: string;        // ← Caption under photo
    letter_tagline: string;        // ← Bottom tagline
    letter_photo: string;
    special_message: string;
    reminders: { oneDayBefore: boolean; onTheDay: boolean; } | null;
    carousel_photos: CarouselPhoto[];
    background_music_url: string | null;
}

const DEFAULT_CONFIG: DemoConfig = {
    birthday_person_name: 'Rosé',
    author_name: 'Lisa',
    birthday_date: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 7).toISOString().split('T')[0],
    password: 'demo123',
    letter_title: 'Dear [Name],',
    letter_content: `As someone special to me, I want you to know what you meant to me...`,
    letter_caption: 'A special memory we share',
    letter_tagline: 'Your signature here',
    letter_photo: '',
    special_message: 'Here is a collection of birthday wishes from everyone who appreciates you. We love you! 💕',
    reminders: null,
    carousel_photos: [
        { id: '1', image_url: '/images/memories/photo-1.jpg', caption: '' },
        { id: '2', image_url: '/images/memories/photo-2.jpg', caption: '' },
        { id: '3', image_url: '/images/memories/photo-3.jpg', caption: '' },
        { id: '4', image_url: '/images/memories/photo-4.jpg', caption: '' },
        { id: '5', image_url: '/images/memories/photo-5.jpg', caption: '' },
    ],
    background_music_url: null,
};

interface DemoConfigContextType {
    config: DemoConfig;
    updateConfig: (updates: Partial<DemoConfig>) => void;
    updateCarouselPhoto: (id: string, updates: Partial<CarouselPhoto>) => void;
    addCarouselPhoto: (photo: CarouselPhoto) => void;
    deleteCarouselPhoto: (id: string) => void;
    reorderCarouselPhotos: (newOrder: CarouselPhoto[]) => void;
    resetToDefault: () => void;
}

const DemoConfigContext = createContext<DemoConfigContextType | undefined>(undefined);

export function DemoConfigProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<DemoConfig>(DEFAULT_CONFIG);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('demoConfig');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setConfig(parsed);
            } catch (e) {
                console.error('Failed to parse saved config');
            }
        }
        setIsLoaded(true);
    }, []);

    // Save to localStorage whenever config changes
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('demoConfig', JSON.stringify(config));
            // Dispatch event for other components to update
            window.dispatchEvent(new CustomEvent('demoConfigUpdated', { detail: config }));
        }
    }, [config, isLoaded]);

    const updateConfig = (updates: Partial<DemoConfig>) => {
        setConfig(prev => ({ ...prev, ...updates }));
    };

    const updateCarouselPhoto = (id: string, updates: Partial<CarouselPhoto>) => {
        setConfig(prev => ({
            ...prev,
            carousel_photos: prev.carousel_photos.map(photo =>
                photo.id === id ? { ...photo, ...updates } : photo
            ),
        }));
    };

    const addCarouselPhoto = (photo: CarouselPhoto) => {
        setConfig(prev => ({
            ...prev,
            carousel_photos: [...prev.carousel_photos, photo],
        }));
    };

    const deleteCarouselPhoto = (id: string) => {
        setConfig(prev => ({
            ...prev,
            carousel_photos: prev.carousel_photos.filter(photo => photo.id !== id),
        }));
    };

    const reorderCarouselPhotos = (newOrder: CarouselPhoto[]) => {
        setConfig(prev => ({
            ...prev,
            carousel_photos: newOrder,
        }));
    };

    const resetToDefault = () => {
        setConfig(DEFAULT_CONFIG);
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pastel-pink"></div>
            </div>
        );
    }

    return (
        <DemoConfigContext.Provider value={{
            config,
            updateConfig,
            updateCarouselPhoto,
            addCarouselPhoto,
            deleteCarouselPhoto,
            reorderCarouselPhotos,
            resetToDefault,
        }}>
            {children}
        </DemoConfigContext.Provider>
    );
}

export const useDemoConfig = () => {
    const context = useContext(DemoConfigContext);
    if (!context) throw new Error('useDemoConfig must be used within DemoConfigProvider');
    return context;
};
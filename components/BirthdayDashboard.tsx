'use client';

import { useEffect, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import Link from 'next/link';
import { Heart, MessageCircle, Film, X, RotateCcw, Smartphone } from 'lucide-react';
import BirthdayLetter from '@/components/BirthdayLetter';
import SwipeWishViewer from '@/components/SwipeWishViewer';
import { useLocalWishes } from '@/lib/localWishes';
import { useT } from '@/lib/i18n';

type Wish = {
    id: string;
    name: string;
    type: 'text' | 'image' | 'video';
    message: string | null;
    file_url: string | null;
    created_at: string;
    /** Saved in this browser from the "Send a wish" page. */
    local?: boolean;
};

// Sample text wishes
const DEMO_TEXT_WISHES: Wish[] = [
    {
        id: 'text1',
        name: 'Sarah',
        type: 'text',
        message: 'Happy Birthday! So grateful to have you in my life! 🎂✨',
        file_url: null,
        created_at: new Date().toISOString(),
    },
    {
        id: 'text2',
        name: 'Ahmad',
        type: 'text',
        message: 'May your day be as wonderful as you are! 🎉',
        file_url: null,
        created_at: new Date().toISOString(),
    },
    {
        id: 'text3',
        name: 'Maya',
        type: 'text',
        message: 'Sending you the biggest birthday hug! Love you! 💕',
        file_url: null,
        created_at: new Date().toISOString(),
    },
];

// Create image wishes from carousel photos
const createImageWishesFromCarousel = (carouselPhotos: any[]): Wish[] => {
    return carouselPhotos.map((photo, index) => ({
        id: `carousel-${photo.id}`,
        name: `Friend ${index + 1}`,
        type: 'image' as const,
        message: photo.caption || 'A beautiful memory 💕',
        file_url: photo.image_url,
        created_at: new Date().toISOString(),
    }));
};

export default function DemoDashboard({ onReplayGames }: { onReplayGames?: () => void }) {
    const { config } = useDemoConfig();
    const { currentTheme } = useTheme();
    const { t, date } = useT();
    const { wishes: localWishes } = useLocalWishes();
    const [showLetter, setShowLetter] = useState(false);
    const [showSwipeView, setShowSwipeView] = useState(false);
    const [activeTab, setActiveTab] = useState<'all' | 'text' | 'media'>('all');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedImageName, setSelectedImageName] = useState<string>('');
    const [letterFromButton, setLetterFromButton] = useState(false);

    // Create image wishes from carousel photos
    const imageWishes = createImageWishesFromCarousel(config.carousel_photos);
    const hasImages = imageWishes.length > 0;

    // Create special wish from author
    const specialWish: Wish = {
        id: 'special-message',
        name: config.author_name,
        type: 'text',
        message: config.special_message,
        file_url: '/images/photo.jpg',
        created_at: new Date().toISOString(),
    };

    // Wishes sent from this browser come first, then the hardcoded demo wishes.
    const allWishes: Wish[] = [...localWishes, ...DEMO_TEXT_WISHES, ...imageWishes];
    const textCount = allWishes.filter(w => w.type === 'text').length;
    const mediaCount = allWishes.length - textCount;

    // Combine all wishes for swipe viewer
    const allWishesForSwipe = [specialWish, ...allWishes];

    // Filter wishes based on active tab
    const filteredWishes = allWishes.filter(wish => {
        if (activeTab === 'all') return true;
        if (activeTab === 'text') return wish.type === 'text';
        if (activeTab === 'media') return wish.type === 'image' || wish.type === 'video';
        return true;
    });

    const firstName = config.birthday_person_name.split(' ')[0];

    return (
        <div
            className="min-h-screen"
            style={{
                backgroundImage: `url('${currentTheme.backgroundImage}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundColor: currentTheme.background,
            }}
        >
            <div className="min-h-screen bg-white/40 backdrop-blur-[1px]">
                {/* Header */}
                <header className="bg-gray/90 backdrop-blur-sm shadow-sm sticky top-0 z-10">
                    <div className="max-w-6xl mx-auto px-4 py-4">
                        <h1 className="text-center text-base sm:text-lg md:text-2xl font-bold truncate" style={{ color: currentTheme.text }}>
                            {t('dash.title', { name: firstName })}
                        </h1>
                    </div>
                </header>

                <main className="max-w-6xl mx-auto px-4 py-8">
                    {/* Special Message Card */}
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-8 transform hover:scale-105 transition-transform border border-white/50">
                        <div className="flex items-center gap-6 flex-wrap md:flex-nowrap">
                            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 flex-shrink-0"
                                style={{ borderColor: currentTheme.primary }}>
                                <img
                                    src="/images/photo.jpg"
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1 p-4 sm:p-5 rounded-2xl shadow-sm" style={{
                                backgroundColor: `${currentTheme.primary}10`,
                                border: `1px solid ${currentTheme.primary}30`
                            }}>
                                <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-1 sm:mb-2" style={{ color: currentTheme.text }}>
                                    {t('dash.special')}
                                </h2>
                                <p className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed">{config.special_message}</p>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-8">
                        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-lg">
                            <div className="text-3xl font-bold" style={{ color: currentTheme.text }}>{allWishes.length}</div>
                            <div className="text-sm text-gray-600">{t('dash.total')}</div>
                        </div>
                        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-lg">
                            <div className="text-3xl font-bold" style={{ color: currentTheme.secondary }}>{textCount}</div>
                            <div className="text-sm text-gray-600">{t('dash.text')}</div>
                        </div>
                        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-lg">
                            <div className="text-3xl font-bold" style={{ color: '#c5c56aff' }}>{mediaCount}</div>
                            <div className="text-sm text-gray-600">{t('dash.media')}</div>
                        </div>
                    </div>

                    {/* Message if no carousel photos */}
                    {!hasImages && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-center">
                            <p className="text-blue-700 text-sm">
                                📸 No photos uploaded yet. Go to <Link href="/admin/carousel" className="underline font-medium">Admin → Carousel Photos</Link> to add your favorite memories!
                            </p>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap justify-center gap-4 mb-4">
                        <button
                            onClick={() => setShowSwipeView(true)}
                            className="px-6 py-3 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center gap-2 border-2 border-white/50"
                            style={{ backgroundColor: currentTheme.button, color: 'white' }}
                        >
                            {t('dash.viewCards')}
                        </button>
                        <button
                            onClick={() => {
                                setLetterFromButton(true);
                                setShowLetter(true);
                            }}
                            className="px-6 py-3 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center gap-2 border-2 border-white/50"
                            style={{ backgroundColor: currentTheme.button, color: 'white' }}
                        >
                            {t('dash.readLetter')}
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex gap-2 mb-6 border-b-2 border-pastel-blue/20 pb-2 bg-white/30 backdrop-blur-sm p-2 rounded-t-lg">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-4 py-2 rounded-lg transition-all ${activeTab === 'all'
                                ? 'text-white shadow-md'
                                : 'hover:bg-white/50 text-gray-700'
                                }`}
                            style={{ backgroundColor: activeTab === 'all' ? currentTheme.button : 'transparent' }}
                        >
                            {t('dash.tabAll')}
                        </button>
                        <button
                            onClick={() => setActiveTab('text')}
                            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${activeTab === 'text'
                                ? 'text-white shadow-md'
                                : 'hover:bg-white/50 text-gray-700'
                                }`}
                            style={{ backgroundColor: activeTab === 'text' ? currentTheme.button : 'transparent' }}
                        >
                            <MessageCircle size={18} />
                            {t('dash.tabText')}
                        </button>
                        <button
                            onClick={() => setActiveTab('media')}
                            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${activeTab === 'media'
                                ? 'text-white shadow-md'
                                : 'hover:bg-white/50 text-gray-700'
                                }`}
                            style={{ backgroundColor: activeTab === 'media' ? currentTheme.button : 'transparent' }}
                        >
                            <Film size={18} />
                            {t('dash.tabMedia')}
                        </button>
                    </div>

                    {/* Wishes Grid */}
                    {filteredWishes.length === 0 ? (
                        <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl">
                            <p className="text-2xl text-gray-400">{t('dash.empty')}</p>
                            <p className="text-gray-500 mt-2">{t('dash.emptyHint')}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredWishes.map((wish) => (
                                <div
                                    key={wish.id}
                                    className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform border border-white/50"
                                >
                                    <div className="p-4 bg-gradient-to-r from-pastel-pink/10 to-pastel-blue/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Heart size={16} style={{ color: currentTheme.primary }} />
                                            <span className="font-semibold text-gray-800">{wish.name}</span>
                                            {wish.local && (
                                                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-xs text-gray-500">
                                                    <Smartphone size={12} /> {t('dash.fromDevice')}
                                                </span>
                                            )}
                                        </div>

                                        {/* Image Media Content */}
                                        {wish.file_url && wish.type === 'image' && (
                                            <div className="mb-4 rounded-lg overflow-hidden bg-gray-100">
                                                <div
                                                    className="cursor-pointer group relative"
                                                    onClick={() => {
                                                        setSelectedImage(wish.file_url!);
                                                        setSelectedImageName(t('dash.wishFrom', { name: wish.name }));
                                                    }}
                                                >
                                                    <img
                                                        src={wish.file_url}
                                                        alt={t('dash.wishFrom', { name: wish.name })}
                                                        className="w-full h-48 object-cover group-hover:opacity-90 transition-opacity"
                                                    />
                                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                                                        <span className="bg-white text-pastel-pink px-3 py-1 rounded-full text-sm font-semibold">
                                                            {t('dash.enlarge')}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Video Media Content */}
                                        {wish.file_url && wish.type === 'video' && (
                                            <div className="mb-4 rounded-lg overflow-hidden bg-black">
                                                <video src={wish.file_url} controls playsInline className="w-full h-48 object-contain" />
                                            </div>
                                        )}

                                        {/* Message */}
                                        {wish.message && (
                                            <p className="text-gray-700 text-sm mb-3">{wish.message}</p>
                                        )}

                                        {/* Date */}
                                        <p className="text-xs text-gray-400">
                                            {date(wish.created_at)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Image Lightbox */}
                    {selectedImage && (
                        <div
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundColor: 'rgba(0, 0, 0, 0.95)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 999999,
                            }}
                            onClick={() => setSelectedImage(null)}
                        >
                            <div
                                style={{
                                    position: 'relative',
                                    width: 'auto',
                                    height: 'auto',
                                    maxWidth: '95vw',
                                    maxHeight: '95vh',
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <img
                                    src={selectedImage}
                                    alt={selectedImageName}
                                    style={{
                                        display: 'block',
                                        maxWidth: '95vw',
                                        maxHeight: '95vh',
                                        width: 'auto',
                                        height: 'auto',
                                        objectFit: 'contain',
                                        borderRadius: '8px',
                                        boxShadow: '0 25px 50px -12px black',
                                    }}
                                />
                                <button
                                    onClick={() => setSelectedImage(null)}
                                    aria-label={t('common.close')}
                                    style={{
                                        position: 'absolute',
                                        top: '10px',
                                        right: '10px',
                                        background: 'rgba(255,255,255,0.2)',
                                        border: 'none',
                                        borderRadius: '50%',
                                        width: '40px',
                                        height: '40px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        backdropFilter: 'blur(4px)',
                                        color: 'white',
                                    }}
                                >
                                    <X size={24} />
                                </button>
                                <div
                                    style={{
                                        position: 'absolute',
                                        bottom: '20px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        background: 'rgba(0,0,0,0.5)',
                                        color: 'white',
                                        padding: '8px 16px',
                                        borderRadius: '999px',
                                        fontSize: '14px',
                                        backdropFilter: 'blur(4px)',
                                    }}
                                >
                                    {selectedImageName}
                                </div>
                            </div>
                        </div>
                    )}

                    <p className="text-center text-sm text-gray-500 mt-8">
                        {t('dash.demoNote')}
                    </p>
                    {onReplayGames && (
                        <button
                            onClick={onReplayGames}
                            className="mx-auto mt-3 flex items-center gap-1.5 text-sm text-gray-600 underline"
                        >
                            <RotateCcw size={14} /> {t('dash.replay')}
                        </button>
                    )}
                </main>
            </div>

            {/* Letter Component */}
            <BirthdayLetter isOpen={showLetter} onClose={() => {
                setShowLetter(false);
                setLetterFromButton(false);
            }} />

            {/* Swipe Wish Viewer */}
            {showSwipeView && (
                <SwipeWishViewer wishes={allWishesForSwipe} onClose={() => setShowSwipeView(false)} />
            )}
        </div>
    );
}
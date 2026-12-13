'use client';

import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { Settings, Image, PenTool, Music, Palette, Calendar, LogOut } from 'lucide-react';

// Import all admin section components
import GeneralSettings from '@/app/admin/general/page';
import CarouselSettings from '@/app/admin/carousel/page';
import LetterSettings from '@/app/admin/letter/page';
import MediaSettings from '@/app/admin/media/page';
import AppearanceSettings from '@/app/admin/appearance/page';
import ScheduleSettings from '@/app/admin/schedule/page';

type AdminSection = 'main' | 'general' | 'carousel' | 'letter' | 'media' | 'appearance' | 'schedule';

export default function AdminDashboardEmbedded() {
    const { currentTheme, setThemeKey, themeKey } = useTheme();
    const { config } = useDemoConfig();
    const [activeSection, setActiveSection] = useState<AdminSection>('main');

    const menuItems = [
        { id: 'general', icon: Settings, label: 'General Settings', desc: 'Birthday name, date, password' },
        { id: 'carousel', icon: Image, label: 'Carousel Photos', desc: 'Upload and arrange photos' },
        { id: 'letter', icon: PenTool, label: 'Birthday Letter', desc: 'Edit your personal message' },
        { id: 'media', icon: Music, label: 'Media', desc: 'Upload background music' },
        { id: 'appearance', icon: Palette, label: 'Appearance', desc: 'Customize colors and theme' },
        { id: 'schedule', icon: Calendar, label: 'Schedule', desc: 'Set birthday date' },
    ];

    const renderContent = () => {
        switch (activeSection) {
            case 'general':
                return <GeneralSettings onBack={() => setActiveSection('main')} embedded={true} />;
            case 'carousel':
                return <CarouselSettings onBack={() => setActiveSection('main')} embedded={true} />;
            case 'letter':
                return <LetterSettings onBack={() => setActiveSection('main')} embedded={true} />;
            case 'media':
                return <MediaSettings onBack={() => setActiveSection('main')} embedded={true} />;
            case 'appearance':
                return <AppearanceSettings onBack={() => setActiveSection('main')} embedded={true} />;
            case 'schedule':
                return <ScheduleSettings onBack={() => setActiveSection('main')} embedded={true} />;
            default:
                return (
                    <>
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold text-gray-800">Customize Your Birthday Website</h2>
                            <p className="text-gray-500 mt-2">Make it personal and unique for the birthday person</p>
                        </div>

                        {/* Theme Preview Section */}
                        <div className="mb-8 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                            <h3 className="font-semibold text-gray-800 mb-4">Current Theme Preview</h3>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full overflow-hidden border-2" style={{ borderColor: currentTheme.primary }}>
                                    <img src="/images/photo.jpg" alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="font-medium" style={{ color: currentTheme.text }}>
                                        {config.birthday_person_name || 'Birthday Person'}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                        {config.special_message ? config.special_message.substring(0, 80) + '...' : 'Your custom message will appear here'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-4">
                                <button
                                    onClick={() => setThemeKey('pastel-pink')}
                                    className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-pink' ? 'ring-2 ring-offset-2' : ''}`}
                                    style={{ backgroundColor: '#FFD1DC' }}
                                    title="Pastel Pink"
                                />
                                <button
                                    onClick={() => setThemeKey('pastel-blue')}
                                    className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-blue' ? 'ring-2 ring-offset-2' : ''}`}
                                    style={{ backgroundColor: '#A7C7E7' }}
                                    title="Pastel Blue"
                                />
                                <button
                                    onClick={() => setThemeKey('pastel-yellow')}
                                    className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-yellow' ? 'ring-2 ring-offset-2' : ''}`}
                                    style={{ backgroundColor: '#FDFD97' }}
                                    title="Pastel Yellow"
                                />
                            </div>
                        </div>

                        {/* Menu Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveSection(item.id as AdminSection)}
                                    className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow border border-gray-100 text-left w-full cursor-pointer"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${currentTheme.primary}20` }}>
                                            <item.icon size={24} style={{ color: currentTheme.primary }} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg text-gray-800">{item.label}</h3>
                                            <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </>
                );
        }
    };

    return (
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden">
            {/* Admin Header */}
            <div className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: currentTheme.primary }}>
                        <span className="text-white text-sm">👑</span>
                    </div>
                    <h2 className="text-xl font-bold" style={{ color: currentTheme.text }}>
                        Admin Dashboard
                    </h2>
                    {activeSection !== 'main' && (
                        <button
                            onClick={() => setActiveSection('main')}
                            className="ml-4 text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                        >
                            ← Back to Menu
                        </button>
                    )}
                </div>
            </div>

            <div className="p-6">
                {renderContent()}
            </div>
        </div>
    );
}
'use client';

import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import Link from 'next/link';
import { Settings, Image, PenTool, Music, Palette, Calendar, LogOut } from 'lucide-react';

export default function AdminDashboard() {
    const { currentTheme, setThemeKey, themeKey } = useTheme();
    const { config } = useDemoConfig();

    const menuItems = [
        { href: '/admin/general', icon: Settings, label: 'General Settings', desc: 'Birthday name, date, password' },
        { href: '/admin/carousel', icon: Image, label: 'Carousel Photos', desc: 'Upload and arrange photos' },
        { href: '/admin/letter', icon: PenTool, label: 'Birthday Letter', desc: 'Edit your personal message' },
        { href: '/admin/media', icon: Music, label: 'Media', desc: 'Upload background music' },
        { href: '/admin/appearance', icon: Palette, label: 'Appearance', desc: 'Customize colors and theme' },
        { href: '/admin/schedule', icon: Calendar, label: 'Schedule', desc: 'Set birthday date' },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Admin Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: currentTheme.primary }}>
                            <span className="text-white text-sm">👑</span>
                        </div>
                        <h1 className="text-2xl font-bold" style={{ color: currentTheme.text }}>
                            Admin Dashboard
                        </h1>
                    </div>
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        <LogOut size={18} />
                        Exit Admin
                    </Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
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
                            style={{ backgroundColor: '#FFD1DC', boxShadow: themeKey === 'pastel-pink' ? `0 0 0 2px ${currentTheme.text}` : 'none' }}
                            title="Pastel Pink"
                        />
                        <button
                            onClick={() => setThemeKey('pastel-blue')}
                            className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-blue' ? 'ring-2 ring-offset-2' : ''}`}
                            style={{ backgroundColor: '#A7C7E7', boxShadow: themeKey === 'pastel-blue' ? `0 0 0 2px ${currentTheme.text}` : 'none' }}
                            title="Pastel Blue"
                        />
                        <button
                            onClick={() => setThemeKey('pastel-yellow')}
                            className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-yellow' ? 'ring-2 ring-offset-2' : ''}`}
                            style={{ backgroundColor: '#FDFD97', boxShadow: themeKey === 'pastel-yellow' ? `0 0 0 2px ${currentTheme.text}` : 'none' }}
                            title="Pastel Yellow"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {menuItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow border border-gray-100"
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
                        </Link>
                    ))}
                </div>
            </main>
        </div>
    );
}
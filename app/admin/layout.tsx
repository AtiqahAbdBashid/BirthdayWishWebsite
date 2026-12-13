'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { ArrowLeft, Home, Settings, Image, PenTool, Music, Palette, Calendar } from 'lucide-react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { currentTheme } = useTheme();
    const pathname = usePathname();

    // Navigation items
    const navItems = [
        { href: '/admin', icon: Home, label: 'Dashboard' },
        { href: '/admin/general', icon: Settings, label: 'General' },
        { href: '/admin/carousel', icon: Image, label: 'Carousel' },
        { href: '/admin/letter', icon: PenTool, label: 'Letter' },
        { href: '/admin/media', icon: Music, label: 'Media' },
        { href: '/admin/appearance', icon: Palette, label: 'Appearance' },
        { href: '/admin/schedule', icon: Calendar, label: 'Schedule' },
    ];

    // Check if current page is main admin dashboard
    const isAdminDashboard = pathname === '/admin';

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Admin Header with Navigation */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                            {/* Back to Home Arrow */}
                            <Link
                                href="/"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                                title="Back to Homepage"
                            >
                                <ArrowLeft size={20} />
                                <span className="text-sm hidden sm:inline">Home</span>
                            </Link>

                            {/* Divider */}
                            <div className="w-px h-6 bg-gray-200"></div>

                            {/* Admin Title with Icon */}
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: currentTheme.primary }}>
                                    <span className="text-white text-sm">👑</span>
                                </div>
                                <h1 className="text-xl font-bold" style={{ color: currentTheme.text }}>
                                    Admin Dashboard
                                </h1>
                            </div>
                        </div>

                        {/* Navigation Tabs - Shows on all admin pages except main dashboard */}
                        <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${isActive
                                                ? 'text-white shadow-sm'
                                                : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                        style={{ backgroundColor: isActive ? currentTheme.button : 'transparent' }}
                                    >
                                        <span className="flex items-center gap-2">
                                            <item.icon size={16} />
                                            {item.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Breadcrumb for sub-pages */}
                    {!isAdminDashboard && (
                        <div className="mt-3 text-sm text-gray-500 flex items-center gap-2">
                            <Link href="/admin" className="hover:text-gray-700 flex items-center gap-1">
                                <Home size={14} />
                                Admin
                            </Link>
                            <span>/</span>
                            <span style={{ color: currentTheme.text }}>
                                {navItems.find(item => item.href === pathname)?.label || 'Settings'}
                            </span>
                        </div>
                    )}
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    );
}
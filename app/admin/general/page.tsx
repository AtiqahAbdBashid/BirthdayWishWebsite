'use client';

import { useDemoConfig } from '@/context/DemoConfigContext';
import { useTheme } from '@/context/ThemeContext';
import { Save, Loader2, RotateCcw, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

interface GeneralSettingsPageProps {
    onBack?: () => void;  // Optional - only used when embedded
    embedded?: boolean;    // Flag to know if we're in embedded mode
}

export default function GeneralSettingsPage({ onBack, embedded = false }: GeneralSettingsPageProps) {
    const { config, updateConfig, resetToDefault } = useDemoConfig();
    const { currentTheme } = useTheme();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setMessage('Settings saved successfully!');
            setTimeout(() => setMessage(''), 3000);
            setSaving(false);
        }, 500);
    };

    const handleReset = () => {
        if (confirm('Reset all settings to default?')) {
            resetToDefault();
            setMessage('Reset to default settings!');
            setTimeout(() => setMessage(''), 3000);
        }
    };

    // Content that stays the same in both modes
    const content = (
        <div>
            {message && (
                <div className="mb-6 p-4 rounded-xl bg-green-100 text-green-700">
                    {message}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Birthday Person's Name
                    </label>
                    <input
                        type="text"
                        value={config.birthday_person_name}
                        onChange={(e) => updateConfig({ birthday_person_name: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                        style={{ borderColor: currentTheme.secondary, color: "gray" }}
                        placeholder="e.g., Rose"
                    />
                    <p className="text-xs text-gray-500 mt-1">This name will appear throughout the site</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Author's Name
                    </label>
                    <input
                        type="text"
                        value={config.author_name}
                        onChange={(e) => updateConfig({ author_name: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                        style={{ borderColor: currentTheme.secondary, color: "gray" }}
                        placeholder="e.g., Lisa"
                    />
                    <p className="text-xs text-gray-500 mt-1">Your name for the letter signature</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Birthday Date
                    </label>
                    <input
                        type="date"
                        value={config.birthday_date}
                        onChange={(e) => updateConfig({ birthday_date: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                        style={{ borderColor: currentTheme.secondary, color: "gray" }}
                    />
                    <p className="text-xs text-gray-500 mt-1">The countdown will automatically update</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Demo Password
                    </label>
                    <input
                        type="text"
                        value={config.password}
                        onChange={(e) => updateConfig({ password: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                        style={{ borderColor: currentTheme.secondary, color: "gray" }}
                        placeholder="demo123"
                    />
                    <p className="text-xs text-gray-500 mt-1">Password for "Open Your Surprise" button</p>
                </div>

                {/* Special Message - Full Width */}
                <div className="bg-white rounded-xl shadow-sm p-6 md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Special Message (for Dashboard)
                    </label>
                    <textarea
                        value={config.special_message}
                        onChange={(e) => updateConfig({ special_message: e.target.value })}
                        rows={5}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 font-['Cormorant_Garamond'] text-lg"
                        style={{ borderColor: currentTheme.secondary, color: "gray" }}
                        placeholder="Write a special message that appears on the dashboard..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        This message will appear on the birthday person's dashboard above all the wishes.
                    </p>
                </div>
            </div>
        </div>
    );

    // Embedded mode (appears below homepage)
    if (embedded) {
        return (
            <div className="space-y-6">
                {/* Back button for embedded mode */}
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
                        <h2 className="text-2xl font-bold text-gray-800">General Settings</h2>
                        <p className="text-gray-500">Customize your birthday website</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={handleReset}
                            className="px-6 py-3 rounded-xl text-gray-600 font-semibold flex items-center gap-2 hover:scale-105 transition-transform border-2"
                            style={{ borderColor: currentTheme.secondary }}
                        >
                            <RotateCcw size={20} />
                            Reset
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                            style={{ backgroundColor: currentTheme.button }}
                        >
                            {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {content}
            </div>
        );
    }

    // Standalone mode (full page)
    return (
        <div className="max-w-4xl mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">General Settings</h1>
                    <p className="text-gray-500 mt-1">Customize your birthday website</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleReset}
                        className="px-6 py-3 rounded-xl text-gray-600 font-semibold flex items-center gap-2 hover:scale-105 transition-transform border-2"
                        style={{ borderColor: currentTheme.secondary }}
                    >
                        <RotateCcw size={20} />
                        Reset to Default
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                        style={{ backgroundColor: currentTheme.button }}
                    >
                        {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {content}
        </div>
    );
}
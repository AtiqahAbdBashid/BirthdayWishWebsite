'use client';

import { useState, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { Save, Loader2, Upload, X, ArrowLeft } from 'lucide-react';

interface LetterSettingsPageProps {
    onBack?: () => void;
    embedded?: boolean;
}

export default function LetterSettingsPage({ onBack, embedded = false }: LetterSettingsPageProps) {
    const { currentTheme } = useTheme();
    const { config, updateConfig } = useDemoConfig();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [photoPreview, setPhotoPreview] = useState(config.letter_photo || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const imageUrl = reader.result as string;
                setPhotoPreview(imageUrl);
                updateConfig({ letter_photo: imageUrl });
            };
            reader.readAsDataURL(file);
        }
    };

    const removePhoto = () => {
        setPhotoPreview('');
        updateConfig({ letter_photo: '' });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setTimeout(() => {
            setMessage('Letter saved successfully!');
            setTimeout(() => setMessage(''), 3000);
            setSaving(false);
        }, 500);
    };

    const content = (
        <div className="space-y-6">
            {message && (
                <div className="p-4 rounded-xl bg-green-100 text-green-700">
                    {message}
                </div>
            )}

            {/* Photo Upload Section */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Letter Photo (appears before signature)
                </label>
                <p className="text-xs text-gray-500 mb-3">
                    Upload a photo to appear with your letter
                </p>

                {!photoPreview ? (
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-pastel-pink transition-colors"
                        style={{ borderColor: currentTheme.secondary }}
                    >
                        <Upload className="mx-auto mb-2" size={32} style={{ color: currentTheme.secondary }} />
                        <p className="text-gray-500">Click to upload a photo</p>
                        <p className="text-xs text-gray-400 mt-1">JPEG, PNG, GIF up to 5MB</p>
                    </div>
                ) : (
                    <div className="relative">
                        <div className="rounded-lg overflow-hidden border-2" style={{ borderColor: currentTheme.secondary }}>
                            <img src={photoPreview} alt="Letter photo" className="w-full max-h-64 object-cover" />
                        </div>
                        <button
                            onClick={removePhoto}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                />
            </div>

            {/* Photo Caption */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Photo Caption
                </label>
                <input
                    type="text"
                    value={config.letter_caption}
                    onChange={(e) => updateConfig({ letter_caption: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 placeholder:text-gray-400"
                    style={{ borderColor: currentTheme.secondary, color: "gray" }}
                    placeholder="e.g., That time I finally got to know you..."
                />
                <p className="text-xs text-gray-500 mt-1">
                    This caption will appear below the photo
                </p>
            </div>

            {/* Letter Content */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Letter Content
                </label>
                <textarea
                    value={config.letter_content}
                    onChange={(e) => updateConfig({ letter_content: e.target.value })}
                    rows={10}
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 font-['Cormorant_Garamond'] text-lg placeholder:text-gray-400"
                    style={{ borderColor: currentTheme.secondary, color: "gray" }}
                    placeholder="Write your heartfelt message here..."
                />
            </div>

            {/* Tagline (Bottom of letter) */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tagline (appears at the very bottom of the letter)
                </label>
                <input
                    type="text"
                    value={config.letter_tagline}
                    onChange={(e) => updateConfig({ letter_tagline: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 placeholder:text-gray-400"
                    style={{ borderColor: currentTheme.secondary, color: "gray" }}
                    placeholder="e.g., Your favourite Malaysian Abla."
                />
                <p className="text-xs text-gray-500 mt-1">
                    This will appear below your signature
                </p>
            </div>

            {/* Live Preview */}
            <div className="bg-gradient-to-br from-pastel-pink/10 to-pastel-blue/10 rounded-xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">📄 Live Preview</h3>
                <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="font-['Great_Vibes'] text-3xl text-pastel-pink mb-4">
                        Dear {config.birthday_person_name},
                    </div>
                    <div className="font-['Cormorant_Garamond'] text-gray-700 whitespace-pre-wrap mb-4">
                        {config.letter_content}
                    </div>
                    {photoPreview && (
                        <div className="my-4">
                            <img src={photoPreview} alt="Preview" className="max-h-48 rounded-lg mx-auto" />
                            {config.letter_caption && (
                                <p className="text-center text-sm text-gray-500 mt-2 italic">
                                    {config.letter_caption}
                                </p>
                            )}
                        </div>
                    )}
                    <div className="text-right mt-6">
                        <p className="font-['Great_Vibes'] text-2xl text-pastel-pink">
                            With all my heart,
                        </p>
                        <p className="text-xl text-gray-600">
                            {config.author_name} 💕
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                            {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    {config.letter_tagline && (
                        <p className="text-center text-sm text-gray-500 italic mt-6 pt-4 border-t border-pastel-pink/30">
                            {config.letter_tagline}
                        </p>
                    )}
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
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Birthday Letter</h2>
                        <p className="text-gray-500">Write your personal message</p>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                        style={{ backgroundColor: currentTheme.button }}
                    >
                        {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                        {saving ? 'Saving...' : 'Save Letter'}
                    </button>
                </div>
                {content}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Birthday Letter</h1>
                    <p className="text-gray-500 mt-1">Write your personal message</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                    style={{ backgroundColor: currentTheme.button }}
                >
                    {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                    {saving ? 'Saving...' : 'Save Letter'}
                </button>
            </div>
            {content}
        </div>
    );
}
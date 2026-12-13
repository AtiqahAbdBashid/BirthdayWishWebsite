'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Upload, X, GripVertical, Loader2, Trash2, ArrowUp, ArrowDown, ArrowLeft, Save } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

interface CarouselPhoto {
    id: string;
    dataUrl: string;
    order: number;
}

interface CarouselSettingsPageProps {
    onBack?: () => void;
    embedded?: boolean;
}

export default function CarouselSettingsPage({ onBack, embedded = false }: CarouselSettingsPageProps) {
    const { currentTheme } = useTheme();
    const [photos, setPhotos] = useState<CarouselPhoto[]>([]);
    const [tempPhotos, setTempPhotos] = useState<CarouselPhoto[]>([]);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);

    // Load saved photos from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('carouselPhotos');
        if (saved) {
            const loadedPhotos = JSON.parse(saved);
            setPhotos(loadedPhotos);
            setTempPhotos(loadedPhotos);
        }
    }, []);

    // Compress image function
    const compressImage = (file: File, maxWidth: number = 1200, quality: number = 0.7): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.onerror = reject;
            };
            reader.onerror = reject;
        });
    };

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (tempPhotos.length >= 5) {
            setMessage('Maximum 5 photos allowed');
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        setUploading(true);
        setMessage('');

        for (const file of acceptedFiles) {
            if (tempPhotos.length >= 5) break;

            if (!file.type.startsWith('image/')) {
                setMessage(`❌ ${file.name} is not an image!`);
                setTimeout(() => setMessage(''), 2000);
                continue;
            }

            try {
                let compressedDataUrl = await compressImage(file, 1200, 0.7);
                let estimatedSize = compressedDataUrl.length;
                let qualityLevel = 0.7;
                while (estimatedSize > 500 * 1024 && qualityLevel > 0.3) {
                    qualityLevel -= 0.1;
                    compressedDataUrl = await compressImage(file, 1000, qualityLevel);
                    estimatedSize = compressedDataUrl.length;
                }

                const newPhoto: CarouselPhoto = {
                    id: Date.now().toString() + Math.random(),
                    dataUrl: compressedDataUrl,
                    order: tempPhotos.length,
                };

                setTempPhotos(prev => [...prev, newPhoto]);
                setMessage(`✅ ${file.name} uploaded! (${(compressedDataUrl.length / 1024).toFixed(0)}KB)`);
                setTimeout(() => setMessage(''), 2000);
            } catch (error) {
                console.error('Upload error:', error);
                setMessage(`❌ Failed to upload ${file.name}`);
                setTimeout(() => setMessage(''), 3000);
            }
        }

        setUploading(false);
    }, [tempPhotos]);

    const handleSave = () => {
        setSaving(true);
        setPhotos(tempPhotos);
        localStorage.setItem('carouselPhotos', JSON.stringify(tempPhotos));

        // Dispatch event to update homepage carousel
        window.dispatchEvent(new CustomEvent('carouselUpdated', {
            detail: { photos: tempPhotos.map(p => p.dataUrl) }
        }));

        setMessage('✅ Carousel updated successfully!');
        setTimeout(() => setMessage(''), 2000);
        setSaving(false);
    };

    const handleCancel = () => {
        setTempPhotos(photos);
        setMessage('Changes discarded');
        setTimeout(() => setMessage(''), 2000);
    };

    const handleDelete = (id: string) => {
        setTempPhotos(prev => prev.filter(p => p.id !== id));
        setMessage('Photo removed (click Save to apply)');
        setTimeout(() => setMessage(''), 2000);
    };

    const moveUp = (index: number) => {
        if (index === 0) return;
        const newPhotos = [...tempPhotos];
        [newPhotos[index - 1], newPhotos[index]] = [newPhotos[index], newPhotos[index - 1]];
        newPhotos.forEach((p, i) => p.order = i);
        setTempPhotos(newPhotos);
    };

    const moveDown = (index: number) => {
        if (index === tempPhotos.length - 1) return;
        const newPhotos = [...tempPhotos];
        [newPhotos[index], newPhotos[index + 1]] = [newPhotos[index + 1], newPhotos[index]];
        newPhotos.forEach((p, i) => p.order = i);
        setTempPhotos(newPhotos);
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
        },
        maxFiles: 5,
        disabled: tempPhotos.length >= 5 || uploading,
    });

    const hasChanges = JSON.stringify(photos) !== JSON.stringify(tempPhotos);

    const content = (
        <>
            {message && (
                <div className={`mb-6 p-4 rounded-xl ${message.includes('✅') || message.includes('success')
                    ? 'bg-green-100 text-green-700'
                    : message.includes('⚠️')
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                    {message}
                </div>
            )}

            {/* Upload Area */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                        ${isDragActive ? 'border-pastel-pink bg-pastel-pink/10' : 'hover:border-pastel-pink'}`}
                    style={{ borderColor: currentTheme.secondary }}
                >
                    <input {...getInputProps()} />
                    <Upload className="mx-auto mb-4" size={40} style={{ color: currentTheme.secondary }} />
                    {uploading ? (
                        <div className="flex items-center justify-center gap-2">
                            <Loader2 className="animate-spin" size={20} />
                            <p className="text-gray-500">Compressing & uploading...</p>
                        </div>
                    ) : isDragActive ? (
                        <p className="text-gray-500">Drop the images here...</p>
                    ) : (
                        <>
                            <p className="text-gray-500">Drag & drop images here, or click to select</p>
                            <p className="text-xs text-gray-400 mt-2">
                                {tempPhotos.length}/5 photos • JPEG, PNG, GIF, WebP • Auto-compressed
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* Photos Grid */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-lg">Your Photos</h3>
                    <p className="text-xs text-gray-400">Drag to reorder • Delete unwanted photos</p>
                </div>

                {tempPhotos.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {tempPhotos.map((photo, index) => (
                            <div key={photo.id} className="relative group">
                                <div className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                                    <img
                                        src={photo.dataUrl}
                                        alt={`Carousel ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <button
                                            onClick={() => handleDelete(photo.id)}
                                            className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                                    <span>Photo {index + 1}</span>
                                    <div className="flex gap-1">
                                        {index > 0 && (
                                            <button
                                                onClick={() => moveUp(index)}
                                                className="p-1 hover:bg-gray-100 rounded"
                                            >
                                                <ArrowUp size={14} />
                                            </button>
                                        )}
                                        {index < tempPhotos.length - 1 && (
                                            <button
                                                onClick={() => moveDown(index)}
                                                className="p-1 hover:bg-gray-100 rounded"
                                            >
                                                <ArrowDown size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-500">
                        <Upload className="mx-auto mb-4" size={48} style={{ color: currentTheme.secondary }} />
                        <p>No photos uploaded yet</p>
                        <p className="text-sm mt-1">Upload up to 5 photos to appear in the carousel</p>
                        <p className="text-xs text-gray-400 mt-2">Images will be automatically compressed to save space</p>
                    </div>
                )}

                {/* Save/Cancel Buttons - Always visible when there are changes */}
                <div className="flex justify-center gap-4 mt-6 pt-4 border-t border-gray-200">
                    {hasChanges && (
                        <>
                            <button
                                onClick={handleCancel}
                                className="px-6 py-2 rounded-xl text-gray-600 font-semibold hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-6 py-2 rounded-xl text-white font-semibold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                                style={{ backgroundColor: currentTheme.button }}
                            >
                                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {saving ? 'Saving...' : 'Save to Carousel'}
                            </button>
                        </>
                    )}
                    {!hasChanges && tempPhotos.length > 0 && (
                        <div className="text-sm text-green-600 flex items-center gap-2">
                            ✓ Saved
                        </div>
                    )}
                    {!hasChanges && tempPhotos.length === 0 && photos.length === 0 && (
                        <div className="text-sm text-gray-400">
                            No photos saved yet
                        </div>
                    )}
                </div>
            </div>
        </>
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
                        <h2 className="text-2xl font-bold text-gray-800">Carousel Photos</h2>
                        <p className="text-gray-500">Upload and arrange up to 5 photos</p>
                    </div>
                </div>
                {content}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Carousel Photos</h1>
                <p className="text-gray-500 mt-1">Upload and arrange up to 5 photos</p>
            </div>
            {content}
        </div>
    );
}
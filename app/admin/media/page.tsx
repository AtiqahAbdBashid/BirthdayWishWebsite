'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Upload, Music, Loader2, Trash2, Play, Pause, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

// Default music (birthday song - you can replace with your own)
const DEFAULT_MUSIC_URL = '/music/happy-birthday.mp3';
const DEFAULT_MUSIC_NAME = 'Happy Birthday (Default)';

interface MediaSettingsPageProps {
    onBack?: () => void;
    embedded?: boolean;
}

export default function MediaSettingsPage({ onBack, embedded = false }: MediaSettingsPageProps) {
    const { currentTheme } = useTheme();
    const [music, setMusic] = useState<{ dataUrl: string; name: string } | null>(null);
    const [uploading, setUploading] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
    const [message, setMessage] = useState('');
    const [isMuted, setIsMuted] = useState(false);
    const [volume, setVolume] = useState(0.3);

    // Check if custom music is uploaded or using default
    const hasCustomMusic = music !== null;
    const currentMusic = music || { dataUrl: DEFAULT_MUSIC_URL, name: DEFAULT_MUSIC_NAME };

    // Load saved music from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('backgroundMusic');
        if (saved) {
            const musicData = JSON.parse(saved);
            setMusic(musicData);

            // Dispatch event to update homepage
            window.dispatchEvent(new CustomEvent('musicUpdated', {
                detail: { music: musicData }
            }));
        }
    }, []);

    // Setup audio when music changes or for default preview
    useEffect(() => {
        if (!currentMusic.dataUrl) return;

        // Clean up previous audio
        if (audio) {
            audio.pause();
            audio.src = '';
        }

        const newAudio = new Audio(currentMusic.dataUrl);
        newAudio.loop = true;
        newAudio.volume = volume;
        newAudio.muted = isMuted;
        setAudio(newAudio);

        return () => {
            newAudio.pause();
            newAudio.src = '';
        };
    }, [currentMusic.dataUrl]);

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        // Check file type
        if (!file.type.startsWith('audio/')) {
            setMessage('Please upload an audio file (MP3, WAV, etc.)');
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setMessage('File too large! Max size is 5MB');
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        setUploading(true);
        setMessage('');

        // Convert file to base64 for localStorage storage
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = reader.result as string;
            const musicData = {
                dataUrl,
                name: file.name,
            };

            setMusic(musicData);
            localStorage.setItem('backgroundMusic', JSON.stringify(musicData));

            // Dispatch event to update homepage
            window.dispatchEvent(new CustomEvent('musicUpdated', {
                detail: { music: musicData }
            }));

            setMessage('Music uploaded successfully!');
            setTimeout(() => setMessage(''), 3000);
            setUploading(false);

            // Stop default preview if playing
            if (playing) {
                setPlaying(false);
            }
        };
        reader.readAsDataURL(file);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'audio/*': ['.mp3', '.wav', '.ogg', '.m4a']
        },
        maxFiles: 1,
        disabled: uploading,
    });

    const handleDelete = () => {
        setMusic(null);
        localStorage.removeItem('backgroundMusic');

        // Dispatch event to update homepage
        window.dispatchEvent(new CustomEvent('musicUpdated', {
            detail: { music: null }
        }));

        setMessage('Custom music removed. Default music will play.');
        setTimeout(() => setMessage(''), 3000);

        if (audio) {
            audio.pause();
            setPlaying(false);
        }
    };

    const handlePlay = () => {
        if (!audio) return;

        if (playing) {
            audio.pause();
            setPlaying(false);
        } else {
            audio.play().catch(e => console.log('Playback failed:', e));
            setPlaying(true);
        }
    };

    const handleMute = () => {
        if (!audio) return;
        const newMuted = !isMuted;
        audio.muted = newMuted;
        setIsMuted(newMuted);
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (audio) {
            audio.volume = newVolume;
        }
    };

    const content = (
        <>
            {message && (
                <div className={`mb-6 p-4 rounded-xl ${message.includes('success') || message.includes('removed')
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                    }`}>
                    {message}
                </div>
            )}

            {/* Current Music Display */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h3 className="font-semibold text-lg mb-4">Current Music</h3>
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: `${currentTheme.primary}20` }}>
                            <Music size={24} style={{ color: currentTheme.primary }} />
                        </div>
                        <div>
                            <p className="font-medium text-gray-800">{currentMusic.name}</p>
                            <p className="text-xs text-gray-500">
                                {hasCustomMusic ? 'Custom uploaded music' : 'Default birthday music (no upload needed)'}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handlePlay}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                            style={{ color: currentTheme.primary }}
                            title={playing ? 'Pause' : 'Play'}
                        >
                            {playing ? <Pause size={20} /> : <Play size={20} />}
                        </button>
                        <button
                            onClick={handleMute}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                            style={{ color: currentTheme.secondary }}
                            title={isMuted ? 'Unmute' : 'Mute'}
                        >
                            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                        </button>
                        {hasCustomMusic && (
                            <button
                                onClick={handleDelete}
                                className="p-2 rounded-full hover:bg-red-50 transition-colors text-red-500"
                                title="Remove custom music (revert to default)"
                            >
                                <Trash2 size={20} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Volume Slider */}
                <div className="mt-4">
                    <label className="text-xs text-gray-500 mb-1 block">Volume</label>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-full max-w-xs"
                        style={{ accentColor: currentTheme.primary }}
                    />
                </div>

                {/* Info note for default music */}
                {!hasCustomMusic && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-xs text-blue-700">
                            💡 Tip: Upload your own music to personalize your birthday website!
                            Default "Happy Birthday" music will play until you upload something.
                        </p>
                    </div>
                )}
            </div>

            {/* Upload Area */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-lg mb-4">Upload Custom Music</h3>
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
                            <p className="text-gray-500">Uploading...</p>
                        </div>
                    ) : isDragActive ? (
                        <p className="text-gray-500">Drop the audio file here...</p>
                    ) : (
                        <>
                            <p className="text-gray-500">Drag & drop audio file here, or click to select</p>
                            <p className="text-xs text-gray-400 mt-2">MP3, WAV, OGG • Max 5MB</p>
                        </>
                    )}
                </div>
                <p className="text-xs text-center text-gray-400 mt-4">
                    Your custom music will replace the default birthday song. Click Delete to revert to default.
                </p>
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
                        <h2 className="text-2xl font-bold text-gray-800">Background Music</h2>
                        <p className="text-gray-500">Upload a song to play in the background</p>
                    </div>
                </div>
                {content}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Background Music</h1>
                <p className="text-gray-500 mt-1">Upload a song to play in the background</p>
                <p className="text-sm text-gray-400 mt-1">Default birthday music plays automatically if no custom music is uploaded</p>
            </div>
            {content}
        </div>
    );
}
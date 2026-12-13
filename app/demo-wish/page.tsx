'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, CheckCircle, Upload, X, Pencil, Trash2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import BirthdayCountdown from '@/components/BirthdayCountdown';
import LangToggle from '@/components/LangToggle';
import { useT } from '@/lib/i18n';
import { MAX_VIDEO_MB, deleteWish, getWish, saveWish, shrinkImage, useLocalWishes, type LocalWish, type WishType } from '@/lib/localWishes';

const NAME_KEY = 'demoWisherName';

function rememberedName() {
    try {
        return localStorage.getItem(NAME_KEY) ?? '';
    } catch {
        return '';
    }
}

export default function DemoWishPage() {
    const { currentTheme } = useTheme();
    const { config } = useDemoConfig();
    const { t, date } = useT();
    const { wishes: myWishes } = useLocalWishes();

    const [name, setName] = useState(rememberedName);
    const [message, setMessage] = useState('');
    const [wishType, setWishType] = useState<WishType>('text');
    const [file, setFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [done, setDone] = useState<'sent' | 'updated' | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const formTop = useRef<HTMLDivElement>(null);

    const firstName = config.birthday_person_name.split(' ')[0];

    const clearFile = () => {
        if (file && filePreview) URL.revokeObjectURL(filePreview);
        setFile(null);
        setFilePreview('');
    };

    const resetForm = () => {
        clearFile();
        setMessage('');
        setWishType('text');
        setEditingId(null);
        setError('');
    };

    const chooseType = (type: WishType) => {
        if (type === wishType) return;
        clearFile();
        setWishType(type);
        setError('');
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        e.target.value = '';
        if (!selected) return;
        if (wishType === 'video' && selected.size > MAX_VIDEO_MB * 1024 * 1024) {
            setError(t('wish.tooLarge', { mb: MAX_VIDEO_MB }));
            return;
        }
        clearFile();
        setError('');
        setFile(selected);
        setFilePreview(URL.createObjectURL(selected));
    };

    const startEdit = (wish: LocalWish) => {
        clearFile();
        setEditingId(wish.id);
        setName(wish.name);
        setMessage(wish.message ?? '');
        setWishType(wish.type);
        // Show the saved file; it's kept unless a new one is picked.
        setFilePreview(wish.file_url ?? '');
        setDone(null);
        setError('');
        formTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t('wish.deleteConfirm'))) return;
        await deleteWish(id);
        if (editingId === id) resetForm();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = name.trim();
        const trimmedMessage = message.trim();
        if (!trimmedName || (wishType === 'text' && !trimmedMessage)) return;

        setLoading(true);
        setError('');
        try {
            let blob: Blob | null = null;
            if (wishType !== 'text') {
                if (file) {
                    blob = wishType === 'image' ? await shrinkImage(file) : file;
                } else if (editingId) {
                    // Keep the saved file, unless the wish changed between photo and video.
                    const saved = await getWish(editingId);
                    blob = saved?.type === wishType ? saved.file : null;
                }
                if (!blob) {
                    setError(t('wish.fileRequired'));
                    return;
                }
            }

            await saveWish({
                id: editingId ?? undefined,
                name: trimmedName,
                type: wishType,
                message: trimmedMessage || null,
                file: blob,
            });
            try {
                localStorage.setItem(NAME_KEY, trimmedName);
            } catch {}
            setDone(editingId ? 'updated' : 'sent');
            resetForm();
        } catch {
            setError(t('wish.saveFailed'));
        } finally {
            setLoading(false);
        }
    };

    const typeButton = (type: WishType, label: string) => (
        <button
            type="button"
            onClick={() => chooseType(type)}
            aria-pressed={wishType === type}
            className={`flex-1 px-4 py-3 rounded-xl border-2 transition-all text-gray-800 ${
                wishType === type ? 'border-rose-deep bg-rose-deep/10' : 'border-gray-200 hover:border-pastel-blue'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div
            className="min-h-screen bg-cover bg-center bg-no-repeat"
            style={{
                backgroundImage: `url('${currentTheme.backgroundImage}')`,
                backgroundColor: currentTheme.background,
            }}
        >
            <div className="min-h-screen bg-white/40 backdrop-blur-[1px] p-4 pb-24">
                <div className="max-w-2xl mx-auto pt-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-rose-deep mb-6 transition-colors"
                    >
                        <ArrowLeft size={20} />
                        {t('wish.back')}
                    </Link>

                    <div ref={formTop} className="scroll-mt-4 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-center mb-2" style={{ color: currentTheme.text }}>
                            {t('wish.title')}
                        </h1>
                        <p className="text-center text-gray-600 mb-2">{t('wish.subtitle', { name: firstName })}</p>

                        <div className="flex justify-center mb-6">
                            <BirthdayCountdown />
                        </div>

                        <div className="flex justify-center mb-6">
                            <span className="bg-rose-deep/10 text-rose-deep text-xs px-3 py-1 rounded-full">{t('wish.badge')}</span>
                        </div>

                        {done ? (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: currentTheme.primary }}>
                                    <CheckCircle size={32} className="text-white" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                    {done === 'sent' ? t('wish.sentTitle') : t('wish.updatedTitle')}
                                </h2>
                                <p className="text-gray-600">
                                    {done === 'sent' ? t('wish.sentBody', { name: firstName }) : t('wish.updatedBody')}
                                </p>
                                <button
                                    onClick={() => setDone(null)}
                                    className="mt-6 px-6 py-3 rounded-xl text-white font-bold shadow-lg hover:scale-105 transition-transform"
                                    style={{ backgroundColor: currentTheme.button }}
                                >
                                    {t('wish.sendAnother')}
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {editingId && (
                                    <div className="flex items-center justify-between gap-3 rounded-xl bg-rose-deep/10 px-4 py-3 text-sm text-gray-700">
                                        <span className="flex items-center gap-2"><Pencil size={16} className="text-rose-deep" /> {t('wish.editingTitle')}</span>
                                        <button type="button" onClick={resetForm} className="underline">{t('wish.cancelEdit')}</button>
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="wish-name" className="block text-sm font-medium text-gray-700 mb-2">{t('wish.name')}</label>
                                    <input
                                        id="wish-name"
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors text-gray-900"
                                        style={{ borderColor: currentTheme.secondary }}
                                        placeholder={t('wish.namePh')}
                                        maxLength={60}
                                        required
                                    />
                                </div>

                                <div>
                                    <p className="block text-sm font-medium text-gray-700 mb-2">{t('wish.how')}</p>
                                    <div className="flex flex-wrap gap-3">
                                        {typeButton('text', t('wish.text'))}
                                        {typeButton('image', t('wish.image'))}
                                        {typeButton('video', t('wish.video'))}
                                    </div>
                                </div>

                                {wishType !== 'text' && (
                                    <div>
                                        <p className="block text-sm font-medium text-gray-700 mb-2">
                                            {wishType === 'video' ? t('wish.uploadVideo', { mb: MAX_VIDEO_MB }) : t('wish.uploadImage')}
                                        </p>
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => document.getElementById('demo-file-input')?.click()}
                                            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && document.getElementById('demo-file-input')?.click()}
                                            className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-rose-deep transition-colors"
                                            style={{ borderColor: currentTheme.secondary }}
                                        >
                                            {filePreview ? (
                                                <div className="relative">
                                                    {wishType === 'image' ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={filePreview} alt="" className="max-h-48 mx-auto rounded-lg" />
                                                    ) : (
                                                        <video src={filePreview} className="max-h-48 mx-auto rounded-lg" controls playsInline />
                                                    )}
                                                    {file && (
                                                        <button
                                                            type="button"
                                                            aria-label={t('wish.delete')}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                clearFile();
                                                            }}
                                                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                                                        >
                                                            <X size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <div>
                                                    <Upload className="mx-auto mb-2" size={32} style={{ color: currentTheme.secondary }} />
                                                    <p className="text-gray-600">{t('wish.clickUpload')}</p>
                                                    {wishType === 'image' && <p className="text-xs text-gray-400 mt-2">{t('wish.imageHint')}</p>}
                                                </div>
                                            )}
                                        </div>
                                        <input
                                            id="demo-file-input"
                                            type="file"
                                            accept={wishType === 'video' ? 'video/*' : 'image/*'}
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="wish-message" className="block text-sm font-medium text-gray-700 mb-2">
                                        {wishType === 'text' ? t('wish.message') : t('wish.messageOptional')}
                                    </label>
                                    <textarea
                                        id="wish-message"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        rows={4}
                                        maxLength={1000}
                                        className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors text-gray-900"
                                        style={{ borderColor: currentTheme.secondary }}
                                        placeholder={wishType === 'text' ? t('wish.messagePh') : t('wish.captionPh')}
                                        required={wishType === 'text'}
                                    />
                                </div>

                                {error && <p role="alert" className="text-red-500 text-sm text-center">{error}</p>}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 rounded-xl text-white font-bold text-lg transition-all transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
                                    style={{ backgroundColor: currentTheme.button }}
                                >
                                    {loading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            {t('wish.sending')}
                                        </>
                                    ) : (
                                        <>
                                            <Send size={20} />
                                            {editingId ? t('wish.save') : t('wish.send')}
                                        </>
                                    )}
                                </button>
                            </form>
                        )}

                        <p className="mt-6 pt-4 border-t border-gray-200 text-xs text-center text-gray-500">{t('wish.localNote')}</p>
                    </div>

                    {/* Wishes this browser sent: editable without an account. */}
                    {myWishes.length > 0 && (
                        <section className="mt-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8">
                            <h2 className="text-2xl font-bold mb-1" style={{ color: currentTheme.text }}>{t('wish.mineTitle')}</h2>
                            <p className="text-sm text-gray-600 mb-5">{t('wish.mineBody')}</p>
                            <ul className="space-y-4">
                                {myWishes.map((wish) => (
                                    <li
                                        key={wish.id}
                                        className={`flex gap-4 rounded-xl border-2 bg-white p-4 ${editingId === wish.id ? 'border-rose-deep' : 'border-gray-100'}`}
                                    >
                                        {wish.file_url && (
                                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                {wish.type === 'image' ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={wish.file_url} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <video src={wish.file_url} muted playsInline className="h-full w-full object-cover" />
                                                )}
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-gray-800">{wish.name}</p>
                                            {wish.message && <p className="text-sm text-gray-600 line-clamp-2 break-words">{wish.message}</p>}
                                            <p className="text-xs text-gray-400 mt-1">{date(wish.created_at)}</p>
                                            <div className="mt-2 flex gap-4 text-sm">
                                                <button onClick={() => startEdit(wish)} className="inline-flex items-center gap-1 text-rose-deep hover:underline">
                                                    <Pencil size={14} /> {t('wish.edit')}
                                                </button>
                                                <button onClick={() => handleDelete(wish.id)} className="inline-flex items-center gap-1 text-red-500 hover:underline">
                                                    <Trash2 size={14} /> {t('wish.delete')}
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            </div>

            <LangToggle className="fixed bottom-4 left-4 z-20" />
        </div>
    );
}

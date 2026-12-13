'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart } from 'lucide-react';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { useTheme } from '@/context/ThemeContext';

interface BirthdayLetterProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function BirthdayLetter({ isOpen, onClose }: BirthdayLetterProps) {
    const [isFullyOpen, setIsFullyOpen] = useState(false);
    const { config } = useDemoConfig();
    const { currentTheme } = useTheme();

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => setIsFullyOpen(true), 800);
            return () => clearTimeout(timer);
        } else {
            setIsFullyOpen(false);
        }
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

                    <motion.div
                        className="relative w-full max-w-3xl max-h-[90vh] bg-[#fdfaf6] rounded-lg shadow-2xl overflow-hidden border border-[#e8d9c5]"
                        initial={{ scale: 0.3, y: 100, rotateX: -90 }}
                        animate={{ scale: 1, y: 0, rotateX: 0 }}
                        exit={{ scale: 0.3, y: 100, rotateX: -90 }}
                        transition={{
                            type: "spring",
                            damping: 15,
                            stiffness: 100,
                            duration: 0.8
                        }}
                        style={{ transformOrigin: "top center" }}
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-10 text-gray-500 hover:text-gray-700 transition-colors bg-white/80 rounded-full p-1"
                        >
                            <X size={20} />
                        </button>

                        <div className="h-full max-h-[90vh] overflow-y-auto p-8 md:p-12">
                            {/* Decorative corners */}
                            <div className="absolute top-6 left-6 w-12 h-12 border-t-2 border-l-2 border-pastel-pink/30 rounded-tl-lg" />
                            <div className="absolute top-6 right-6 w-12 h-12 border-t-2 border-r-2 border-pastel-pink/30 rounded-tr-lg" />
                            <div className="absolute bottom-6 left-6 w-12 h-12 border-b-2 border-l-2 border-pastel-pink/30 rounded-bl-lg" />
                            <div className="absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-pastel-pink/30 rounded-br-lg" />

                            {/* Envelope Flap Animation */}
                            <motion.div
                                className="relative mb-8"
                                initial={{ y: -50, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.5, duration: 0.5 }}
                            >
                                <div className="w-20 h-20 mx-auto mb-4">
                                    <svg viewBox="0 0 100 100" className="w-full h-full">
                                        <polygon points="50,10 90,40 50,70 10,40" fill={currentTheme.primary} opacity="0.3" />
                                        <polygon points="50,10 90,40 50,70 10,40" stroke={currentTheme.secondary} strokeWidth="2" fill="none" />
                                        <circle cx="50" cy="40" r="8" fill={currentTheme.primary} className="animate-pulse" />
                                    </svg>
                                </div>
                            </motion.div>

                            {/* Letter Content */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8, duration: 0.5 }}
                                className="space-y-6"
                            >
                                <h1 className="font-['Great_Vibes'] text-5xl md:text-6xl text-center mb-8"
                                    style={{ color: currentTheme.text }}>
                                    Dear {config.birthday_person_name},
                                </h1>

                                <div className="space-y-4 text-gray-700 font-['Cormorant_Garamond'] text-lg md:text-xl leading-relaxed text-justify">
                                    {config.letter_content.split('\n\n').map((paragraph, idx) => (
                                        <p key={idx} className="first-letter:text-4xl first-letter:text-pastel-pink first-letter:mr-1 first-letter:float-left">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>

                                {/* Photo Section (from admin settings) */}
                                {config.letter_photo && (
                                    <div className="flex flex-col items-center my-8">
                                        <div className="max-w-sm overflow-hidden rounded-lg shadow-xl border-2 border-pastel-pink/30">
                                            <img
                                                src={config.letter_photo}
                                                alt="Memory"
                                                className="w-full h-auto"
                                            />
                                        </div>
                                        {config.letter_caption && (
                                            <p className="text-center text-gray-500 mt-3 font-['Cormorant_Garamond'] italic">
                                                {config.letter_caption}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Signature */}
                                <div className="pt-6 text-right">
                                    <p className="text-2xl font-['Great_Vibes']" style={{ color: currentTheme.text }}>
                                        With all my heart,
                                    </p>
                                    <p className="text-xl text-gray-600 font-['Cormorant_Garamond']">
                                        {config.author_name} 💕
                                    </p>
                                    <p className="text-sm text-gray-400 mt-2 font-['Cormorant_Garamond']">
                                        {new Date().toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>

                                {/* Tagline */}
                                {config.letter_tagline && (
                                    <div className="flex items-center justify-center gap-4 pt-8">
                                        <div className="w-12 h-px bg-pastel-pink/30" />
                                        <Heart className="w-4 h-4 text-pastel-pink/30" />
                                        <div className="w-12 h-px bg-pastel-pink/30" />
                                    </div>
                                )}

                                {config.letter_tagline && (
                                    <p className="text-center text-sm text-gray-400 italic font-['Cormorant_Garamond']">
                                        {config.letter_tagline}
                                    </p>
                                )}
                            </motion.div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
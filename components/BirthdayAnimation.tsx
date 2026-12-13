'use client';

import { motion } from 'framer-motion';

interface Props {
    name: string;
    /** Translated "Happy Birthday" heading. */
    title?: string;
    theme?: {
        primary: string;
        secondary: string;
        accent: string;
        text: string;
        button: string;
        background: string;
        backgroundImage?: string;
        titleColor?: string;
        nameColor?: string;
    };
}

export default function BirthdayAnimation({ name, theme, title = 'Happy Birthday' }: Props) {
    const happyColor = theme?.titleColor || theme?.secondary || '#A7C7E7';
    const nameColor = theme?.nameColor || theme?.primary || '#FFD1DC';

    return (
        <div className="relative">
            {/* Entrance animation */}
            <motion.div
                className="text-6xl md:text-7xl font-bold mb-4 relative"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
            >
                <div className="block" style={{ color: happyColor }}>
                    {title}
                </div>

                {/* Name with gentle floating + hover enlarge */}
                <motion.div
                    className="block text-7xl md:text-8xl mt-2 relative cursor-pointer"
                    style={{ color: nameColor }}
                    animate={{
                        y: [0, -6, 0, 6, 0],
                        opacity: [0.95, 1, 0.95, 1, 0.95]
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    whileHover={{
                        scale: 1.1,
                        transition: { duration: 0.2 }
                    }}
                    whileTap={{
                        scale: 0.98,
                        transition: { duration: 0.1 }
                    }}
                >
                    {name}!
                </motion.div>
            </motion.div>

            {/* Flowers with floating + hover enlarge */}
            <div className="flex justify-center gap-4 mt-4">
                {['🌸', '🌸', '🌸', '🌸', '🌸', '🌸', '🌸'].map((flower, i) => (
                    <motion.span
                        key={i}
                        className="text-2xl cursor-pointer"
                        animate={{
                            y: [-8, 12, -8],
                            rotate: [-5, 5, -5]
                        }}
                        transition={{
                            duration: 1.5 + (i * 0.15),
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: i * 0.1
                        }}
                        whileHover={{
                            scale: 1.4,
                            rotate: 0,
                            transition: { duration: 0.15 }
                        }}
                        whileTap={{
                            scale: 0.85,
                            transition: { duration: 0.1 }
                        }}
                    >
                        {flower}
                    </motion.span>
                ))}
            </div>
        </div>
    );
}
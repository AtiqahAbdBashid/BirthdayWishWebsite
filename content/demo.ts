// ✏️ Hardcoded demo content for the Birthday Quest games. Edit freely.
// Names come from the admin settings ({name} = birthday person, {author} = the person who made the site).

import type { Lang } from '@/lib/i18n';

/**
 * Memory Match: each photo becomes a pair of cards (6 photos = 12 cards).
 * The caption pops up each time that pair is matched; leave it "" to skip the pop-up.
 */
export type MemoryPhoto = { src: string; caption: Record<Lang, string> };

export const MEMORY_PHOTOS: MemoryPhoto[] = [
    {
        src: '/images/memories/photo-1.jpg',
        caption: { en: 'Remember this day? One of my favourites.', ms: 'Ingat hari ini? Antara yang paling saya suka.', tr: 'Bu günü hatırlıyor musun? En sevdiklerimden biri.' },
    },
    {
        src: '/images/memories/photo-2.jpg',
        caption: { en: 'We laughed so much that day.', ms: 'Kita ketawa sangat banyak hari itu.', tr: 'O gün çok gülmüştük.' },
    },
    {
        src: '/images/memories/photo-3.jpg',
        caption: { en: 'Little moments like this mean the most.', ms: 'Detik kecil macam ini paling bermakna.', tr: 'En çok böyle küçük anlar değerli.' },
    },
    {
        src: '/images/memories/photo-4.jpg',
        caption: { en: 'Here’s to many more adventures together!', ms: 'Semoga lebih banyak pengembaraan bersama!', tr: 'Nice yeni maceralara!' },
    },
    {
        src: '/images/memories/photo-5.jpg',
        caption: { en: 'That smile is everything.', ms: 'Senyuman itu segala-galanya.', tr: 'O gülümseme her şeye değer.' },
    },
    {
        src: '/images/photo.jpg',
        caption: { en: 'And the birthday star! 🌟', ms: 'Dan inilah bintang hari jadi! 🌟', tr: 'Ve işte doğum günü yıldızı! 🌟' },
    },
];

export type QuizQuestion = {
    question: string;
    options: string[];
    /** Index (or indexes) of the correct option(s). */
    answer: number | number[];
    /** Shown after the right answer is picked. */
    reaction: string;
};

/** Quiz questions in every language. */
export function quizFor(lang: Lang, name: string, author: string): QuizQuestion[] {
    const q: Record<Lang, QuizQuestion[]> = {
        en: [
            {
                question: `Who made this website for ${name}?`,
                options: [author, 'A robot', 'Nobody knows', 'The birthday fairy'],
                answer: 0,
                reaction: `Yes! ${author} made it with lots of love.`,
            },
            {
                question: "What's the best thing about today?",
                options: ["It's a weekend", 'There’s cake', `It's ${name}'s birthday`, 'Nothing special'],
                answer: 2,
                reaction: 'Obviously. Today is all about you!',
            },
            {
                question: 'What do you deserve this year?',
                options: ['All the happiness', 'All the cake', 'All the hugs', 'All of the above'],
                answer: 3,
                reaction: 'Every single one, and more.',
            },
            {
                question: `How much is ${name} loved?`,
                options: ['A little', 'Quite a bit', 'More than all the petals on this page'],
                answer: 2,
                reaction: 'And then some. Ready for your surprise?',
            },
        ],
        ms: [
            {
                question: `Siapa yang membuat laman web ini untuk ${name}?`,
                options: [author, 'Sebuah robot', 'Tiada siapa tahu', 'Pari-pari hari jadi'],
                answer: 0,
                reaction: `Betul! ${author} membuatnya dengan penuh kasih sayang.`,
            },
            {
                question: 'Apakah perkara terbaik tentang hari ini?',
                options: ['Hari ini hujung minggu', 'Ada kek', `Hari jadi ${name}`, 'Tiada yang istimewa'],
                answer: 2,
                reaction: 'Sudah tentu. Hari ini tentang anda!',
            },
            {
                question: 'Apa yang anda layak dapat tahun ini?',
                options: ['Semua kebahagiaan', 'Semua kek', 'Semua pelukan', 'Semua di atas'],
                answer: 3,
                reaction: 'Setiap satunya, malah lebih lagi.',
            },
            {
                question: `Berapa banyak ${name} disayangi?`,
                options: ['Sedikit', 'Agak banyak', 'Lebih daripada semua kelopak bunga di halaman ini'],
                answer: 2,
                reaction: 'Malah lebih lagi. Sedia untuk kejutan anda?',
            },
        ],
        tr: [
            {
                question: `Bu web sitesini ${name} için kim yaptı?`,
                options: [author, 'Bir robot', 'Kimse bilmiyor', 'Doğum günü perisi'],
                answer: 0,
                reaction: `Evet! ${author} onu büyük bir sevgiyle hazırladı.`,
            },
            {
                question: 'Bugünün en güzel yanı ne?',
                options: ['Hafta sonu olması', 'Pasta olması', 'Senin doğum günün olması', 'Özel bir şey yok'],
                answer: 2,
                reaction: 'Elbette. Bugün tamamen senin günün!',
            },
            {
                question: 'Bu yıl neyi hak ediyorsun?',
                options: ['Tüm mutluluğu', 'Tüm pastayı', 'Tüm sarılmaları', 'Hepsini'],
                answer: 3,
                reaction: 'Her birini, hatta daha fazlasını.',
            },
            {
                question: `${name} ne kadar seviliyor?`,
                options: ['Biraz', 'Epey', 'Bu sayfadaki tüm yapraklardan daha çok'],
                answer: 2,
                reaction: 'Hatta daha da fazla. Sürprizine hazır mısın?',
            },
        ],
    };
    return q[lang];
}

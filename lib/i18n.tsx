'use client';

import { Fragment, useCallback, useSyncExternalStore } from 'react';

/*
 * Site language for everything the birthday person and their friends see.
 * The admin dashboard stays in English (it's for the person setting the site up).
 *
 * To add a language: add a dictionary below, then add it to LANGS.
 * Text the admin writes (letter, special message, names) is shown exactly as written.
 */

const en = {
    'lang.label': 'Language',

    // Landing page
    'home.happyBirthday': 'Happy Birthday',
    'home.openSurprise': 'Open Your Surprise',
    'home.sendWish': 'Send a birthday wish to {name}',
    'home.carouselAlt': 'Memory {n}',

    // Password popup
    'pw.title': 'Secret Surprise',
    'pw.body': 'Enter the password to view your birthday surprise',
    'pw.placeholder': 'Enter password...',
    'pw.button': 'Open Surprise',
    'pw.checking': 'Checking...',
    'pw.wrong': 'Wrong password! Try again 🎂',
    'pw.demoHint': 'Demo password:',
    'common.close': 'Close',

    // Countdown
    'countdown.today': '🎉 TODAY IS THE DAY! HAPPY BIRTHDAY! 🎉',
    'countdown.past': "🎂 Birthday has passed. Next year's countdown will appear here! 🎂",
    'countdown.until': 'until the birthday 🎂',

    // Birthday Quest
    'play.title': 'Birthday Quest',
    'play.subtitle': 'Clear every level to unlock your surprise',
    'play.level': 'Level {n}',
    'play.lockedHint': 'Finish the previous level to unlock',
    'play.completed': 'Completed',
    'play.openSurprise': 'Open your final surprise',
    'play.surpriseLocked': 'Final surprise: locked',
    'play.reset': 'Reset progress',
    'play.resetConfirm': 'Start the quest over?',
    'play.skip': 'Skip the games',
    'play.backToLevels': 'Back to levels',
    'play.levelComplete': 'Level complete!',
    'play.claim': 'Claim your surprise',
    'play.nextLevel': 'Next level',
    'game.memory.title': 'Memory Match',
    'game.memory.blurb': 'Find every pair of our photos.',
    'game.balloons.title': 'Balloon Pop',
    'game.balloons.blurb': 'Pop {goal} balloons in {seconds} seconds.',
    'game.quiz.title': 'The {name} Quiz',
    'game.quiz.blurb': 'How well do you know yourself?',

    // Memory Match
    'memory.pairs': 'Pairs',
    'memory.moves': 'Moves',
    'memory.photoCard': 'Photo card',
    'memory.hiddenCard': 'Hidden card',
    'memory.matched': 'Matched memory',
    'memory.continue': 'Keep going',
    'memory.finish': 'Finish',

    // Balloon Pop
    'balloon.seconds': '{n}s',
    'balloon.pop': 'Pop balloon',
    'balloon.intro': 'Pop **{goal} balloons** before **{seconds} seconds** run out!',
    'balloon.start': 'Start',
    'balloon.lost': "Time's up! You popped {score}. Try again?",
    'balloon.retry': 'Try again',
    'balloon.won': 'You did it! 🎈',

    // Quiz
    'quiz.progress': 'Question {n} of {total}',
    'quiz.wrong': 'Not quite! Try another answer.',
    'quiz.next': 'Next question',
    'quiz.finish': 'Finish',

    // Wishes dashboard
    'dash.title': '💌 Birthday Wishes for {name} 💌',
    'dash.special': '💝 A Special Message for You',
    'dash.total': 'Total Wishes',
    'dash.text': 'Text Messages',
    'dash.media': 'Photos & Videos',
    'dash.viewCards': 'View Wishes as Cards',
    'dash.readLetter': '💌 Read Your Letter',
    'dash.tabAll': 'All Wishes',
    'dash.tabText': 'Text',
    'dash.tabMedia': 'Photos & Videos',
    'dash.empty': 'No wishes yet 🎀',
    'dash.emptyHint': 'Share the link with friends to receive wishes!',
    'dash.enlarge': 'Click to enlarge 🔍',
    'dash.wishFrom': 'Wish from {name}',
    'dash.fromDevice': 'Sent from this device',
    'dash.demoNote': 'Demo: wishes sent on this device are saved in this browser only.',
    'dash.replay': 'Play the games again',

    // Send a wish
    'wish.back': 'Back to Home',
    'wish.title': 'Send Your Wish 🎂',
    'wish.subtitle': 'Send {name} a birthday message, photo, or short video!',
    'wish.badge': '✨ Demo Experience ✨',
    'wish.name': 'Your Name *',
    'wish.namePh': 'Enter your name',
    'wish.how': 'Choose how to wish',
    'wish.text': '💬 Text',
    'wish.image': '🖼️ Image',
    'wish.video': '🎥 Video',
    'wish.uploadImage': 'Upload Image',
    'wish.uploadVideo': 'Upload Video (max {mb}MB)',
    'wish.clickUpload': 'Click to upload',
    'wish.imageHint': 'Large photos are resized automatically',
    'wish.message': 'Your Message *',
    'wish.messageOptional': 'Your Message (Optional)',
    'wish.messagePh': 'Write your birthday message...',
    'wish.captionPh': 'Add a caption (optional)',
    'wish.send': 'Send Wish',
    'wish.sending': 'Sending...',
    'wish.save': 'Save Changes',
    'wish.cancelEdit': 'Cancel',
    'wish.editingTitle': 'Editing your wish',
    'wish.sentTitle': 'Wish Sent! 🎉',
    'wish.sentBody': 'Your birthday wish has been sent to {name}!',
    'wish.updatedTitle': 'Wish Updated! ✨',
    'wish.updatedBody': 'Your changes are saved.',
    'wish.sendAnother': 'Send another wish',
    'wish.fileRequired': 'Please choose a file first.',
    'wish.tooLarge': 'That file is too big. The limit is {mb}MB.',
    'wish.saveFailed': "Couldn't save your wish. Your browser may be out of storage.",
    'wish.mineTitle': 'Wishes you sent',
    'wish.mineBody': 'No account needed: this browser remembers your wishes, so you can edit or delete them here.',
    'wish.edit': 'Edit',
    'wish.delete': 'Delete',
    'wish.deleteConfirm': 'Delete this wish?',
    'wish.localNote': "Demo: wishes are saved in this browser only. They show up in the birthday person's dashboard on this device.",
};

export type TKey = keyof typeof en;

const ms: Record<TKey, string> = {
    'lang.label': 'Bahasa',

    'home.happyBirthday': 'Selamat Hari Jadi',
    'home.openSurprise': 'Buka Kejutan Anda',
    'home.sendWish': 'Hantar ucapan hari jadi kepada {name}',
    'home.carouselAlt': 'Kenangan {n}',

    'pw.title': 'Kejutan Rahsia',
    'pw.body': 'Masukkan kata laluan untuk melihat kejutan hari jadi anda',
    'pw.placeholder': 'Masukkan kata laluan...',
    'pw.button': 'Buka Kejutan',
    'pw.checking': 'Menyemak...',
    'pw.wrong': 'Kata laluan salah! Cuba lagi 🎂',
    'pw.demoHint': 'Kata laluan demo:',
    'common.close': 'Tutup',

    'countdown.today': '🎉 HARINYA SUDAH TIBA! SELAMAT HARI JADI! 🎉',
    'countdown.past': '🎂 Hari jadi sudah berlalu. Kiraan detik tahun depan akan muncul di sini! 🎂',
    'countdown.until': 'lagi sebelum hari jadi 🎂',

    'play.title': 'Misi Hari Jadi',
    'play.subtitle': 'Selesaikan setiap tahap untuk membuka kejutan anda',
    'play.level': 'Tahap {n}',
    'play.lockedHint': 'Selesaikan tahap sebelumnya untuk membuka',
    'play.completed': 'Selesai',
    'play.openSurprise': 'Buka kejutan terakhir anda',
    'play.surpriseLocked': 'Kejutan terakhir: berkunci',
    'play.reset': 'Mula semula',
    'play.resetConfirm': 'Mulakan misi dari awal?',
    'play.skip': 'Langkau permainan',
    'play.backToLevels': 'Kembali ke senarai tahap',
    'play.levelComplete': 'Tahap selesai!',
    'play.claim': 'Tuntut kejutan anda',
    'play.nextLevel': 'Tahap seterusnya',
    'game.memory.title': 'Padankan Kenangan',
    'game.memory.blurb': 'Cari setiap pasangan gambar kita.',
    'game.balloons.title': 'Pecahkan Belon',
    'game.balloons.blurb': 'Pecahkan {goal} belon dalam {seconds} saat.',
    'game.quiz.title': 'Kuiz {name}',
    'game.quiz.blurb': 'Sejauh mana anda mengenali diri sendiri?',

    'memory.pairs': 'Pasangan',
    'memory.moves': 'Langkah',
    'memory.photoCard': 'Kad gambar',
    'memory.hiddenCard': 'Kad tersembunyi',
    'memory.matched': 'Kenangan dipadankan',
    'memory.continue': 'Teruskan',
    'memory.finish': 'Selesai',

    'balloon.seconds': '{n} saat',
    'balloon.pop': 'Pecahkan belon',
    'balloon.intro': 'Pecahkan **{goal} belon** sebelum **{seconds} saat** tamat!',
    'balloon.start': 'Mula',
    'balloon.lost': 'Masa tamat! Anda memecahkan {score}. Cuba lagi?',
    'balloon.retry': 'Cuba lagi',
    'balloon.won': 'Anda berjaya! 🎈',

    'quiz.progress': 'Soalan {n} daripada {total}',
    'quiz.wrong': 'Hampir! Cuba jawapan lain.',
    'quiz.next': 'Soalan seterusnya',
    'quiz.finish': 'Selesai',

    'dash.title': '💌 Ucapan Hari Jadi untuk {name} 💌',
    'dash.special': '💝 Pesanan Istimewa untuk Anda',
    'dash.total': 'Jumlah Ucapan',
    'dash.text': 'Mesej Teks',
    'dash.media': 'Gambar & Video',
    'dash.viewCards': 'Lihat Ucapan sebagai Kad',
    'dash.readLetter': '💌 Baca Surat Anda',
    'dash.tabAll': 'Semua Ucapan',
    'dash.tabText': 'Teks',
    'dash.tabMedia': 'Gambar & Video',
    'dash.empty': 'Belum ada ucapan 🎀',
    'dash.emptyHint': 'Kongsi pautan dengan rakan untuk menerima ucapan!',
    'dash.enlarge': 'Klik untuk besarkan 🔍',
    'dash.wishFrom': 'Ucapan daripada {name}',
    'dash.fromDevice': 'Dihantar dari peranti ini',
    'dash.demoNote': 'Demo: ucapan yang dihantar dari peranti ini disimpan dalam pelayar ini sahaja.',
    'dash.replay': 'Main semula permainan',

    'wish.back': 'Kembali ke Laman Utama',
    'wish.title': 'Hantar Ucapan Anda 🎂',
    'wish.subtitle': 'Hantar mesej, gambar atau video pendek hari jadi kepada {name}!',
    'wish.badge': '✨ Pengalaman Demo ✨',
    'wish.name': 'Nama Anda *',
    'wish.namePh': 'Masukkan nama anda',
    'wish.how': 'Pilih cara mengucapkan',
    'wish.text': '💬 Teks',
    'wish.image': '🖼️ Gambar',
    'wish.video': '🎥 Video',
    'wish.uploadImage': 'Muat Naik Gambar',
    'wish.uploadVideo': 'Muat Naik Video (maks {mb}MB)',
    'wish.clickUpload': 'Klik untuk muat naik',
    'wish.imageHint': 'Gambar besar akan dikecilkan secara automatik',
    'wish.message': 'Mesej Anda *',
    'wish.messageOptional': 'Mesej Anda (Pilihan)',
    'wish.messagePh': 'Tulis ucapan hari jadi anda...',
    'wish.captionPh': 'Tambah kapsyen (pilihan)',
    'wish.send': 'Hantar Ucapan',
    'wish.sending': 'Menghantar...',
    'wish.save': 'Simpan Perubahan',
    'wish.cancelEdit': 'Batal',
    'wish.editingTitle': 'Mengedit ucapan anda',
    'wish.sentTitle': 'Ucapan Dihantar! 🎉',
    'wish.sentBody': 'Ucapan hari jadi anda telah dihantar kepada {name}!',
    'wish.updatedTitle': 'Ucapan Dikemas Kini! ✨',
    'wish.updatedBody': 'Perubahan anda telah disimpan.',
    'wish.sendAnother': 'Hantar ucapan lain',
    'wish.fileRequired': 'Sila pilih fail terlebih dahulu.',
    'wish.tooLarge': 'Fail itu terlalu besar. Hadnya ialah {mb}MB.',
    'wish.saveFailed': 'Ucapan tidak dapat disimpan. Storan pelayar anda mungkin penuh.',
    'wish.mineTitle': 'Ucapan yang anda hantar',
    'wish.mineBody': 'Tiada akaun diperlukan: pelayar ini mengingati ucapan anda, jadi anda boleh mengedit atau memadamnya di sini.',
    'wish.edit': 'Edit',
    'wish.delete': 'Padam',
    'wish.deleteConfirm': 'Padam ucapan ini?',
    'wish.localNote': 'Demo: ucapan disimpan dalam pelayar ini sahaja. Ia akan muncul dalam papan pemuka orang yang berulang tahun pada peranti ini.',
};

const tr: Record<TKey, string> = {
    'lang.label': 'Dil',

    'home.happyBirthday': 'İyi ki Doğdun',
    'home.openSurprise': 'Sürprizini Aç',
    'home.sendWish': '{name} için bir doğum günü dileği gönder',
    'home.carouselAlt': 'Anı {n}',

    'pw.title': 'Gizli Sürpriz',
    'pw.body': 'Doğum günü sürprizini görmek için şifreyi gir',
    'pw.placeholder': 'Şifreyi gir...',
    'pw.button': 'Sürprizi Aç',
    'pw.checking': 'Kontrol ediliyor...',
    'pw.wrong': 'Yanlış şifre! Tekrar dene 🎂',
    'pw.demoHint': 'Demo şifresi:',
    'common.close': 'Kapat',

    'countdown.today': '🎉 BUGÜN O GÜN! İYİ Kİ DOĞDUN! 🎉',
    'countdown.past': '🎂 Doğum günü geçti. Gelecek yılın geri sayımı burada görünecek! 🎂',
    'countdown.until': 'doğum gününe kalan süre 🎂',

    'play.title': 'Doğum Günü Macerası',
    'play.subtitle': 'Sürprizini açmak için tüm seviyeleri geç',
    'play.level': 'Seviye {n}',
    'play.lockedHint': 'Açmak için önceki seviyeyi bitir',
    'play.completed': 'Tamamlandı',
    'play.openSurprise': 'Son sürprizini aç',
    'play.surpriseLocked': 'Son sürpriz: kilitli',
    'play.reset': 'İlerlemeyi sıfırla',
    'play.resetConfirm': 'Maceraya baştan başlansın mı?',
    'play.skip': 'Oyunları atla',
    'play.backToLevels': 'Seviyelere dön',
    'play.levelComplete': 'Seviye tamamlandı!',
    'play.claim': 'Sürprizini al',
    'play.nextLevel': 'Sonraki seviye',
    'game.memory.title': 'Hafıza Oyunu',
    'game.memory.blurb': 'Fotoğraflarımızın tüm eşlerini bul.',
    'game.balloons.title': 'Balon Patlatma',
    'game.balloons.blurb': '{seconds} saniyede {goal} balon patlat.',
    'game.quiz.title': '{name} Testi',
    'game.quiz.blurb': 'Kendini ne kadar iyi tanıyorsun?',

    'memory.pairs': 'Eşler',
    'memory.moves': 'Hamle',
    'memory.photoCard': 'Fotoğraf kartı',
    'memory.hiddenCard': 'Kapalı kart',
    'memory.matched': 'Eşleşen anı',
    'memory.continue': 'Devam et',
    'memory.finish': 'Bitir',

    'balloon.seconds': '{n} sn',
    'balloon.pop': 'Balonu patlat',
    'balloon.intro': '**{seconds} saniye** dolmadan **{goal} balon** patlat!',
    'balloon.start': 'Başla',
    'balloon.lost': 'Süre doldu! {score} balon patlattın. Tekrar dener misin?',
    'balloon.retry': 'Tekrar dene',
    'balloon.won': 'Başardın! 🎈',

    'quiz.progress': 'Soru {n} / {total}',
    'quiz.wrong': 'Tam değil! Başka bir cevap dene.',
    'quiz.next': 'Sonraki soru',
    'quiz.finish': 'Bitir',

    'dash.title': '💌 {name} için Doğum Günü Dilekleri 💌',
    'dash.special': '💝 Sana Özel Bir Mesaj',
    'dash.total': 'Toplam Dilek',
    'dash.text': 'Yazılı Mesaj',
    'dash.media': 'Fotoğraf ve Video',
    'dash.viewCards': 'Dilekleri Kart Olarak Gör',
    'dash.readLetter': '💌 Mektubunu Oku',
    'dash.tabAll': 'Tüm Dilekler',
    'dash.tabText': 'Yazı',
    'dash.tabMedia': 'Fotoğraf ve Video',
    'dash.empty': 'Henüz dilek yok 🎀',
    'dash.emptyHint': 'Dilek almak için bağlantıyı arkadaşlarınla paylaş!',
    'dash.enlarge': 'Büyütmek için tıkla 🔍',
    'dash.wishFrom': '{name} gönderdi',
    'dash.fromDevice': 'Bu cihazdan gönderildi',
    'dash.demoNote': 'Demo: bu cihazdan gönderilen dilekler yalnızca bu tarayıcıda saklanır.',
    'dash.replay': 'Oyunları tekrar oyna',

    'wish.back': 'Ana Sayfaya Dön',
    'wish.title': 'Dileğini Gönder 🎂',
    'wish.subtitle': '{name} için bir doğum günü mesajı, fotoğraf veya kısa video gönder!',
    'wish.badge': '✨ Demo Deneyimi ✨',
    'wish.name': 'Adın *',
    'wish.namePh': 'Adını yaz',
    'wish.how': 'Nasıl dilek göndermek istersin?',
    'wish.text': '💬 Yazı',
    'wish.image': '🖼️ Fotoğraf',
    'wish.video': '🎥 Video',
    'wish.uploadImage': 'Fotoğraf Yükle',
    'wish.uploadVideo': 'Video Yükle (en fazla {mb} MB)',
    'wish.clickUpload': 'Yüklemek için tıkla',
    'wish.imageHint': 'Büyük fotoğraflar otomatik olarak küçültülür',
    'wish.message': 'Mesajın *',
    'wish.messageOptional': 'Mesajın (İsteğe bağlı)',
    'wish.messagePh': 'Doğum günü mesajını yaz...',
    'wish.captionPh': 'Bir açıklama ekle (isteğe bağlı)',
    'wish.send': 'Dileği Gönder',
    'wish.sending': 'Gönderiliyor...',
    'wish.save': 'Değişiklikleri Kaydet',
    'wish.cancelEdit': 'Vazgeç',
    'wish.editingTitle': 'Dileğini düzenliyorsun',
    'wish.sentTitle': 'Dilek Gönderildi! 🎉',
    'wish.sentBody': 'Doğum günü dileğin {name} için gönderildi!',
    'wish.updatedTitle': 'Dilek Güncellendi! ✨',
    'wish.updatedBody': 'Değişikliklerin kaydedildi.',
    'wish.sendAnother': 'Başka bir dilek gönder',
    'wish.fileRequired': 'Lütfen önce bir dosya seç.',
    'wish.tooLarge': 'Bu dosya çok büyük. Sınır {mb} MB.',
    'wish.saveFailed': 'Dileğin kaydedilemedi. Tarayıcının depolama alanı dolmuş olabilir.',
    'wish.mineTitle': 'Gönderdiğin dilekler',
    'wish.mineBody': 'Hesap gerekmez: bu tarayıcı dileklerini hatırlar, böylece onları burada düzenleyebilir veya silebilirsin.',
    'wish.edit': 'Düzenle',
    'wish.delete': 'Sil',
    'wish.deleteConfirm': 'Bu dilek silinsin mi?',
    'wish.localNote': 'Demo: dilekler yalnızca bu tarayıcıda saklanır. Bu cihazda doğum günü sahibinin panelinde görünürler.',
};

export const LANGS = [
    { lang: 'en', label: 'EN', full: 'English', locale: 'en-US' },
    { lang: 'ms', label: 'BM', full: 'Bahasa Melayu', locale: 'ms-MY' },
    { lang: 'tr', label: 'TR', full: 'Türkçe', locale: 'tr-TR' },
] as const;

export type Lang = (typeof LANGS)[number]['lang'];
export const DEFAULT_LANG: Lang = 'en';
const DICTS: Record<Lang, Record<TKey, string>> = { en, ms, tr };

export type Params = Record<string, string | number>;

// --- Language store (localStorage, shared by every component) ---

const STORAGE_KEY = 'demoLang';
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
    listeners.add(onChange);
    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && onChange();
    window.addEventListener('storage', onStorage);
    return () => {
        listeners.delete(onChange);
        window.removeEventListener('storage', onStorage);
    };
}

const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.lang === v);

function readLang(): Lang {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return isLang(saved) ? saved : DEFAULT_LANG;
    } catch {
        return DEFAULT_LANG;
    }
}

export function setLang(lang: Lang) {
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    listeners.forEach((fn) => fn());
}

export function translate(lang: Lang, key: TKey, params?: Params): string {
    const text = DICTS[lang][key] ?? en[key] ?? key;
    return params ? text.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m)) : text;
}

export const localeOf = (lang: Lang) => LANGS.find((l) => l.lang === lang)!.locale;

export function useT() {
    const lang = useSyncExternalStore(subscribe, readLang, () => DEFAULT_LANG);
    const t = useCallback((key: TKey, params?: Params) => translate(lang, key, params), [lang]);
    const date = useCallback(
        (iso: string) => new Date(iso).toLocaleDateString(localeOf(lang), { month: 'long', day: 'numeric', year: 'numeric' }),
        [lang],
    );
    return { lang, setLang, t, date };
}

/** Renders a translated string, turning **text** into bold. */
export function Rich({ text }: { text: string }) {
    return (
        <>
            {text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}
        </>
    );
}

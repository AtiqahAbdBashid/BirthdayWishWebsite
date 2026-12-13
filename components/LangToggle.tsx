'use client';

import { useEffect } from 'react';
import { LANGS, localeOf, useT } from '@/lib/i18n';

/** EN / BM / TR switch. Also keeps <html lang> in step with the chosen language. */
export default function LangToggle({ className = 'fixed top-4 left-4 z-20' }: { className?: string }) {
    const { lang, setLang, t } = useT();

    useEffect(() => {
        document.documentElement.lang = localeOf(lang).slice(0, 2);
    }, [lang]);

    return (
        <div
            role="group"
            aria-label={t('lang.label')}
            className={`${className} flex items-center gap-0.5 rounded-full bg-white/80 p-1 shadow-lg backdrop-blur-sm`}
        >
            {LANGS.map((o) => {
                const active = o.lang === lang;
                return (
                    <button
                        key={o.lang}
                        type="button"
                        lang={o.lang}
                        title={o.full}
                        aria-label={o.full}
                        aria-pressed={active}
                        onClick={() => setLang(o.lang)}
                        className={`rounded-full px-3 py-2 text-sm font-bold tracking-wide transition ${
                            active ? 'bg-rose-deep text-white shadow-md' : 'text-gray-600 hover:bg-white/50'
                        }`}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
}

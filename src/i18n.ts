import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import tr from './locales/tr.json';

function initialLanguage(): 'en' | 'tr' {
    if (typeof window === 'undefined') return 'en';
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    const path = window.location.pathname.slice(base.length).replace(/\/+$/, '') || '/';
    if (path === '/') return 'en';
    if (path === '/tr') return 'tr';
    try {
        const saved = localStorage.getItem('memoryze-language');
        if (saved === 'en' || saved === 'tr') return saved;
    } catch { /* Storage is an optional preference. */ }
    return navigator.language.startsWith('tr') ? 'tr' : 'en';
}

i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, tr: { translation: tr } },
    lng: initialLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    initImmediate: false,
});

// Keep the document language in sync with the active interface language so
// screen readers and search engines see the language that is actually shown.
function reflectLanguage(lng: string) {
    if (typeof document !== 'undefined') {
        const language = lng.startsWith('tr') ? 'tr' : 'en';
        document.documentElement.lang = language;
        try { localStorage.setItem('memoryze-language', language); } catch { /* Optional. */ }
    }
}
i18n.on('languageChanged', reflectLanguage);
reflectLanguage(i18n.language);

export default i18n;

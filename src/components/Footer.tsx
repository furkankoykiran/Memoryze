import { useTranslation } from 'react-i18next';

export const Footer = () => {
    const { t } = useTranslation();
    return (
        <footer className="border-t border-white/10 py-8 text-center text-white/40 text-sm mt-auto bg-slate-900/50 backdrop-blur-sm">
            <nav aria-label="Language / Dil" className="flex justify-center gap-4 mb-4 text-indigo-300">
                <a href={import.meta.env.BASE_URL} hrefLang="en" lang="en">English</a>
                <a href={import.meta.env.BASE_URL + 'tr/'} hrefLang="tr" lang="tr">Türkçe</a>
            </nav>
            <p>
                {t('landing.footer.rights')} • Designed & Built by{' '}
                <a
                    href="https://github.com/furkankoykiran/Memoryze"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                    Furkan Köykıran
                </a>
            </p>
        </footer>
    );
};

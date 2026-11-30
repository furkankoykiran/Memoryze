import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes, RouteIndexing } from './App';
import { AuthProvider } from './context/AuthContext';
import i18n from './i18n';

export async function render(path: string, language: 'en' | 'tr') {
    await i18n.changeLanguage(language);
    return renderToString(
        <StrictMode>
            <AuthProvider>
                <StaticRouter basename={import.meta.env.BASE_URL} location={path}>
                    <RouteIndexing />
                    <AppRoutes />
                </StaticRouter>
            </AuthProvider>
        </StrictMode>
    );
}

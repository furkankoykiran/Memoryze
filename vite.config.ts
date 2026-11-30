import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => {
  // Vite 7 does not always populate `isSsrBuild` for an explicit `--ssr`
  // entry. Keep vendor chunking out of the SSR bundle either way: React is
  // external there, so Rollup rejects a manual chunk that contains it.
  const ssr = Boolean(isSsrBuild) || process.argv.includes('--ssr');

  return {
    plugins: [react()],
    // GitHub Pages repo name for base path
    base: '/Memoryze/',
    build: {
      rollupOptions: {
        output: {
          // Keep the large, rarely-changing vendors in their own cacheable chunks
          // so an app-only change does not invalidate all of them.
          manualChunks: ssr ? undefined : {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            supabase: ['@supabase/supabase-js'],
            i18n: ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          },
        },
      },
    },
  };
})

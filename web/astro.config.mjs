import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// SITE is the final domain (PLAN §17). Change it once the domain is decided.
const SITE = process.env.SITE_URL || 'https://arcanum.example';

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    react(),
    sitemap({
      filter: p => new URL(p).pathname !== '/' && !/\/(es\/(perfil|historial|entrar|registro|recuperar)|en\/(profile|history|login|register|reset|404))\//.test(p),
      i18n: { defaultLocale: 'es', locales: { es: 'es-ES', en: 'en' } },
    }),
  ],
  vite: {
    // Local dev: the PHP API runs with `npm run api` on :8787; same origin through this proxy so the session cookie works.
    server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
  },
});

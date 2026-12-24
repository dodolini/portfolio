import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Podmień na swoją domenę albo ustaw zmienną SITE_URL przy budowaniu.
const site = process.env.SITE_URL || 'https://twoja-domena.pl';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ i18n: { defaultLocale: 'pl', locales: { pl: 'pl', en: 'en' } } })],
});

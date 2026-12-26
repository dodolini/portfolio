import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Kolejno: własny adres z SITE_URL, adres nadany przez Netlify, adres zastępczy.
const site = process.env.SITE_URL || (process.env.NETLIFY && process.env.URL) || 'https://twoja-domena.pl';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ i18n: { defaultLocale: 'pl', locales: { pl: 'pl', en: 'en' } } })],
});

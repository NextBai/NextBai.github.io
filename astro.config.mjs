import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nextbai.github.io',
  output: 'static',
  i18n: {
    locales: ['zh', 'en'],
    defaultLocale: 'zh',
    routing: 'manual',
  },
});

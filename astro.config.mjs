import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Domain aktif saat ini. Kalau domain Lunaris Teams yang baru sudah dibeli,
// ganti nilai site ini, lalu sesuaikan public/robots.txt dan CNAME saat deploy.
export default defineConfig({
  site: 'https://lunaristeams.pages.dev',
  integrations: [sitemap()],
});

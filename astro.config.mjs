import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://getmate.dev',
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ['@getmate/mate'],
    },
  },
});

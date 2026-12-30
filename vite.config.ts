import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// GitHub Pages serves the app at /<repository name>/. Another server can use its own folder: APP_BASE=/fit/ npm run build
const repository = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'fit16';
const base = process.env.APP_BASE ?? `/${repository}/`;

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // "prompt" shows an Update button, so the app never reloads in the middle of a workout
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'icon-192.png'],
      manifest: {
        id: base,
        name: 'Fit16: 16-week plan',
        short_name: 'Fit16',
        description: 'A private 16-week training and meal plan that works offline.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0a2a24',
        theme_color: '#0a2a24',
        categories: ['health', 'fitness'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}', '**/archivo-latin-standard-normal*.woff2', '**/alexandria-arabic*.woff2'],
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/i\.ytimg\.com\/vi\//,
            handler: 'CacheFirst',
            options: { cacheName: 'video-pictures', expiration: { maxEntries: 90, maxAgeSeconds: 60 * 60 * 24 * 120 }, cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});

import react from '@vitejs/plugin-react';
import { defaultClientConditions, defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Skrip pendaftaran berkas terpisah agar lolos CSP `script-src 'self'` (SDD 11).
      injectRegister: 'script',
      includeAssets: ['favicon.svg', 'ikon/apple-touch-icon.png'],
      manifest: {
        name: 'BANTUIN',
        short_name: 'BANTUIN',
        description: 'Teman cerdik untuk usaha kecilmu.',
        lang: 'id',
        start_url: '/app',
        scope: '/',
        display: 'standalone',
        background_color: '#FFF7EA',
        theme_color: '#1F5C4A',
        icons: [
          { src: '/ikon/ikon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/ikon/ikon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/ikon/ikon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        // Permintaan AI tidak pernah di-cache.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  resolve: {
    // Pakai sumber TypeScript @bantuin/shared langsung, tanpa perlu build dulu.
    conditions: ['source', ...defaultClientConditions],
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});

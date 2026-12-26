import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

const di = (jalur: string) => fileURLToPath(new URL(jalur, import.meta.url));

/**
 * Prototype toko (Phase D), terpisah dari build aplikasi. Kode, token, dan ikon aplikasi dipakai
 * lewat `@web`, satu arah: aplikasi tidak pernah mengimpor dari folder ini.
 */
export default defineConfig({
  base: '/prototipe/',
  plugins: [react()],
  resolve: {
    alias: { '@web': di('../../apps/web/src') },
    conditions: ['source', ...defaultClientConditions],
    dedupe: ['react', 'react-dom', 'dexie'],
  },
  build: {
    // Aplikasi berada di akar `dist` saat ditinjau (skrip/sajikan.mjs), prototype di /prototipe/.
    outDir: 'dist/prototipe',
    rolldownOptions: {
      input: {
        galeri: di('index.html'),
        warung: di('warung-25d.html'),
        toko: di('toko-3d.html'),
      },
    },
  },
  server: {
    port: 5190,
    strictPort: true,
    fs: { allow: [di('../..')] },
    // Aplikasi ikut di alamat yang sama supaya keduanya membaca IndexedDB yang sama.
    proxy: { '^/(?!prototipe/)': { target: 'http://localhost:5180', ws: true } },
  },
  test: { include: ['src/**/*.test.ts'] },
});

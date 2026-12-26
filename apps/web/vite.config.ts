import react from '@vitejs/plugin-react';
import { defaultClientConditions, defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Kode inti dan font diunduh sejak HTML dibaca, tanpa menunggu skrip masuk dan CSS. */
const pramuat: Plugin = {
  name: 'bantuin-pramuat',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle = {} }) {
      const inti = new Set<string>();
      const ikuti = (berkas: string) => {
        const potongan = bundle[berkas];
        if (potongan?.type !== 'chunk' || inti.has(berkas)) return;
        inti.add(berkas);
        potongan.imports.forEach(ikuti);
      };
      for (const [berkas, p] of Object.entries(bundle)) {
        if (p.type === 'chunk' && p.facadeModuleId?.endsWith('/src/main.tsx')) ikuti(berkas);
      }
      const huruf = Object.keys(bundle).filter((b) => b.endsWith('.woff2'));
      return [
        ...[...inti]
          .filter((b) => !html.includes(b))
          .map((b) => ({ rel: 'modulepreload', href: `/${b}`, crossorigin: '' })),
        ...huruf.map((b) => ({
          rel: 'preload',
          as: 'font',
          type: 'font/woff2',
          href: `/${b}`,
          crossorigin: '',
        })),
      ].map((attrs) => ({ tag: 'link', attrs, injectTo: 'head' }));
    },
  },
};

/** Kode yang dipakai lebih dari satu halaman. */
const BERSAMA =
  /web[\\/]src[\\/](components[\\/](umum|cilin)|lib|hooks|api[\\/]klien|ilustrasi[\\/]ikon-modul)|shared[\\/]src[\\/]logic[\\/]catetin[\\/]laporan|@phosphor-icons/;

/** Inti, halaman landing, dan jendela demonya. */
const LANDING =
  /src[\\/](main|routes[\\/]landing[\\/]Landing|components[\\/]landing[\\/]demo[\\/]\w+)\.tsx$/;

type Info = { getModuleInfo(id: string): { importers: string[] } | null };
const tahu = new Map<string, boolean>();
/** Apakah modul diimpor statis, langsung atau berantai, oleh landing. */
function dipakaiLanding(id: string, info: Info): boolean {
  if (!tahu.has(id)) {
    tahu.set(id, LANDING.test(id));
    if (info.getModuleInfo(id)?.importers.some((i) => dipakaiLanding(i, info))) tahu.set(id, true);
  }
  return tahu.get(id)!;
}

export default defineConfig({
  plugins: [
    react(),
    pramuat,
    VitePWA({
      registerType: 'autoUpdate',
      // Skrip pendaftaran berkas terpisah agar lolos CSP `script-src 'self'` (SDD 11).
      injectRegister: 'script-defer',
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
        // Adegan 3D landing hanya diunduh saat dibutuhkan, tidak untuk semua pengguna aplikasi.
        // `pasang.js` dipakai landing page UMKM, bukan aplikasi ini.
        globIgnores: ['**/{dunia,toko3d}*.js', 'pasang.js'],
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
  // Pekerja toko 3D mengimpor three.js belakangan, dan itu hanya bisa di modul ES.
  worker: { format: 'es' },
  build: {
    rolldownOptions: {
      output: {
        // Tanpa kelompok, satu halaman meminta sekitar 40 berkas kecil yang antre di jaringan lambat.
        codeSplitting: {
          groups: [
            // Helper impor dipisah agar titik masuk (`mulai.ts`) tidak ikut menunggu React.
            { name: 'muat', test: /preload-helper/, priority: 4 },
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              priority: 3,
            },
            // Kode bersama dipisah: `umum` dipakai landing, `aplikasi` hanya halaman /app, jadi
            // landing tidak ikut mengunduhnya. Keduanya di atas `dexie`, agar demo landing tidak
            // mengunduh Dexie demi fungsi tanggal.
            {
              name: (id, info) => (dipakaiLanding(id, info) ? 'umum' : null),
              test: BERSAMA,
              minShareCount: 2,
              priority: 2.5,
            },
            { name: 'aplikasi', test: BERSAMA, minShareCount: 3, priority: 2 },
            // `db/ekspor` membawa validator zod dan hanya dipakai saat mengekspor atau mengimpor.
            {
              name: 'dexie',
              test: /node_modules[\\/]dexie|web[\\/]src[\\/]db[\\/](?!ekspor)/,
              priority: 1,
            },
          ],
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});

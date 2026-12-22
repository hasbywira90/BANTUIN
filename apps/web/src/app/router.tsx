/** Rute aplikasi (SDD 5.1). Tiap halaman dimuat lazy dan punya ErrorBoundary sendiri. */
import { createBrowserRouter, type RouteObject } from 'react-router';
import { GalatRute } from './GalatRute.js';
import { Shell } from './Shell.js';

const KosongSaatMuat = () => null;

export const rute: RouteObject[] = [
  {
    path: '/',
    ErrorBoundary: GalatRute,
    // Rute awal dimuat lazy: tanpa ini React Router memberi peringatan saat hidrasi pertama.
    HydrateFallback: KosongSaatMuat,
    lazy: async () => ({ Component: (await import('../routes/landing/Landing.js')).Landing }),
  },
  {
    path: '/app',
    Component: Shell,
    ErrorBoundary: GalatRute,
    HydrateFallback: KosongSaatMuat,
    children: [
      {
        index: true,
        ErrorBoundary: GalatRute,
        lazy: async () => ({ Component: (await import('../routes/beranda/Beranda.js')).Beranda }),
      },
      {
        path: 'catetin',
        ErrorBoundary: GalatRute,
        lazy: async () => ({ Component: (await import('../routes/catetin/Catetin.js')).Catetin }),
        children: [
          {
            index: true,
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/catetin/CatatChat.js')).CatatChat,
            }),
          },
          {
            path: 'tutup',
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/catetin/TutupToko.js')).TutupToko,
            }),
          },
          {
            path: 'manual',
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/catetin/CatatManual.js')).CatatManual,
            }),
          },
          {
            path: 'riwayat',
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/catetin/Riwayat.js')).Riwayat,
            }),
          },
          {
            path: 'laporan',
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/catetin/Laporan.js')).Laporan,
            }),
          },
          {
            path: 'hpp',
            ErrorBoundary: GalatRute,
            lazy: async () => ({ Component: (await import('../routes/catetin/Hpp.js')).Hpp }),
          },
        ],
      },
      {
        path: 'cekin',
        ErrorBoundary: GalatRute,
        lazy: async () => ({ Component: (await import('../routes/cekin/Cekin.js')).Cekin }),
      },
      {
        path: 'ramein',
        ErrorBoundary: GalatRute,
        lazy: async () => ({ Component: (await import('../routes/ramein/Ramein.js')).Ramein }),
      },
      {
        path: 'ramein/produk/:id',
        ErrorBoundary: GalatRute,
        lazy: async () => ({
          Component: (await import('../routes/ramein/RiwayatKonten.js')).RiwayatKonten,
        }),
      },
      {
        path: 'siapin',
        ErrorBoundary: GalatRute,
        lazy: async () => ({ Component: (await import('../routes/siapin/Siapin.js')).Siapin }),
        children: [
          {
            index: true,
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/siapin/DaftarTujuan.js')).DaftarTujuan,
            }),
          },
          {
            path: 'ringkasan',
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/siapin/RingkasanUsaha.js')).RingkasanUsaha,
            }),
          },
          {
            path: ':tujuan',
            ErrorBoundary: GalatRute,
            lazy: async () => ({
              Component: (await import('../routes/siapin/Checklist.js')).Checklist,
            }),
          },
        ],
      },
      {
        path: 'cilin',
        ErrorBoundary: GalatRute,
        lazy: async () => ({ Component: (await import('../routes/cilin/ChatCilin.js')).ChatCilin }),
      },
      {
        path: 'pengaturan',
        ErrorBoundary: GalatRute,
        lazy: async () => ({
          Component: (await import('../routes/pengaturan/Pengaturan.js')).Pengaturan,
        }),
      },
      { path: '*', ErrorBoundary: GalatRute, Component: TidakAda },
    ],
  },
  { path: '*', Component: TidakAda },
];

function TidakAda(): never {
  throw new Response('Tidak ditemukan', { status: 404 });
}

export const buatRouter = () => createBrowserRouter(rute);

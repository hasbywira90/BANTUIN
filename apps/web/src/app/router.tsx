/** Rute aplikasi (SDD 5.1). Tiap halaman dimuat lazy dan punya ErrorBoundary sendiri. */
import { lazy, Suspense } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { GalatRute } from './GalatRute.js';

const KosongSaatMuat = () => null;

// Kerangka aplikasi punya berkas sendiri agar landing tidak ikut mengunduhnya. Dipasang lewat
// Suspense, bukan `lazy` milik rute: navigasi harus tampil tanpa menunggu isi halaman.
const Shell = lazy(async () => ({ default: (await import('./Shell.js')).Shell }));
const KerangkaApp = () => (
  <Suspense fallback={null}>
    <Shell />
  </Suspense>
);

function SedangDimuat() {
  return <p role="status">Sebentar ya, Kak. Halamannya sedang dimuat.</p>;
}

/**
 * Bekal tiap rute halaman. Status muat dipasang di setiap rute anak, bukan hanya di `/app`: tanpa
 * itu React Router melepas batas galatnya, dan unduhan yang gagal menyisakan halaman kosong.
 */
const HALAMAN = { ErrorBoundary: GalatRute, HydrateFallback: SedangDimuat };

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
    Component: KerangkaApp,
    ErrorBoundary: GalatRute,
    HydrateFallback: KosongSaatMuat,
    children: [
      {
        index: true,
        ...HALAMAN,
        handle: { judul: 'Beranda' },
        loader: async () => (await import('../routes/beranda/ringkasan.js')).muatRingkasan(),
        lazy: async () => ({ Component: (await import('../routes/beranda/Beranda.js')).Beranda }),
      },
      {
        path: 'catetin',
        ...HALAMAN,
        lazy: async () => ({ Component: (await import('../routes/catetin/Catetin.js')).Catetin }),
        children: [
          {
            index: true,
            ...HALAMAN,
            handle: { judul: 'Catetin: catat transaksi' },
            lazy: async () => ({
              Component: (await import('../routes/catetin/CatatChat.js')).CatatChat,
            }),
          },
          {
            path: 'tutup',
            ...HALAMAN,
            handle: { judul: 'Tutup toko' },
            lazy: async () => ({
              Component: (await import('../routes/catetin/TutupToko.js')).TutupToko,
            }),
          },
          {
            path: 'manual',
            ...HALAMAN,
            handle: { judul: 'Catat manual' },
            lazy: async () => ({
              Component: (await import('../routes/catetin/CatatManual.js')).CatatManual,
            }),
          },
          {
            path: 'riwayat',
            ...HALAMAN,
            handle: { judul: 'Riwayat transaksi' },
            lazy: async () => ({
              Component: (await import('../routes/catetin/Riwayat.js')).Riwayat,
            }),
          },
          {
            path: 'laporan',
            ...HALAMAN,
            handle: { judul: 'Laporan untung-rugi' },
            lazy: async () => ({
              Component: (await import('../routes/catetin/Laporan.js')).Laporan,
            }),
          },
          {
            path: 'hpp',
            ...HALAMAN,
            handle: { judul: 'Kalkulator HPP' },
            lazy: async () => ({ Component: (await import('../routes/catetin/Hpp.js')).Hpp }),
          },
        ],
      },
      {
        path: 'cekin',
        ...HALAMAN,
        handle: { judul: 'Cekin: cek kondisi usaha' },
        loader: async () => (await import('../routes/cekin/muat.js')).muatCekin(),
        lazy: async () => ({ Component: (await import('../routes/cekin/Cekin.js')).Cekin }),
      },
      {
        path: 'ramein',
        ...HALAMAN,
        handle: { judul: 'Ramein: bikin konten promosi' },
        lazy: async () => ({ Component: (await import('../routes/ramein/Ramein.js')).Ramein }),
      },
      {
        path: 'ramein/produk/:id',
        ...HALAMAN,
        handle: { judul: 'Riwayat konten' },
        lazy: async () => ({
          Component: (await import('../routes/ramein/RiwayatKonten.js')).RiwayatKonten,
        }),
      },
      {
        path: 'siapin',
        ...HALAMAN,
        lazy: async () => ({ Component: (await import('../routes/siapin/Siapin.js')).Siapin }),
        children: [
          {
            index: true,
            ...HALAMAN,
            handle: { judul: 'Siapin: berkas usaha' },
            lazy: async () => ({
              Component: (await import('../routes/siapin/DaftarTujuan.js')).DaftarTujuan,
            }),
          },
          {
            path: 'ringkasan',
            ...HALAMAN,
            handle: { judul: 'Ringkasan usaha' },
            lazy: async () => ({
              Component: (await import('../routes/siapin/RingkasanUsaha.js')).RingkasanUsaha,
            }),
          },
          {
            path: ':tujuan',
            ...HALAMAN,
            handle: { judul: 'Berkas' },
            lazy: async () => ({
              Component: (await import('../routes/siapin/Checklist.js')).Checklist,
            }),
          },
        ],
      },
      {
        path: 'cilin',
        ...HALAMAN,
        handle: { judul: 'Chat Cilin' },
        lazy: async () => ({ Component: (await import('../routes/cilin/ChatCilin.js')).ChatCilin }),
      },
      {
        path: 'pengaturan',
        ...HALAMAN,
        handle: { judul: 'Pengaturan' },
        lazy: async () => ({
          Component: (await import('../routes/pengaturan/Pengaturan.js')).Pengaturan,
        }),
      },
      {
        path: '*',
        handle: { judul: 'Halaman tidak ada' },
        ErrorBoundary: GalatRute,
        Component: TidakAda,
      },
    ],
  },
  { path: '*', Component: TidakAda },
];

function TidakAda(): never {
  throw new Response('Tidak ditemukan', { status: 404 });
}

export const buatRouter = () => createBrowserRouter(rute);

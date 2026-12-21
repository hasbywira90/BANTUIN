/** Rute aplikasi (SDD 5.1). Tiap halaman dimuat lazy dan punya ErrorBoundary sendiri. */
import { createBrowserRouter, type RouteObject } from 'react-router';
import { GalatRute } from './GalatRute.js';
import { Shell } from './Shell.js';

const segera =
  (judul: string): RouteObject['lazy'] =>
  async () => {
    const { Segera } = await import('../routes/umum/Segera.js');
    return { Component: () => <Segera judul={judul} /> };
  };

export const rute: RouteObject[] = [
  {
    path: '/',
    ErrorBoundary: GalatRute,
    lazy: async () => ({ Component: (await import('../routes/landing/Landing.js')).Landing }),
  },
  {
    path: '/app',
    Component: Shell,
    ErrorBoundary: GalatRute,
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
      { path: 'cekin', ErrorBoundary: GalatRute, lazy: segera('Cekin') },
      { path: 'ramein', ErrorBoundary: GalatRute, lazy: segera('Ramein') },
      { path: 'siapin', ErrorBoundary: GalatRute, lazy: segera('Siapin') },
      { path: 'cilin', ErrorBoundary: GalatRute, lazy: segera('Chat Cilin') },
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

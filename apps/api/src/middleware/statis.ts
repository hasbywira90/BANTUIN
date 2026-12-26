/**
 * Penyajian berkas statis web dan fallback SPA (SDD 14.1 opsi A). Hanya untuk produksi;
 * saat dev, klien dilayani Vite.
 */
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Router } from 'express';

/** `apps/web/dist`, dihitung dari `apps/api/src` maupun `apps/api/dist`. */
export const DIREKTORI_WEB_BAWAAN = fileURLToPath(new URL('../../../web/dist', import.meta.url));

/** Plugin tombol untuk landing page UMKM: satu-satunya berkas yang boleh dimuat situs lain (ADR-024). */
const PLUGIN = '/pasang.js';

/** Versi terkompresi dibuat saat build (`apps/web/scripts/kompres.mjs`), yang terkecil lebih dulu. */
const SANDI = [
  ['br', '.br'],
  ['gzip', '.gz'],
] as const;

export function sajikanWeb(direktori: string = DIREKTORI_WEB_BAWAAN): Router | null {
  const indeks = path.join(direktori, 'index.html');
  if (!existsSync(indeks)) return null;
  const berkas = new Set(
    readdirSync(direktori, { recursive: true }).map((f) => `/${String(f).replaceAll('\\', '/')}`),
  );
  const router = Router();
  router.use(PLUGIN, (_req, res, next) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  });
  router.use((req, res, next) => {
    if (!berkas.has(`${req.path}.br`)) return next();
    res.vary('Accept-Encoding');
    const pilihan = SANDI.find(([sandi]) => req.acceptsEncodings(sandi));
    if (pilihan) {
      res.type(path.extname(req.path)).set('Content-Encoding', pilihan[0]);
      req.url = req.url.replace(req.path, req.path + pilihan[1]);
    }
    next();
  });
  router.use(express.static(direktori, { index: false, maxAge: '1h' }));
  router.use((req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method) || req.path.startsWith('/api')) return next();
    // Berkas yang tidak ada harus 404. Bila dijawab HTML saat versi berganti, service worker
    // menyimpannya sebagai skrip dan halaman itu rusak sampai rilis berikutnya.
    if (path.extname(req.path)) return next();
    res.sendFile(indeks);
  });
  return router;
}

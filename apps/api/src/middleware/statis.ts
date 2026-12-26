/**
 * Penyajian berkas statis web dan fallback SPA (SDD 14.1 opsi A). Hanya untuk produksi;
 * saat dev, klien dilayani Vite.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Router } from 'express';

/** `apps/web/dist`, dihitung dari `apps/api/src` maupun `apps/api/dist`. */
export const DIREKTORI_WEB_BAWAAN = fileURLToPath(new URL('../../../web/dist', import.meta.url));

export function sajikanWeb(direktori: string = DIREKTORI_WEB_BAWAAN): Router | null {
  const indeks = path.join(direktori, 'index.html');
  if (!existsSync(indeks)) return null;
  const router = Router();
  router.use(express.static(direktori, { index: false, maxAge: '1h' }));
  router.use((req, res, next) => {
    // HEAD ikut dilayani: pemeriksa tautan sering memakainya dan mengira 404 berarti situs mati.
    if (!['GET', 'HEAD'].includes(req.method) || req.path.startsWith('/api')) return next();
    res.sendFile(indeks);
  });
  return router;
}

/**
 * Log akses: hanya metode, jalur (tanpa query), status, durasi, dan kode galat (SDD 11).
 * Isi permintaan dan respons tidak pernah dicatat.
 */
import type { RequestHandler } from 'express';

export interface CatatanAkses {
  metode: string;
  jalur: string;
  status: number;
  durasiMs: number;
  kode?: string;
}

export type Pencatat = (catatan: CatatanAkses) => void;

export const pencatatKonsol: Pencatat = (c) => console.log(JSON.stringify(c));

export function logAkses(catat: Pencatat): RequestHandler {
  return (req, res, next) => {
    const mulai = performance.now();
    res.on('finish', () => {
      const kode = res.locals.kodeGalat as string | undefined;
      catat({
        metode: req.method,
        jalur: req.originalUrl.split('?')[0] ?? '',
        status: res.statusCode,
        durasiMs: Math.round(performance.now() - mulai),
        ...(kode ? { kode } : {}),
      });
    });
    next();
  };
}

/** Kontrak API umum: galat (API 1.1), health (3.1), chat (3.9). */
import { z } from 'zod';
import { Ekspresi, Modul, Tanggal } from './dasar.js';

export const KodeGalat = z.enum([
  'validation_error',
  'payload_too_large',
  'rate_limited',
  'quota_exceeded',
  'ai_unavailable',
  'ai_invalid_output',
  'internal_error',
]);
export type KodeGalat = z.infer<typeof KodeGalat>;

export const GalatRes = z.object({
  error: z.object({
    code: KodeGalat,
    message: z.string(),
    retryable: z.boolean(),
  }),
});
export type GalatRes = z.infer<typeof GalatRes>;

export const HealthRes = z.object({
  ok: z.literal(true),
  versi: z.string(),
  mode: z.enum(['live', 'demo']),
  penyedia: z.string(),
});
export type HealthRes = z.infer<typeof HealthRes>;

export const Niat = z.enum([
  'catat_transaksi',
  'buat_konten',
  'buka_cekin',
  'tanya_siapin',
  'buka_laporan',
  'umum',
]);
export type Niat = z.infer<typeof Niat>;

export const ChatReq = z.object({
  modul: Modul,
  pesan: z
    .array(
      z.object({
        peran: z.enum(['pengguna', 'cilin']),
        isi: z.string().max(600),
      }),
    )
    .min(1)
    .max(8),
  hariIni: Tanggal,
});
export type ChatReq = z.infer<typeof ChatReq>;

export const ChatRes = z.object({
  balasan: z.string().max(700),
  niat: Niat,
  ekspresi: Ekspresi,
});
export type ChatRes = z.infer<typeof ChatRes>;

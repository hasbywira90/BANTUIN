/** Kontrak API Ramein: content (3.4). */
import { z } from 'zod';
import { JenisUsaha, Rupiah } from '../umum/dasar.js';
import { hargaSetelahDiskon } from '../../logic/ramein/promo.js';
import { JenisKonten } from './data.js';

/**
 * Promo dari Promo Aman (RAM-09). Angka dihitung klien dengan `hargaSetelahDiskon`; server
 * menolak pasangan yang tidak cocok agar AI tidak pernah menerima angka yang saling bertentangan.
 */
export const PromoKonten = z.object({
  diskonPersen: z.number().int().min(1).max(90),
  hargaPromo: Rupiah.positive(),
});
export type PromoKonten = z.infer<typeof PromoKonten>;

export const ContentReq = z
  .object({
    produk: z.object({
      nama: z.string().min(1).max(80),
      hargaJual: Rupiah.positive(),
      keunggulan: z.string().max(200).optional(),
      targetPembeli: z.string().max(100).optional(),
      klaimDiberikanPengguna: z.array(z.string().max(60)).max(5).default([]),
    }),
    jenisUsaha: JenisUsaha.optional(),
    nada: z.enum(['santai', 'sopan', 'ceria']).default('santai'),
    jenis: z.array(JenisKonten).min(1),
    promo: PromoKonten.optional(),
  })
  .refine(
    (r) =>
      !r.promo ||
      r.promo.hargaPromo === hargaSetelahDiskon(r.produk.hargaJual, r.promo.diskonPersen),
    { message: 'hargaPromo tidak cocok dengan diskonPersen', path: ['promo', 'hargaPromo'] },
  );
export type ContentReq = z.infer<typeof ContentReq>;

export const JenisHariKalender = z.enum([
  'edukasi',
  'cerita',
  'promo',
  'testimoni',
  'di_balik_layar',
  'interaksi',
]);
export type JenisHariKalender = z.infer<typeof JenisHariKalender>;

export const ContentRes = z.object({
  deskripsi: z.string().max(500).optional(),
  caption: z
    .array(
      z.object({
        gaya: z.enum(['santai', 'promo', 'bercerita']),
        teks: z.string().max(400),
      }),
    )
    .length(3)
    .optional(),
  wa: z.string().max(600).optional(),
  kalender: z
    .array(
      z.object({
        hari: z.number().int().min(1).max(7),
        jenis: JenisHariKalender,
        ide: z.string().max(160),
        pembuka: z.string().max(200),
      }),
    )
    .length(7)
    .optional(),
  perluTinjau: z.boolean().default(false),
});
export type ContentRes = z.infer<typeof ContentRes>;

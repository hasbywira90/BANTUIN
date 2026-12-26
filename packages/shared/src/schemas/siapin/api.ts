/** Kontrak API Siapin: ask (3.7) dan summary (3.8). */
import { z } from 'zod';
import { JenisUsaha, Kanal, LamaUsaha, Rupiah, Tanggal } from '../umum/dasar.js';
import { Tujuan } from './data.js';

export const SiapinAskReq = z.object({
  pertanyaan: z.string().min(1).max(400),
  tujuan: Tujuan.optional(),
});
export type SiapinAskReq = z.infer<typeof SiapinAskReq>;

export const SiapinAskRes = z.object({
  jawaban: z.string().max(900),
  yakin: z.boolean(),
  sumber: z
    .array(
      z.object({
        judul: z.string(),
        url: z.url(),
        diverifikasiPada: Tanggal,
      }),
    )
    .max(3),
});
export type SiapinAskRes = z.infer<typeof SiapinAskRes>;

export const SiapinSummaryReq = z.object({
  namaUsaha: z.string().max(80).optional(),
  jenisUsaha: JenisUsaha,
  lamaUsaha: LamaUsaha,
  produkUtama: z.array(z.string().max(80)).max(5),
  rataRataPemasukanBulanan: Rupiah,
  jumlahBulanTercatat: z.number().int().min(0).max(120),
  kanalJual: z.array(Kanal),
});
export type SiapinSummaryReq = z.infer<typeof SiapinSummaryReq>;

export const SiapinSummaryRes = z.object({
  narasi: z.string().max(800),
});
export type SiapinSummaryRes = z.infer<typeof SiapinSummaryRes>;

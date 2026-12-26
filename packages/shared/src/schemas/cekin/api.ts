/** Kontrak API Cekin: interpret (3.5) dan plan (3.6). */
import { z } from 'zod';
import { JenisUsaha, Kanal } from '../umum/dasar.js';
import { Area, IdAksi, Skor, StatusArea } from './data.js';

export const CekinInterpretReq = z.object({
  teks: z.string().min(1).max(500),
});
export type CekinInterpretReq = z.infer<typeof CekinInterpretReq>;

export const CekinInterpretRes = z.object({
  jawaban: z.object({
    jenisUsaha: JenisUsaha.nullable(),
    kanalJual: z.array(Kanal).nullable(),
    rutinPromosi: Skor.nullable(),
    pencatatan: Skor.nullable(),
    tahuUntung: Skor.nullable(),
    nib: Skor.nullable(),
    nyamanPonsel: Skor.nullable(),
  }),
});
export type CekinInterpretRes = z.infer<typeof CekinInterpretRes>;

export const CekinPlanReq = z.object({
  jenisUsaha: JenisUsaha,
  status: z.record(Area, StatusArea),
  aksi: z
    .array(
      z.object({
        id: IdAksi,
        judul: z.string().max(120),
      }),
    )
    .length(12),
});
export type CekinPlanReq = z.infer<typeof CekinPlanReq>;

export const CekinPlanRes = z.object({
  ringkasan: z.string().max(240),
  alasan: z
    .array(
      z.object({
        id: z.string(),
        alasan: z.string().max(140),
      }),
    )
    .length(12),
});
export type CekinPlanRes = z.infer<typeof CekinPlanRes>;

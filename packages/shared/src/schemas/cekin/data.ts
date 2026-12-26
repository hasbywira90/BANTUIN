/** Model data Cekin (SDD 6.1, 7.4). */
import { z } from 'zod';
import { Id, JenisUsaha, Kanal, WaktuIso } from '../umum/dasar.js';

export const Area = z.enum(['pemasaran', 'keuangan', 'legalitas', 'digital']);
export type Area = z.infer<typeof Area>;

export const StatusArea = z.enum(['aman', 'perlu_perhatian', 'prioritas']);
export type StatusArea = z.infer<typeof StatusArea>;

/** Skor jawaban Cekin: 0 baik, 1 sedang, 2 perlu dibenahi. */
export const Skor = z.union([z.literal(0), z.literal(1), z.literal(2)]);
export type Skor = z.infer<typeof Skor>;

/** ID aksi katalog Cekin, mis. `CAT-A1`. */
export const IdAksi = z.string().regex(/^(RAM|CAT|SIA|DIG)-A\d$/);

/** Jawaban Cekin; nilai 0/1/2 adalah skor (SDD 7.4). */
export const JawabanCekin = z.object({
  jenisUsaha: JenisUsaha,
  kanalJual: z.array(Kanal),
  rutinPromosi: Skor,
  pencatatan: Skor,
  tahuUntung: Skor,
  nib: Skor,
  nyamanPonsel: Skor,
});
export type JawabanCekin = z.infer<typeof JawabanCekin>;

export const Minggu = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
export type Minggu = z.infer<typeof Minggu>;

export const LangkahRencana = z.object({
  aksiId: IdAksi,
  minggu: Minggu,
  alasan: z.string().max(140),
  selesai: z.boolean(),
});
export type LangkahRencana = z.infer<typeof LangkahRencana>;

export const HasilCekin = z.object({
  id: Id,
  jawaban: JawabanCekin,
  status: z.record(Area, StatusArea),
  alasan: z.record(Area, z.string().max(200)),
  rencana: z.array(LangkahRencana).length(12),
  dibuatPada: WaktuIso,
});
export type HasilCekin = z.infer<typeof HasilCekin>;

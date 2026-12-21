/** Format entri basis pengetahuan Siapin (SDD 10.2). */
import { z } from 'zod';
import { Tujuan } from './data.js';

export const SumberKb = z.object({
  judul: z.string(),
  url: z.string(),
  diverifikasiPada: z.string(),
});
export type SumberKb = z.infer<typeof SumberKb>;

export const EntriKb = z.object({
  id: z.string().min(1),
  tujuan: Tujuan,
  judul: z.string().min(1),
  ringkasan: z.string(),
  langkah: z.array(z.string()),
  dokumen: z.array(z.object({ id: z.string(), nama: z.string() })),
  sumber: z.array(SumberKb),
  catatan: z.string().optional(),
});
export type EntriKb = z.infer<typeof EntriKb>;

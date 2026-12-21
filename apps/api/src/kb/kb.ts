/**
 * Basis pengetahuan Siapin (SDD 10, ADR-006). Isi hanya dari situs resmi dan diverifikasi tim;
 * nilai `[ISI ...]` adalah penanda yang wajib diganti sebelum rilis.
 */
import { Tujuan } from '@bantuin/shared';
import { z } from 'zod';
import kur from './kur.json' with { type: 'json' };
import nib from './nib.json' with { type: 'json' };
import pirt from './pirt.json' with { type: 'json' };

export const EntriKb = z.object({
  id: z.string().min(1),
  tujuan: Tujuan,
  judul: z.string().min(1),
  ringkasan: z.string(),
  langkah: z.array(z.string()),
  dokumen: z.array(z.object({ id: z.string(), nama: z.string() })),
  sumber: z.array(z.object({ judul: z.string(), url: z.string(), diverifikasiPada: z.string() })),
  catatan: z.string().optional(),
});
export type EntriKb = z.infer<typeof EntriKb>;

/** Memuat dan memvalidasi semua entri KB bawaan. Melempar bila berkas rusak. */
export function muatKb(): EntriKb[] {
  return z.array(EntriKb).parse([...nib, ...kur, ...pirt]);
}

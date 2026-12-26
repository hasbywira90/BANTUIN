/** Model data Ramein: draf konten (SDD 6.1). */
import { z } from 'zod';
import { Id, WaktuIso } from '../umum/dasar.js';

export const JenisKonten = z.enum(['deskripsi', 'caption', 'wa', 'kalender']);
export type JenisKonten = z.infer<typeof JenisKonten>;

export const DraftKonten = z.object({
  id: Id,
  produkId: Id,
  jenis: JenisKonten,
  isi: z.unknown(),
  dibuatPada: WaktuIso,
});
export type DraftKonten = z.infer<typeof DraftKonten>;

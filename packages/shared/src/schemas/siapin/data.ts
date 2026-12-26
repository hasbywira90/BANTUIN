/** Model data Siapin: checklist dokumen (SDD 6.1). */
import { z } from 'zod';
import { Id, WaktuIso } from '../umum/dasar.js';

export const Tujuan = z.enum(['nib', 'kur', 'halal', 'pirt']);
export type Tujuan = z.infer<typeof Tujuan>;

export const ItemChecklist = z.object({
  id: Id,
  tujuan: Tujuan,
  itemId: z.string().min(1).max(80),
  status: z.enum(['belum', 'diurus', 'siap']),
  diperbaruiPada: WaktuIso,
});
export type ItemChecklist = z.infer<typeof ItemChecklist>;

/** Model data lokal lintas modul (SDD 6.1). */
import { z } from 'zod';
import { Id, JenisUsaha, Kanal, LamaUsaha, Modul, Rupiah, WaktuIso } from './dasar.js';

export const ProfilUsaha = z.object({
  id: z.literal('utama'),
  namaUsaha: z.string().max(80).optional(),
  jenisUsaha: JenisUsaha,
  lamaUsaha: LamaUsaha.optional(),
  kanalJual: z.array(Kanal),
  dibuatPada: WaktuIso,
});
export type ProfilUsaha = z.infer<typeof ProfilUsaha>;

/** Dipakai bersama oleh Ramein (konten) dan Catetin (HPP). */
export const Produk = z.object({
  id: Id,
  nama: z.string().min(1).max(80),
  keunggulan: z.string().max(200).optional(),
  hargaJual: Rupiah.nullable(),
  targetPembeli: z.string().max(100).optional(),
});
export type Produk = z.infer<typeof Produk>;

export const PesanChat = z.object({
  id: Id,
  modul: Modul,
  peran: z.enum(['pengguna', 'cilin']),
  isi: z.string().max(2000),
  dibuatPada: WaktuIso,
});
export type PesanChat = z.infer<typeof PesanChat>;

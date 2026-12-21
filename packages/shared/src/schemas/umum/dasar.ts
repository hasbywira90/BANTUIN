/** Tipe dasar yang dipakai lintas modul. */
import { z } from 'zod';

/** Tanggal `YYYY-MM-DD` menurut zona waktu perangkat. */
export const Tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export type Tanggal = z.infer<typeof Tanggal>;

/** Waktu ISO 8601 lengkap, boleh `Z` atau offset (`+07:00`). */
export const WaktuIso = z.iso.datetime({ offset: true });
export type WaktuIso = z.infer<typeof WaktuIso>;

/** Uang selalu bilangan bulat rupiah >= 0. */
export const Rupiah = z.number().int().nonnegative().max(10_000_000_000);
export type Rupiah = z.infer<typeof Rupiah>;

export const JenisUsaha = z.enum([
  'kuliner',
  'fashion',
  'kerajinan',
  'jasa',
  'pertanian',
  'lainnya',
]);
export type JenisUsaha = z.infer<typeof JenisUsaha>;

export const Kanal = z.enum(['langsung', 'wa', 'medsos', 'marketplace', 'reseller']);
export type Kanal = z.infer<typeof Kanal>;

export const LamaUsaha = z.enum(['kurang6bln', '6bln-2thn', 'lebih2thn']);
export type LamaUsaha = z.infer<typeof LamaUsaha>;

export const Modul = z.enum(['umum', 'cekin', 'ramein', 'catetin', 'siapin']);
export type Modul = z.infer<typeof Modul>;

/** Ekspresi maskot Cilin. */
export const Ekspresi = z.enum(['senang', 'berpikir', 'berhasil', 'ragu']);
export type Ekspresi = z.infer<typeof Ekspresi>;

/** ID data lokal (uuid atau ID berkunci seperti `nib:ktp`). */
export const Id = z.string().min(1).max(100);

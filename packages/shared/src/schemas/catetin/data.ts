/** Model data Catetin: transaksi dan HPP (SDD 6.1). */
import { z } from 'zod';
import { Id, Rupiah, Tanggal, WaktuIso } from '../umum/dasar.js';

export const TipeTransaksi = z.enum(['masuk', 'keluar']);
export type TipeTransaksi = z.infer<typeof TipeTransaksi>;

export const KategoriTransaksi = z.enum([
  'penjualan',
  'bahan',
  'kemasan',
  'operasional',
  'tenaga_kerja',
  'lainnya',
]);
export type KategoriTransaksi = z.infer<typeof KategoriTransaksi>;

export const Periode = z.enum(['harian', 'mingguan', 'bulanan']);
export type Periode = z.infer<typeof Periode>;

export const StatusHarga = z.enum(['rugi', 'tipis', 'cukup']);
export type StatusHarga = z.infer<typeof StatusHarga>;

/**
 * Satuan bahan HPP. `kg`↔`g` dan `l`↔`ml` dikonversi otomatis;
 * satuan hitung (`butir`, `pcs`, `bungkus`) harus sama antara beli dan pakai.
 */
export const Satuan = z.enum(['kg', 'g', 'l', 'ml', 'butir', 'pcs', 'bungkus']);
export type Satuan = z.infer<typeof Satuan>;

export const Transaksi = z.object({
  id: Id,
  tanggal: Tanggal,
  tipe: TipeTransaksi,
  item: z.string().min(1).max(80),
  jumlah: z.number().positive(),
  hargaSatuan: Rupiah.nullable(),
  total: Rupiah,
  kategori: KategoriTransaksi,
  pribadi: z.boolean(),
  sumber: z.enum(['chat', 'manual']),
  teksAsli: z.string().max(600).optional(),
  dibuatPada: WaktuIso,
});
export type Transaksi = z.infer<typeof Transaksi>;

export const BahanHPP = z.object({
  nama: z.string().min(1).max(80),
  hargaBeli: Rupiah,
  jumlahBeli: z.number().positive(),
  satuanBeli: Satuan,
  jumlahPakai: z.number().nonnegative(),
  satuanPakai: Satuan,
});
export type BahanHPP = z.infer<typeof BahanHPP>;

export const PenyusutanAlat = z.object({
  nama: z.string().min(1).max(80),
  hargaAlat: Rupiah,
  umurBulan: z.number().positive(),
  batchPerBulan: z.number().positive(),
});
export type PenyusutanAlat = z.infer<typeof PenyusutanAlat>;

export const PerhitunganHPP = z.object({
  id: Id,
  produkId: Id,
  hasilPerBatch: z.number().positive(),
  bahan: z.array(BahanHPP),
  tenagaKerja: Rupiah,
  overhead: Rupiah,
  kemasanPerUnit: Rupiah,
  penyusutan: z.array(PenyusutanAlat),
  markup: z.number().nonnegative(),
  /** Disimpan pecahan penuh; dibulatkan hanya saat tampil. */
  hppPerUnit: z.number().nonnegative(),
  hargaSaran: Rupiah,
  dibuatPada: WaktuIso,
});
export type PerhitunganHPP = z.infer<typeof PerhitunganHPP>;

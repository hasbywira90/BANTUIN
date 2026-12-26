/**
 * HPP dan saran harga jual (SDD 7.3, PRD CAT-08 dan CAT-09).
 * HPP per unit disimpan pecahan penuh; dibulatkan hanya untuk tampilan.
 */
import type { PerhitunganHPP, Satuan, StatusHarga } from '../../schemas/catetin/data.js';

/** Di bawah markup ini harga sekarang dianggap `tipis`. Dapat disesuaikan. */
export const MARKUP_TIPIS = 0.15;
/** Markup awal yang ditawarkan ke pengguna (titik awal, bukan angka "benar"). */
export const MARKUP_BAWAAN = 0.5;
/** Kelipatan pembulatan harga saran. */
export const KELIPATAN_HARGA = 500;

const SATUAN_DASAR: Partial<Record<Satuan, { grup: 'massa' | 'volume'; faktor: number }>> = {
  kg: { grup: 'massa', faktor: 1000 },
  g: { grup: 'massa', faktor: 1 },
  l: { grup: 'volume', faktor: 1000 },
  ml: { grup: 'volume', faktor: 1 },
};

/**
 * Mengonversi jumlah antarsatuan. `kg↔g` dan `l↔ml` dikonversi;
 * satuan hitung hanya cocok dengan dirinya sendiri. `null` bila tidak dapat dikonversi.
 */
export function konversiSatuan(jumlah: number, dari: Satuan, ke: Satuan): number | null {
  if (dari === ke) return jumlah;
  const a = SATUAN_DASAR[dari];
  const b = SATUAN_DASAR[ke];
  if (!a || !b || a.grup !== b.grup) return null;
  return (jumlah * a.faktor) / b.faktor;
}

/** Membulatkan ke atas ke kelipatan Rp500 terdekat. */
export function ceilKe500(n: number): number {
  if (n <= 0) return 0;
  // Toleransi kecil agar galat floating point (mis. 1500.0000000002) tidak naik satu kelipatan.
  return Math.ceil(n / KELIPATAN_HARGA - 1e-9) * KELIPATAN_HARGA;
}

export class GalatSatuan extends Error {
  constructor(
    readonly namaBahan: string,
    readonly satuanBeli: Satuan,
    readonly satuanPakai: Satuan,
  ) {
    super(`Satuan "${satuanPakai}" tidak bisa dikonversi ke "${satuanBeli}" untuk ${namaBahan}`);
    this.name = 'GalatSatuan';
  }
}

export type MasukanHPP = Pick<
  PerhitunganHPP,
  | 'hasilPerBatch'
  | 'bahan'
  | 'tenagaKerja'
  | 'overhead'
  | 'kemasanPerUnit'
  | 'penyusutan'
  | 'markup'
>;

export interface HasilHPP {
  rincianBahan: Array<{ nama: string; biaya: number }>;
  biayaBahan: number;
  tenagaKerja: number;
  overhead: number;
  kemasanBatch: number;
  penyusutanBatch: number;
  totalBiayaBatch: number;
  /** Pecahan penuh, dipakai untuk semua perhitungan lanjutan. */
  hppPerUnit: number;
  /** `Math.round(hppPerUnit)`, hanya untuk tampilan. */
  hppTampil: number;
  hargaSaran: number;
}

function wajibPositif(nama: string, n: number): void {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${nama} harus lebih dari 0`);
}

/**
 * Menghitung HPP per unit dan harga saran.
 * Melempar `GalatSatuan` bila satuan pakai tidak cocok dengan satuan beli,
 * dan `RangeError` bila pembagi bernilai 0 atau negatif.
 */
export function hitungHPP(m: MasukanHPP): HasilHPP {
  wajibPositif('Hasil per batch', m.hasilPerBatch);

  const rincianBahan = m.bahan.map((b) => {
    wajibPositif(`Jumlah beli ${b.nama}`, b.jumlahBeli);
    const pakai = konversiSatuan(b.jumlahPakai, b.satuanPakai, b.satuanBeli);
    if (pakai === null) throw new GalatSatuan(b.nama, b.satuanBeli, b.satuanPakai);
    return { nama: b.nama, biaya: (b.hargaBeli * pakai) / b.jumlahBeli };
  });

  const penyusutanBatch = m.penyusutan.reduce((jumlah, p) => {
    wajibPositif(`Umur ${p.nama}`, p.umurBulan);
    wajibPositif(`Batch per bulan ${p.nama}`, p.batchPerBulan);
    return jumlah + p.hargaAlat / p.umurBulan / p.batchPerBulan;
  }, 0);

  const biayaBahan = rincianBahan.reduce((jumlah, b) => jumlah + b.biaya, 0);
  const kemasanBatch = m.kemasanPerUnit * m.hasilPerBatch;
  const totalBiayaBatch = biayaBahan + m.tenagaKerja + m.overhead + kemasanBatch + penyusutanBatch;
  const hppPerUnit = totalBiayaBatch / m.hasilPerBatch;

  return {
    rincianBahan,
    biayaBahan,
    tenagaKerja: m.tenagaKerja,
    overhead: m.overhead,
    kemasanBatch,
    penyusutanBatch,
    totalBiayaBatch,
    hppPerUnit,
    hppTampil: Math.round(hppPerUnit),
    hargaSaran: hargaSaran(hppPerUnit, m.markup),
  };
}

/** `ceilKe500(hppPerUnit × (1 + markup))`, memakai HPP penuh. */
export function hargaSaran(hppPerUnit: number, markup: number): number {
  return ceilKe500(hppPerUnit * (1 + markup));
}

export interface PenilaianHarga {
  status: StatusHarga;
  /** `(harga − hpp) / hpp`; `null` bila HPP 0. */
  markupSekarang: number | null;
}

/**
 * Status harga jual sekarang: `rugi` bila di bawah HPP, `tipis` bila markup < `markupTipis`,
 * selain itu `cukup`.
 */
export function nilaiHarga(
  hargaSekarang: number,
  hppPerUnit: number,
  markupTipis: number = MARKUP_TIPIS,
): PenilaianHarga {
  if (hppPerUnit <= 0) return { status: 'cukup', markupSekarang: null };
  const markupSekarang = (hargaSekarang - hppPerUnit) / hppPerUnit;
  if (hargaSekarang < hppPerUnit) return { status: 'rugi', markupSekarang };
  if (markupSekarang < markupTipis) return { status: 'tipis', markupSekarang };
  return { status: 'cukup', markupSekarang };
}

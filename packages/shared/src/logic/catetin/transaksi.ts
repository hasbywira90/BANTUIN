/**
 * Perhitungan total transaksi (SDD 7.2).
 */
import { parseRupiah } from './rupiah.js';

export interface MasukanTotal {
  /** Jumlah barang, > 0. Boleh pecahan (mis. 1,5 kg). */
  jumlah: number;
  /** Harga per satuan dalam rupiah, bila disebut. */
  hargaSatuan: number | null;
  /** Total yang disebut langsung oleh pengguna, bila ada. */
  totalLangsung?: number | null;
}

export interface HasilTotal {
  total: number;
  /** `null` bila hanya total yang disebut dan tidak habis dibagi jumlah. */
  hargaSatuan: number | null;
}

const uangValid = (n: number | null | undefined): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0;

/**
 * - Bila `hargaSatuan` ada: `total = jumlah × hargaSatuan` (dibulatkan ke rupiah).
 * - Bila hanya total langsung: total itu dipakai, dan `hargaSatuan = total / jumlah`
 *   hanya jika habis dibagi.
 * - Selain itu `null` (baris perlu diperbaiki pengguna).
 */
export function hitungTotal({
  jumlah,
  hargaSatuan,
  totalLangsung,
}: MasukanTotal): HasilTotal | null {
  if (!Number.isFinite(jumlah) || jumlah <= 0) return null;

  if (uangValid(hargaSatuan)) {
    return { total: Math.round(jumlah * hargaSatuan), hargaSatuan };
  }
  if (uangValid(totalLangsung)) {
    const bagi = totalLangsung / jumlah;
    return { total: totalLangsung, hargaSatuan: Number.isInteger(bagi) ? bagi : null };
  }
  return null;
}

export interface MasukanTotalTeks {
  jumlah: number;
  hargaSatuanTeks: string | null;
  totalTeks: string | null;
}

/**
 * Menghitung total dari teks harga mentah hasil AI (`ParseRes`), memakai `parseRupiah`.
 * Mengembalikan `null` bila teks harga tidak terbaca.
 */
export function hitungTotalDariTeks({
  jumlah,
  hargaSatuanTeks,
  totalTeks,
}: MasukanTotalTeks): HasilTotal | null {
  const hargaSatuan = hargaSatuanTeks === null ? null : parseRupiah(hargaSatuanTeks);
  const totalLangsung = totalTeks === null ? null : parseRupiah(totalTeks);
  return hitungTotal({ jumlah, hargaSatuan, totalLangsung });
}

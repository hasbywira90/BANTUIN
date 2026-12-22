/**
 * Promo Aman (PRD RAM-09): batas diskon yang masih menyisakan untung, dihitung dari HPP.
 * AI tidak pernah menghitung angka ini; AI hanya menulis teks dengan angka yang diberikan.
 */
import type { StatusHarga } from '../../schemas/catetin/data.js';
import { MARKUP_TIPIS, nilaiHarga } from '../catetin/hpp.js';

/** Pilihan diskon naik per 5%. */
export const LANGKAH_DISKON = 5;
/** Diskon di atas ini tidak ditawarkan walau HPP masih memungkinkan. */
export const DISKON_MAKS_DITAWARKAN = 50;
/** Harga promo dibulatkan ke atas ke kelipatan ini (berpihak ke penjual). */
export const KELIPATAN_HARGA_PROMO = 100;

/** Harga setelah diskon persen, dibulatkan ke atas ke kelipatan Rp100. */
export function hargaSetelahDiskon(hargaJual: number, diskonPersen: number): number {
  const mentah = (hargaJual * (100 - diskonPersen)) / 100;
  return Math.ceil(mentah / KELIPATAN_HARGA_PROMO - 1e-9) * KELIPATAN_HARGA_PROMO;
}

export interface BatasPromo {
  hppPerUnit: number;
  /** Harga terendah yang masih menyisakan untung minimal `markupTipis` (dibulatkan ke atas). */
  hargaAmanMin: number;
  /** Kelipatan 5% terbesar yang harganya masih ≥ batas aman; 0 bila tidak ada ruang. */
  diskonMaksPersen: number;
}

/** Batas diskon aman. `null` bila HPP atau harga jual belum ada. */
export function batasPromo(
  hargaJual: number,
  hppPerUnit: number,
  markupTipis: number = MARKUP_TIPIS,
): BatasPromo | null {
  if (!(hargaJual > 0) || !(hppPerUnit > 0)) return null;
  const batasAman = hppPerUnit * (1 + markupTipis);
  let diskonMaksPersen = 0;
  for (let d = LANGKAH_DISKON; d <= DISKON_MAKS_DITAWARKAN; d += LANGKAH_DISKON) {
    if (hargaSetelahDiskon(hargaJual, d) >= batasAman - 1e-9) diskonMaksPersen = d;
    else break;
  }
  return { hppPerUnit, hargaAmanMin: Math.ceil(batasAman - 1e-9), diskonMaksPersen };
}

export interface NilaiPromo {
  diskonPersen: number;
  hargaPromo: number;
  /** Untung per unit pada harga promo (pecahan penuh; bisa negatif). */
  untungPerUnit: number;
  status: StatusHarga;
}

/** Status satu pilihan diskon: `rugi` di bawah HPP, `tipis` di bawah batas aman, `cukup` selain itu. */
export function nilaiPromo(
  hargaJual: number,
  hppPerUnit: number,
  diskonPersen: number,
): NilaiPromo {
  const hargaPromo = hargaSetelahDiskon(hargaJual, diskonPersen);
  return {
    diskonPersen,
    hargaPromo,
    untungPerUnit: hargaPromo - hppPerUnit,
    status: nilaiHarga(hargaPromo, hppPerUnit).status,
  };
}

/** Chip diskon yang ditawarkan: 5%, 10%, … sampai batas aman, maksimal `maks` pilihan terkecil. */
export function pilihanDiskon(batas: BatasPromo | null, maks = 4): number[] {
  if (!batas || batas.diskonMaksPersen === 0) return [];
  const semua: number[] = [];
  for (let d = LANGKAH_DISKON; d <= batas.diskonMaksPersen; d += LANGKAH_DISKON) semua.push(d);
  return semua.slice(0, maks);
}

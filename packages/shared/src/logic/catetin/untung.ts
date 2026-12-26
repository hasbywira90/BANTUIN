/**
 * Perkiraan untung jualan dari HPP (SDD 7.2, PRD CAT-07). Berbeda dari selisih kas di
 * `laporan.ts`: modal dihitung per barang terjual, jadi belanja stok tidak membuat untung
 * tampak minus.
 */
import type { PenjualanItem } from './tutup-toko.js';

export interface PerkiraanUntung {
  /** Σ untung item ber-HPP (pecahan penuh); `null` bila belum ada satu pun yang ber-HPP. */
  untung: number | null;
  /** Item terjual yang untungnya ikut dihitung. */
  dihitung: string[];
  /** Item terjual yang belum punya HPP, jadi tidak ikut dihitung. Urut pemasukan terbesar. */
  tanpaHpp: string[];
}

export function perkiraanUntung(rekap: readonly PenjualanItem[]): PerkiraanUntung {
  const ada = rekap.filter((p) => p.untung !== null);
  return {
    untung: ada.length === 0 ? null : ada.reduce((n, p) => n + p.untung!, 0),
    dihitung: ada.map((p) => p.item),
    tanpaHpp: rekap.filter((p) => p.untung === null).map((p) => p.item),
  };
}

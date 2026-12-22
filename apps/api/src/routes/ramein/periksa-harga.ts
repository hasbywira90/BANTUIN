/**
 * Pemeriksaan angka harga di konten Ramein (PRD RAM-09, Promo Aman): AI tidak boleh mengarang
 * harga atau diskon. Angka ≥ Rp1.000 harus harga jual atau harga promo; angka persen harus
 * diskon promo.
 */
import type { ContentReq, ContentRes } from '@bantuin/shared';
import { angkaAsing, nilaiToken } from '../../ai/periksa-angka.js';
import { teksKonten } from './kata-terlarang.js';

/** Angka di bawah ini dianggap jumlah (mis. "2 bungkus"), bukan harga. */
export const AMBANG_HARGA = 1_000;
const POLA_PERSEN = /(\d+(?:[.,]\d+)?)\s*(?:%|persen)/giu;

export interface AngkaKeliru {
  harga: number[];
  diskon: number[];
}

export function angkaKeliru(res: ContentRes, req: ContentReq): AngkaKeliru {
  const teks = teksKonten(res).join('\n');
  const tanpaPersen = teks.replace(POLA_PERSEN, ' ');
  const bolehHarga = [req.produk.hargaJual, ...(req.promo ? [req.promo.hargaPromo] : [])];
  const harga = angkaAsing(tanpaPersen, bolehHarga).filter((n) => n >= AMBANG_HARGA);
  const diskon = [...teks.matchAll(POLA_PERSEN)]
    .map((m) => nilaiToken(m[1]!))
    .filter((n) => n !== req.promo?.diskonPersen);
  return { harga: [...new Set(harga)], diskon: [...new Set(diskon)] };
}

export function pesanAngkaKeliru(k: AngkaKeliru): string | null {
  const bagian = [
    k.harga.length > 0 ? `harga ${k.harga.join(', ')} tidak ada di masukan` : '',
    k.diskon.length > 0 ? `diskon ${k.diskon.join(', ')}% tidak ada di masukan` : '',
  ].filter(Boolean);
  return bagian.length > 0 ? bagian.join('; ') : null;
}

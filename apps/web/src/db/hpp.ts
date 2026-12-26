/** HPP terakhir per produk, dipakai Promo Aman (RAM-09) dan Tutup Toko (CAT-12). */
import { normalisasiItem } from '@bantuin/shared';
import { db } from './db.js';

export interface HppProduk {
  produkId: string;
  nama: string;
  hargaJual: number | null;
  hppPerUnit: number;
}

/** Peta `normalisasiItem(nama produk)` → HPP perhitungan terbaru. Produk tanpa HPP tidak masuk. */
export async function hppPerNama(): Promise<Map<string, HppProduk>> {
  const [produk, hpp] = await Promise.all([
    db.produk.toArray(),
    db.hpp.orderBy('dibuatPada').toArray(),
  ]);
  const terbaru = new Map<string, number>();
  for (const h of hpp) terbaru.set(h.produkId, h.hppPerUnit); // urut naik: yang terakhir menang
  const hasil = new Map<string, HppProduk>();
  for (const p of produk) {
    const hppPerUnit = terbaru.get(p.id);
    if (hppPerUnit === undefined) continue;
    hasil.set(normalisasiItem(p.nama), {
      produkId: p.id,
      nama: p.nama,
      hargaJual: p.hargaJual,
      hppPerUnit,
    });
  }
  return hasil;
}

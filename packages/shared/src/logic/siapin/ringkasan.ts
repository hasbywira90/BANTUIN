/** Angka Ringkasan Usaha dari data Catetin (SDD 10.4). AI hanya merangkai narasi dari angka ini. */
import type { Transaksi } from '../../schemas/catetin/data.js';
import { normalisasiItem } from '../catetin/laporan.js';

export const JUMLAH_PRODUK_UTAMA = 5;

export interface AngkaRingkasan {
  /** Rata-rata pemasukan per bulan tercatat, dibulatkan ke rupiah. */
  rataRataPemasukanBulanan: number;
  /** Jumlah bulan kalender yang memiliki pemasukan usaha. */
  jumlahBulanTercatat: number;
  totalPemasukan: number;
  /** Produk dengan pemasukan terbesar, maks 5. */
  produkUtama: string[];
}

type TransaksiRingkasan = Pick<Transaksi, 'tanggal' | 'tipe' | 'item' | 'total' | 'pribadi'>;

/** Hanya pemasukan usaha (bukan pribadi) yang dihitung. */
export function ringkasUsaha(transaksi: readonly TransaksiRingkasan[]): AngkaRingkasan {
  const masuk = transaksi.filter((t) => t.tipe === 'masuk' && !t.pribadi);
  const bulan = new Set(masuk.map((t) => t.tanggal.slice(0, 7)));
  const totalPemasukan = masuk.reduce((s, t) => s + t.total, 0);
  const perProduk = new Map<string, { nama: string; total: number }>();
  for (const t of masuk) {
    const kunci = normalisasiItem(t.item);
    const ada = perProduk.get(kunci);
    if (ada) ada.total += t.total;
    else perProduk.set(kunci, { nama: t.item.trim(), total: t.total });
  }
  const produkUtama = [...perProduk.values()]
    .sort((a, b) => b.total - a.total || a.nama.localeCompare(b.nama, 'id'))
    .slice(0, JUMLAH_PRODUK_UTAMA)
    .map((p) => p.nama.slice(0, 80));
  return {
    rataRataPemasukanBulanan: bulan.size === 0 ? 0 : Math.round(totalPemasukan / bulan.size),
    jumlahBulanTercatat: Math.min(bulan.size, 120),
    totalPemasukan,
    produkUtama,
  };
}

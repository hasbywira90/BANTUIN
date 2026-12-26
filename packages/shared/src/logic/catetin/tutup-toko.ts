/**
 * Tutup Toko (PRD CAT-12): rekap penjualan satu hari dan pemilihan produk andalan untuk promo
 * besok. Semua angka dihitung di sini, bukan oleh AI.
 */
import type { Transaksi } from '../../schemas/catetin/data.js';
import { normalisasiItem, type Rentang } from './laporan.js';

export type TransaksiRekap = Pick<
  Transaksi,
  'tanggal' | 'tipe' | 'item' | 'jumlah' | 'total' | 'kategori' | 'pribadi'
>;

export interface PenjualanItem {
  /** Nama seperti ditulis pertama kali dalam rentang. */
  item: string;
  jumlah: number;
  pemasukan: number;
  /** Rata-rata harga per unit dalam rentang (pemasukan / jumlah). */
  hargaRataRata: number;
  /** Untung kotor `pemasukan − HPP × jumlah`; `null` bila HPP produk belum dihitung. */
  untung: number | null;
}

/**
 * Penjualan per item dalam rentang (inklusif): hanya `masuk`, kategori `penjualan`, bukan pribadi.
 * `hppPerItem` dikunci dengan `normalisasiItem(nama)`. Urut: pemasukan terbesar dulu.
 */
export function rekapPenjualan(
  transaksi: readonly TransaksiRekap[],
  { mulai, selesai }: Rentang,
  hppPerItem: ReadonlyMap<string, number> = new Map(),
): PenjualanItem[] {
  const kelompok = new Map<string, { item: string; jumlah: number; pemasukan: number }>();
  for (const t of transaksi) {
    if (t.tanggal < mulai || t.tanggal > selesai) continue;
    if (t.tipe !== 'masuk' || t.pribadi || t.kategori !== 'penjualan') continue;
    const kunci = normalisasiItem(t.item);
    const k = kelompok.get(kunci) ?? { item: t.item.trim(), jumlah: 0, pemasukan: 0 };
    k.jumlah += t.jumlah;
    k.pemasukan += t.total;
    kelompok.set(kunci, k);
  }
  return [...kelompok]
    .map(([kunci, k]) => {
      const hpp = hppPerItem.get(kunci);
      return {
        ...k,
        hargaRataRata: k.pemasukan / k.jumlah,
        untung: hpp === undefined ? null : k.pemasukan - hpp * k.jumlah,
      };
    })
    .sort((a, b) => b.pemasukan - a.pemasukan || a.item.localeCompare(b.item, 'id'));
}

export type AlasanAndalan = 'untung' | 'laku';

export interface Andalan {
  produk: PenjualanItem;
  alasan: AlasanAndalan;
}

/**
 * Produk andalan untuk promo besok: untung terbesar bila ada produk ber-HPP dengan untung > 0;
 * selain itu yang paling banyak terjual (seri: pemasukan terbesar). `null` bila tidak ada penjualan.
 */
export function pilihAndalan(rekap: readonly PenjualanItem[]): Andalan | null {
  const beruntung = rekap.filter((p) => p.untung !== null && p.untung > 0);
  if (beruntung.length > 0) {
    const produk = beruntung.reduce((a, b) => (b.untung! > a.untung! ? b : a));
    return { produk, alasan: 'untung' };
  }
  if (rekap.length === 0) return null;
  const produk = rekap.reduce((a, b) =>
    b.jumlah > a.jumlah || (b.jumlah === a.jumlah && b.pemasukan > a.pemasukan) ? b : a,
  );
  return { produk, alasan: 'laku' };
}

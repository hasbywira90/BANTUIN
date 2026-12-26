/**
 * Temuan Cilin (PRD UMU-11): masalah usaha yang terbaca dari catatan, dihitung aturan di kode.
 * Dipakai sebagai saran di Beranda sebelum langkah rencana Cekin.
 */
import type { Produk } from '../../schemas/umum/data.js';
import { keNomorHari, tambahHari } from '../umum/tanggal.js';
import { nilaiHarga } from './hpp.js';
import { normalisasiItem, type Rentang } from './laporan.js';
import { rekapPenjualan, type TransaksiRekap } from './tutup-toko.js';

/** Penjualan 7 hari dibandingkan dengan 7 hari sebelumnya. */
export const HARI_BANDING = 7;
/** Minimal hari berisi penjualan di tiap sisi, agar lupa mencatat tidak dikira sepi. */
export const MIN_HARI_TERCATAT = 4;
/** Turun sebesar ini atau lebih baru dianggap masalah. */
export const AMBANG_TURUN = 0.2;

export type Temuan =
  | { jenis: 'harga_rugi' | 'harga_tipis'; item: string; harga: number; hppPerUnit: number }
  | { jenis: 'penjualan_turun'; persen: number; andalan: string }
  | { jenis: 'belum_hpp'; item: string };

export interface MasukanTemuan {
  transaksi: readonly TransaksiRekap[];
  /** Harga jual per produk; dikunci `normalisasiItem(nama)`. */
  hargaJual: ReadonlyMap<string, Produk['hargaJual']>;
  /** HPP per produk; dikunci `normalisasiItem(nama)`. */
  hppPerItem: ReadonlyMap<string, number>;
  hariIni: string;
}

const hariTercatat = (transaksi: readonly TransaksiRekap[], r: Rentang) =>
  new Set(
    transaksi
      .filter(
        (t) =>
          t.tipe === 'masuk' &&
          !t.pribadi &&
          t.kategori === 'penjualan' &&
          t.tanggal >= r.mulai &&
          t.tanggal <= r.selesai,
      )
      .map((t) => t.tanggal),
  ).size;

/** Temuan diurutkan dari yang paling mendesak; kosong bila tidak ada masalah yang terbaca. */
export function cariTemuan({ transaksi, hargaJual, hppPerItem, hariIni }: MasukanTemuan): Temuan[] {
  keNomorHari(hariIni); // validasi
  // Hari ini belum selesai, jadi perbandingan memakai 7 hari penuh sampai kemarin.
  const ini: Rentang = {
    mulai: tambahHari(hariIni, -HARI_BANDING),
    selesai: tambahHari(hariIni, -1),
  };
  const lalu: Rentang = {
    mulai: tambahHari(hariIni, -2 * HARI_BANDING),
    selesai: tambahHari(hariIni, -HARI_BANDING - 1),
  };
  const terjual = rekapPenjualan(transaksi, { mulai: ini.mulai, selesai: hariIni }, hppPerItem);

  const rugi: Temuan[] = [];
  const tipis: Temuan[] = [];
  for (const p of terjual) {
    const kunci = normalisasiItem(p.item);
    const hppPerUnit = hppPerItem.get(kunci);
    if (hppPerUnit === undefined) continue;
    const harga = hargaJual.get(kunci) ?? p.hargaRataRata;
    const { status } = nilaiHarga(harga, hppPerUnit);
    if (status === 'rugi') rugi.push({ jenis: 'harga_rugi', item: p.item, harga, hppPerUnit });
    if (status === 'tipis') tipis.push({ jenis: 'harga_tipis', item: p.item, harga, hppPerUnit });
  }

  const turun: Temuan[] = [];
  const cukupData =
    hariTercatat(transaksi, ini) >= MIN_HARI_TERCATAT &&
    hariTercatat(transaksi, lalu) >= MIN_HARI_TERCATAT;
  if (cukupData) {
    const jumlah = (r: Rentang) =>
      rekapPenjualan(transaksi, r).reduce((n, p) => n + p.pemasukan, 0);
    const sebelum = jumlah(lalu);
    const rasio = sebelum > 0 ? (sebelum - jumlah(ini)) / sebelum : 0;
    if (rasio >= AMBANG_TURUN) {
      turun.push({
        jenis: 'penjualan_turun',
        persen: Math.round(rasio * 100),
        andalan: terjual[0]!.item,
      });
    }
  }

  // Cukup produk dengan pemasukan terbesar; sisanya menyusul setelah yang ini dihitung.
  const teratas = terjual[0];
  const belum: Temuan[] =
    teratas && teratas.untung === null ? [{ jenis: 'belum_hpp', item: teratas.item }] : [];

  return [...rugi, ...turun, ...tipis, ...belum];
}

/**
 * Draf transaksi sebelum disimpan (pola "konfirmasi sebelum simpan", DESIGN 6.1).
 * Angka dihitung fungsi shared; AI hanya memberi teks harga mentah (ADR-003).
 */
import {
  hitungTotal,
  hitungTotalDariTeks,
  type KategoriTransaksi,
  type TipeTransaksi,
  type Transaksi,
  type TransaksiTerurai,
} from '@bantuin/shared';
import { buatId, waktuIso } from '../../lib/waktu.js';

export interface DrafTransaksi {
  kunci: string;
  tipe: TipeTransaksi;
  item: string;
  jumlah: number | null;
  hargaSatuan: number | null;
  /** Total yang diisi langsung bila harga satuan tidak ada. */
  totalLangsung: number | null;
  kategori: KategoriTransaksi;
  tanggal: string;
  pribadi: boolean;
  /** Baris yang perlu dicek pengguna ("Cek dulu ya"). */
  ragu: boolean;
}

export const LABEL_KATEGORI: Record<KategoriTransaksi, string> = {
  penjualan: 'Penjualan',
  bahan: 'Bahan',
  kemasan: 'Kemasan',
  operasional: 'Operasional',
  tenaga_kerja: 'Tenaga kerja',
  lainnya: 'Lainnya',
};

export function drafKosong(tanggal: string): DrafTransaksi {
  return {
    kunci: buatId(),
    tipe: 'masuk',
    item: '',
    jumlah: 1,
    hargaSatuan: null,
    totalLangsung: null,
    kategori: 'penjualan',
    tanggal,
    pribadi: false,
    ragu: false,
  };
}

/** Dari hasil AI: teks harga diubah ke angka oleh `parseRupiah` (lewat `hitungTotalDariTeks`). */
export function drafDariTerurai(t: TransaksiTerurai): DrafTransaksi {
  const hasil = hitungTotalDariTeks(t);
  return {
    kunci: buatId(),
    tipe: t.tipe,
    item: t.item,
    jumlah: t.jumlah,
    hargaSatuan: hasil?.hargaSatuan ?? null,
    totalLangsung: hasil && hasil.hargaSatuan === null ? hasil.total : null,
    kategori: t.kategori,
    tanggal: t.tanggal,
    pribadi: t.pribadi,
    ragu: !t.yakin || hasil === null,
  };
}

export function drafDariTransaksi(t: Transaksi): DrafTransaksi {
  return {
    kunci: t.id,
    tipe: t.tipe,
    item: t.item,
    jumlah: t.jumlah,
    hargaSatuan: t.hargaSatuan,
    totalLangsung: t.hargaSatuan === null ? t.total : null,
    kategori: t.kategori,
    tanggal: t.tanggal,
    pribadi: t.pribadi,
    ragu: false,
  };
}

/** Total baris; `null` bila jumlah atau harga belum lengkap. */
export function totalDraf(d: DrafTransaksi): number | null {
  if (d.jumlah === null) return null;
  return (
    hitungTotal({ jumlah: d.jumlah, hargaSatuan: d.hargaSatuan, totalLangsung: d.totalLangsung })
      ?.total ?? null
  );
}

export interface GalatDraf {
  item?: string;
  jumlah?: string;
  harga?: string;
}

export function periksaDraf(d: DrafTransaksi): GalatDraf {
  const g: GalatDraf = {};
  if (!d.item.trim()) g.item = 'Nama barang belum diisi.';
  if (d.jumlah === null || !(d.jumlah > 0)) g.jumlah = 'Jumlah harus lebih dari 0.';
  else if (totalDraf(d) === null) g.harga = 'Isi harga satuan atau totalnya.';
  return g;
}

export const drafValid = (d: DrafTransaksi) => Object.keys(periksaDraf(d)).length === 0;

export function keTransaksi(
  d: DrafTransaksi,
  sumber: Transaksi['sumber'],
  teksAsli?: string,
  id: string = buatId(),
): Transaksi {
  const total = totalDraf(d);
  if (total === null || d.jumlah === null) throw new Error('Draf belum lengkap');
  return {
    id,
    tanggal: d.tanggal,
    tipe: d.tipe,
    item: d.item.trim(),
    jumlah: d.jumlah,
    hargaSatuan: d.hargaSatuan,
    total,
    kategori: d.kategori,
    pribadi: d.pribadi,
    sumber,
    ...(teksAsli ? { teksAsli: teksAsli.slice(0, 600) } : {}),
    dibuatPada: waktuIso(),
  };
}

/** Ringkasan masuk/keluar draf yang dihitung (pribadi tidak dihitung). */
export function ringkasDraf(daftar: readonly DrafTransaksi[]) {
  let masuk = 0;
  let keluar = 0;
  for (const d of daftar) {
    const t = totalDraf(d);
    if (t === null || d.pribadi) continue;
    if (d.tipe === 'masuk') masuk += t;
    else keluar += t;
  }
  return { masuk, keluar };
}

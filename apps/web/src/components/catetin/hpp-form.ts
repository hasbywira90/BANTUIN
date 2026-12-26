/**
 * Isian kalkulator HPP (DESIGN 8.5) dan pengubahnya ke masukan `hitungHPP` (SDD 7.3).
 * Semua angka dihitung fungsi shared; berkas ini hanya memeriksa isian.
 */
import {
  MARKUP_BAWAAN,
  konversiSatuan,
  type MasukanHPP,
  type PerhitunganHPP,
  type Produk,
  type Satuan,
} from '@bantuin/shared';
import { buatId } from '../../lib/waktu.js';

export interface IsianBahan {
  kunci: string;
  nama: string;
  hargaBeli: number | null;
  jumlahBeli: number | null;
  satuanBeli: Satuan;
  jumlahPakai: number | null;
  satuanPakai: Satuan;
}

export interface IsianAlat {
  kunci: string;
  nama: string;
  hargaAlat: number | null;
  umurBulan: number | null;
  batchPerBulan: number | null;
}

export interface IsianHPP {
  namaProduk: string;
  hasilPerBatch: number | null;
  bahan: IsianBahan[];
  tenagaKerja: number | null;
  overhead: number | null;
  kemasanPerUnit: number | null;
  alat: IsianAlat[];
  /** Persen, mis. 50. */
  markupPersen: number;
  hargaSekarang: number | null;
}

export const bahanKosong = (): IsianBahan => ({
  kunci: buatId(),
  nama: '',
  hargaBeli: null,
  jumlahBeli: null,
  satuanBeli: 'kg',
  jumlahPakai: null,
  satuanPakai: 'g',
});

export const alatKosong = (): IsianAlat => ({
  kunci: buatId(),
  nama: '',
  hargaAlat: null,
  umurBulan: null,
  batchPerBulan: null,
});

export const isianAwal = (): IsianHPP => ({
  namaProduk: '',
  hasilPerBatch: null,
  bahan: [bahanKosong()],
  tenagaKerja: null,
  overhead: null,
  kemasanPerUnit: null,
  alat: [],
  markupPersen: MARKUP_BAWAAN * 100,
  hargaSekarang: null,
});

/** Isian dari perhitungan yang pernah disimpan, agar pengguna tidak mengetik ulang bahannya. */
export function isianDariHpp(produk: Produk, h: PerhitunganHPP): IsianHPP {
  return {
    namaProduk: produk.nama,
    hasilPerBatch: h.hasilPerBatch,
    bahan: h.bahan.map((b) => ({ kunci: buatId(), ...b })),
    tenagaKerja: h.tenagaKerja,
    overhead: h.overhead,
    kemasanPerUnit: h.kemasanPerUnit,
    alat: h.penyusutan.map((a) => ({ kunci: buatId(), ...a })),
    markupPersen: Math.round(h.markup * 100),
    hargaSekarang: produk.hargaJual,
  };
}

export type GalatLangkah = Record<string, string>;

const positif = (n: number | null): n is number => n !== null && Number.isFinite(n) && n > 0;

export function periksaLangkah(langkah: number, s: IsianHPP): GalatLangkah {
  const g: GalatLangkah = {};
  if (langkah === 1) {
    if (!s.namaProduk.trim()) g.namaProduk = 'Nama produk belum diisi.';
    if (!positif(s.hasilPerBatch)) g.hasilPerBatch = 'Hasil per batch harus lebih dari 0.';
  }
  if (langkah === 2) {
    if (s.bahan.length === 0) g.bahan = 'Tambahkan minimal satu bahan.';
    for (const b of s.bahan) {
      if (!b.nama.trim()) g[`${b.kunci}.nama`] = 'Nama bahan belum diisi.';
      if (b.hargaBeli === null) g[`${b.kunci}.hargaBeli`] = 'Harga beli belum diisi.';
      if (!positif(b.jumlahBeli)) g[`${b.kunci}.jumlahBeli`] = 'Jumlah beli harus lebih dari 0.';
      if (b.jumlahPakai === null || b.jumlahPakai < 0) {
        g[`${b.kunci}.jumlahPakai`] = 'Jumlah dipakai belum diisi.';
      } else if (konversiSatuan(b.jumlahPakai, b.satuanPakai, b.satuanBeli) === null) {
        g[`${b.kunci}.jumlahPakai`] =
          `Satuan ${b.satuanPakai} tidak bisa diubah ke ${b.satuanBeli}. Samakan satuannya ya, Kak.`;
      }
    }
  }
  if (langkah === 3) {
    for (const a of s.alat) {
      if (!a.nama.trim()) g[`${a.kunci}.nama`] = 'Nama alat belum diisi.';
      if (a.hargaAlat === null) g[`${a.kunci}.hargaAlat`] = 'Harga alat belum diisi.';
      if (!positif(a.umurBulan)) g[`${a.kunci}.umurBulan`] = 'Umur alat harus lebih dari 0.';
      if (!positif(a.batchPerBulan))
        g[`${a.kunci}.batchPerBulan`] = 'Batch per bulan harus lebih dari 0.';
    }
  }
  return g;
}

/** Masukan `hitungHPP`; `null` bila langkah 1 sampai 3 belum lengkap. */
export function keMasukanHPP(s: IsianHPP): MasukanHPP | null {
  for (const l of [1, 2, 3]) if (Object.keys(periksaLangkah(l, s)).length > 0) return null;
  return {
    hasilPerBatch: s.hasilPerBatch!,
    bahan: s.bahan.map((b) => ({
      nama: b.nama.trim(),
      hargaBeli: b.hargaBeli!,
      jumlahBeli: b.jumlahBeli!,
      satuanBeli: b.satuanBeli,
      jumlahPakai: b.jumlahPakai!,
      satuanPakai: b.satuanPakai,
    })),
    tenagaKerja: s.tenagaKerja ?? 0,
    overhead: s.overhead ?? 0,
    kemasanPerUnit: s.kemasanPerUnit ?? 0,
    penyusutan: s.alat.map((a) => ({
      nama: a.nama.trim(),
      hargaAlat: a.hargaAlat!,
      umurBulan: a.umurBulan!,
      batchPerBulan: a.batchPerBulan!,
    })),
    markup: Math.max(0, s.markupPersen) / 100,
  };
}

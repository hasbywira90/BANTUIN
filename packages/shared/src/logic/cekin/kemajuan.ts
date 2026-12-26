/**
 * Kemajuan rencana 30 hari (DESIGN 8.2): minggu berjalan dan langkah yang terdeteksi selesai
 * dari data di perangkat. Langkah yang tidak bisa dideteksi (mis. RAM-A4) hanya dicentang manual.
 */
import type { Minggu } from '../../schemas/cekin/data.js';
import { keNomorHari } from '../umum/tanggal.js';
import { JUMLAH_MINGGU, type KodeAksi } from './aksi.js';

/** Syarat CAT-A1: banyaknya hari penjualan tercatat. */
export const HARI_CATAT_PENJUALAN = 7;

/** Fakta dari data lokal yang dipakai untuk mendeteksi aksi selesai. */
export interface FaktaKemajuan {
  /** Jumlah tanggal berbeda yang punya catatan penjualan usaha. */
  hariPenjualanTercatat: number;
  adaTransaksiChat: boolean;
  adaTransaksiPribadi: boolean;
  adaHpp: boolean;
  /** Ada produk ber-HPP yang harga jualnya sudah diisi (harga dibandingkan dengan HPP). */
  adaHargaDibandingkan: boolean;
  laporanMingguanDibuka: boolean;
  konten: { deskripsi: boolean; caption: boolean; wa: boolean; kalender: boolean };
  checklist: { nib: boolean; pirtAtauHalal: boolean };
  ringkasanUsahaDisimpan: boolean;
  terpasang: boolean;
  eksporPernah: boolean;
}

/**
 * Aksi katalog yang terdeteksi selesai. CAT-A1 ("selama 7 hari") baru selesai setelah penjualan
 * tercatat di 7 tanggal berbeda.
 */
export function aksiTerdeteksi(f: FaktaKemajuan): Set<KodeAksi> {
  const hasil = new Set<KodeAksi>();
  const tandai = (kode: KodeAksi, syarat: boolean) => {
    if (syarat) hasil.add(kode);
  };
  tandai('RAM-A1', f.konten.deskripsi && f.konten.caption);
  tandai('RAM-A2', f.konten.wa);
  tandai('RAM-A3', f.konten.kalender);
  tandai('CAT-A1', f.hariPenjualanTercatat >= HARI_CATAT_PENJUALAN);
  tandai('CAT-A2', f.adaTransaksiPribadi);
  tandai('CAT-A3', f.adaHpp);
  tandai('CAT-A4', f.adaHargaDibandingkan);
  tandai('CAT-A5', f.laporanMingguanDibuka);
  tandai('SIA-A1', f.checklist.nib);
  tandai('SIA-A2', f.checklist.pirtAtauHalal);
  tandai('SIA-A3', f.ringkasanUsahaDisimpan);
  tandai('DIG-A1', f.terpasang);
  tandai('DIG-A2', f.adaTransaksiChat);
  tandai('DIG-A3', f.eksporPernah);
  return hasil;
}

/** Minggu ke berapa (1–4) dari rencana yang dibuat pada `mulai`; setelah 4 minggu tetap 4. */
export function mingguBerjalan(mulai: string, hariIni: string): Minggu {
  const selisih = Math.max(0, keNomorHari(hariIni) - keNomorHari(mulai));
  return Math.min(JUMLAH_MINGGU, Math.floor(selisih / 7) + 1) as Minggu;
}

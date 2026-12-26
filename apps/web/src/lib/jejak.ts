/**
 * Jejak kecil di perangkat untuk mendeteksi langkah rencana yang tidak meninggalkan data
 * di IndexedDB (mis. laporan mingguan dibuka). Hanya penanda waktu, tanpa isi.
 */
export const JEJAK = {
  laporanMingguanDibuka: 'bantuin:laporanMingguanDibuka',
  ringkasanUsahaDisimpan: 'bantuin:ringkasanUsahaDisimpan',
} as const;

export type NamaJejak = keyof typeof JEJAK;

export function tandaiJejak(nama: NamaJejak) {
  localStorage.setItem(JEJAK[nama], new Date().toISOString());
}

export function adaJejak(nama: NamaJejak): boolean {
  return localStorage.getItem(JEJAK[nama]) !== null;
}

const KUNCI_EKSPOR_TERAKHIR = 'bantuin:eksporTerakhir';

export function tandaiEkspor(waktu: string) {
  localStorage.setItem(KUNCI_EKSPOR_TERAKHIR, waktu);
}

export const eksporTerakhir = () => localStorage.getItem(KUNCI_EKSPOR_TERAKHIR);

const KUNCI_TUTUP_TOKO = 'bantuin:tutupToko';

/** Tutup Toko (CAT-12): tanggal terakhir pengguna menutup toko. Hanya tanggal, tanpa isi. */
export function tandaiTutupToko(tanggal: string) {
  localStorage.setItem(KUNCI_TUTUP_TOKO, tanggal);
}

export function sudahTutupToko(tanggal: string): boolean {
  return localStorage.getItem(KUNCI_TUTUP_TOKO) === tanggal;
}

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

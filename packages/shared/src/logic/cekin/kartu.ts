/** Alasan singkat Kartu Kondisi Usaha (PRD CEK-03). Disusun kode dari jawaban, bukan dari AI. */
import type { Area, JawabanCekin, Skor } from '../../schemas/cekin/data.js';
import { skorKanal, URUTAN_AREA } from './cekin.js';

const KANAL: Record<Skor, string> = {
  0: 'Sudah jualan di beberapa kanal online',
  1: 'Baru jualan lewat satu kanal online',
  2: 'Belum ada kanal jualan online',
};
const PROMOSI: Record<Skor, string> = {
  0: 'promosi rutin tiap minggu.',
  1: 'promosi masih kadang-kadang.',
  2: 'promosi hampir tidak pernah.',
};
const CATAT: Record<Skor, string> = {
  0: 'Rutin mencatat keuangan',
  1: 'Mencatat keuangan kadang-kadang',
  2: 'Belum mencatat keuangan',
};
const UNTUNG: Record<Skor, string> = {
  0: 'sudah menghitung HPP.',
  1: 'untung per produk masih kira-kira.',
  2: 'untung per produk belum diketahui.',
};
const NIB: Record<Skor, string> = {
  0: 'Sudah punya NIB.',
  1: 'Belum punya NIB, tapi sudah tahu caranya.',
  2: 'Belum punya NIB dan belum tahu caranya.',
};
const PONSEL: Record<Skor, string> = {
  0: 'Sudah nyaman memakai aplikasi di ponsel.',
  1: 'Sudah bisa memakai fitur dasar ponsel.',
  2: 'Masih perlu dibantu memakai aplikasi di ponsel.',
};

/** Satu kalimat alasan per area, deterministik dari jawaban. */
export function alasanArea(j: JawabanCekin, area: Area): string {
  switch (area) {
    case 'pemasaran':
      return `${KANAL[skorKanal(j.kanalJual)]}, ${PROMOSI[j.rutinPromosi]}`;
    case 'keuangan':
      return `${CATAT[j.pencatatan]}, ${UNTUNG[j.tahuUntung]}`;
    case 'legalitas':
      return NIB[j.nib];
    case 'digital':
      return PONSEL[j.nyamanPonsel];
  }
}

export function alasanSemuaArea(j: JawabanCekin): Record<Area, string> {
  return Object.fromEntries(URUTAN_AREA.map((a) => [a, alasanArea(j, a)])) as Record<Area, string>;
}

/**
 * Mesin aturan Cekin (SDD 7.4, PRD CEK-02, ADR-014).
 * Deterministik: jawaban yang sama selalu menghasilkan status dan urutan yang sama.
 */
import type { Kanal } from '../../schemas/umum/dasar.js';
import type { Area, JawabanCekin, Skor, StatusArea } from '../../schemas/cekin/data.js';

/** Urutan pemecah seri yang tetap. */
export const URUTAN_AREA: readonly Area[] = ['pemasaran', 'keuangan', 'legalitas', 'digital'];

export const SKOR_MAKSIMAL: Readonly<Record<Area, number>> = {
  pemasaran: 4,
  keuangan: 4,
  legalitas: 2,
  digital: 2,
};

export const KANAL_ONLINE: readonly Kanal[] = ['wa', 'medsos', 'marketplace'];

const PERINGKAT_STATUS: Readonly<Record<StatusArea, number>> = {
  prioritas: 0,
  perlu_perhatian: 1,
  aman: 2,
};

/** Q2: ≥ 2 kanal online → 0, 1 kanal online → 1, tanpa kanal online → 2. */
export function skorKanal(kanal: readonly Kanal[]): Skor {
  const online = new Set(kanal.filter((k) => KANAL_ONLINE.includes(k))).size;
  return online >= 2 ? 0 : online === 1 ? 1 : 2;
}

export function hitungSkorArea(j: JawabanCekin): Record<Area, number> {
  return {
    pemasaran: skorKanal(j.kanalJual) + j.rutinPromosi,
    keuangan: j.pencatatan + j.tahuUntung,
    legalitas: j.nib,
    digital: j.nyamanPonsel,
  };
}

/** ≤ 25% aman, ≤ 50% perlu perhatian, > 50% prioritas. */
export function statusDariRasio(rasio: number): StatusArea {
  if (rasio <= 0.25) return 'aman';
  if (rasio <= 0.5) return 'perlu_perhatian';
  return 'prioritas';
}

export function hitungStatusArea(j: JawabanCekin): Record<Area, StatusArea> {
  const skor = hitungSkorArea(j);
  return {
    pemasaran: statusDariRasio(skor.pemasaran / SKOR_MAKSIMAL.pemasaran),
    keuangan: statusDariRasio(skor.keuangan / SKOR_MAKSIMAL.keuangan),
    legalitas: statusDariRasio(skor.legalitas / SKOR_MAKSIMAL.legalitas),
    digital: statusDariRasio(skor.digital / SKOR_MAKSIMAL.digital),
  };
}

/** Prioritas dulu, lalu perlu perhatian, lalu aman; seri dipecah oleh `URUTAN_AREA`. */
export function urutanFokus(status: Readonly<Record<Area, StatusArea>>): Area[] {
  return [...URUTAN_AREA].sort(
    (a, b) =>
      PERINGKAT_STATUS[status[a]] - PERINGKAT_STATUS[status[b]] ||
      URUTAN_AREA.indexOf(a) - URUTAN_AREA.indexOf(b),
  );
}

export interface HasilNilaiCekin {
  skor: Record<Area, number>;
  status: Record<Area, StatusArea>;
  urutanFokus: Area[];
}

/** Skor → status 4 area → urutan fokus. */
export function nilaiCekin(j: JawabanCekin): HasilNilaiCekin {
  const status = hitungStatusArea(j);
  return { skor: hitungSkorArea(j), status, urutanFokus: urutanFokus(status) };
}

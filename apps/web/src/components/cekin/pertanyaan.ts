/** Tujuh pertanyaan Cekin (SDD 7.4, ADR-014). Skor 0 baik, 1 sedang, 2 perlu dibenahi. */
import {
  JENIS_USAHA,
  KANAL,
  type JawabanCekin,
  type JenisUsaha,
  type Kanal,
  type Skor,
} from '@bantuin/shared';
import { LABEL_JENIS_USAHA, LABEL_KANAL } from '../../lib/label.js';

export type KunciSkor = 'rutinPromosi' | 'pencatatan' | 'tahuUntung' | 'nib' | 'nyamanPonsel';

export type Pertanyaan =
  | { kunci: 'jenisUsaha'; teks: string; jenis: 'satu'; pilihan: Pilihan<JenisUsaha>[] }
  | { kunci: 'kanalJual'; teks: string; jenis: 'banyak'; pilihan: Pilihan<Kanal>[] }
  | { kunci: KunciSkor; teks: string; jenis: 'satu'; pilihan: Pilihan<Skor>[] };

export interface Pilihan<T> {
  nilai: T;
  label: string;
}

const skor = (baik: string, sedang: string, buruk: string): Pilihan<Skor>[] => [
  { nilai: 0, label: baik },
  { nilai: 1, label: sedang },
  { nilai: 2, label: buruk },
];

export const PERTANYAAN: readonly Pertanyaan[] = [
  {
    kunci: 'jenisUsaha',
    teks: 'Usaha Kakak bergerak di bidang apa?',
    jenis: 'satu',
    pilihan: JENIS_USAHA.map((nilai) => ({ nilai, label: LABEL_JENIS_USAHA[nilai] })),
  },
  {
    kunci: 'kanalJual',
    teks: 'Di mana saja Kakak jualan? Boleh pilih lebih dari satu.',
    jenis: 'banyak',
    pilihan: KANAL.map((nilai) => ({ nilai, label: LABEL_KANAL[nilai] })),
  },
  {
    kunci: 'rutinPromosi',
    teks: 'Seberapa rutin Kakak promosi atau posting?',
    jenis: 'satu',
    pilihan: skor('Tiap minggu', 'Kadang-kadang', 'Hampir tidak pernah'),
  },
  {
    kunci: 'pencatatan',
    teks: 'Kakak mencatat uang masuk dan keluar usaha?',
    jenis: 'satu',
    pilihan: skor('Rutin', 'Kadang-kadang', 'Tidak mencatat'),
  },
  {
    kunci: 'tahuUntung',
    teks: 'Kakak tahu untung per produk?',
    jenis: 'satu',
    pilihan: skor('Sudah hitung HPP', 'Kira-kira saja', 'Belum tahu'),
  },
  {
    kunci: 'nib',
    teks: 'Usaha Kakak sudah punya NIB?',
    jenis: 'satu',
    pilihan: skor('Sudah punya', 'Belum, tapi tahu caranya', 'Belum tahu caranya'),
  },
  {
    kunci: 'nyamanPonsel',
    teks: 'Seberapa nyaman Kakak memakai aplikasi di ponsel?',
    jenis: 'satu',
    pilihan: skor('Nyaman', 'Bisa yang dasar', 'Perlu dibantu'),
  },
];

/** Jawaban yang sedang diisi; `null` berarti belum dijawab. */
export type IsianCekin = { [K in keyof JawabanCekin]: JawabanCekin[K] | null };

export const isianKosong = (): IsianCekin => ({
  jenisUsaha: null,
  kanalJual: null,
  rutinPromosi: null,
  pencatatan: null,
  tahuUntung: null,
  nib: null,
  nyamanPonsel: null,
});

export function sudahDijawab(isian: IsianCekin, p: Pertanyaan): boolean {
  const nilai = isian[p.kunci];
  return Array.isArray(nilai) ? nilai.length > 0 : nilai !== null;
}

export function keJawaban(isian: IsianCekin): JawabanCekin | null {
  const { jenisUsaha, kanalJual, rutinPromosi, pencatatan, tahuUntung, nib, nyamanPonsel } = isian;
  if (
    jenisUsaha === null ||
    kanalJual === null ||
    kanalJual.length === 0 ||
    rutinPromosi === null ||
    pencatatan === null ||
    tahuUntung === null ||
    nib === null ||
    nyamanPonsel === null
  ) {
    return null;
  }
  return { jenisUsaha, kanalJual, rutinPromosi, pencatatan, tahuUntung, nib, nyamanPonsel };
}

/** Teks jawaban untuk ditampilkan (mis. pada konfirmasi hasil tafsir). */
export function teksJawaban(p: Pertanyaan, isian: IsianCekin): string | null {
  const nilai = isian[p.kunci];
  if (nilai === null) return null;
  if (Array.isArray(nilai)) {
    if (nilai.length === 0) return null;
    return nilai.map((k) => LABEL_KANAL[k]).join(', ');
  }
  return (p.pilihan as Pilihan<unknown>[]).find((x) => x.nilai === nilai)?.label ?? null;
}

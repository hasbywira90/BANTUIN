/**
 * Letak dan warna toko, dipakai kedua adegan supaya isinya setara.
 * Satuan kira-kira setengah meter: x ke kanan depan, y ke kiri depan, z ke atas.
 */
import type { StatusArea } from '@bantuin/shared';
import type { ObjekId } from './keadaan.js';

export type Titik = readonly [x: number, y: number, z: number];

export interface Objek {
  id: ObjekId;
  /** Nama modul di aplikasi. */
  nama: string;
  /** Nama bendanya di toko. */
  benda: string;
  ke: string;
  /** Pusat benda untuk kamera. */
  pusat: Titik;
  /** Ujung ekor penanda. */
  penanda: Titik;
}

/** Urutan tombol dan urutan Tab. */
export const OBJEK: readonly Objek[] = [
  {
    id: 'catetin',
    nama: 'Catetin',
    benda: 'Meja kasir',
    ke: '/app/catetin',
    pusat: [3, 2.9, 1.1],
    penanda: [2.35, 2.4, 1.3],
  },
  {
    id: 'cekin',
    nama: 'Cekin',
    benda: 'Papan kondisi usaha',
    ke: '/app/cekin',
    pusat: [0, 2.3, 1.8],
    penanda: [0, 0.85, 1.05],
  },
  {
    id: 'ramein',
    nama: 'Ramein',
    benda: 'Etalase dan poster',
    ke: '/app/ramein',
    pusat: [2.1, 5.2, 0.9],
    penanda: [0.6, 5.6, 1.7],
  },
  {
    id: 'siapin',
    nama: 'Siapin',
    benda: 'Rak berkas',
    ke: '/app/siapin',
    pusat: [4.7, 0.4, 1.3],
    penanda: [4.7, 0.6, 2.6],
  },
  {
    id: 'cilin',
    nama: 'Cilin',
    benda: 'Cilin',
    ke: '/app/cilin',
    pusat: [2.2, 2.1, 1.6],
    penanda: [2.2, 2.1, 3],
  },
];

/** Turunan token BANTUIN (tokens.css), ditulis sebagai angka karena WebGL tidak membaca CSS. */
export const WARNA = {
  garis: '#6f6a60',
  tinta: '#222222',
  putih: '#ffffff',
  krem: '#fff7ea',
  kremTua: '#efe6d6',
  pasir: '#f4eee2',
  batu: '#d9d2c3',
  hijau: '#1f5c4a',
  hijauMuda: '#e4f1ec',
  hijauDaun: '#4f8f74',
  oranye: '#f28c28',
  oranyeTua: '#9a4f00',
  genteng: '#d9793a',
  gentengTua: '#b95f27',
  kayu: '#f3cf9a',
  kayuTengah: '#e2b273',
  kayuTua: '#c8935a',
  kaca: '#dcece6',
  cekin: '#2b6ca3',
  catetin: '#26764a',
  siapin: '#7b5ea7',
  aman: '#1f5c4a',
  perlu_perhatian: '#f28c28',
  prioritas: '#b3261e',
} as const;

/** Simbol status di papan, sebagai jalur relatif dari titik tengahnya. */
export const SIMBOL_STATUS: Record<StatusArea, string> = {
  aman: 'm-4.5 0 3 3.4 6-6.6',
  perlu_perhatian: 'v2.6m0-4.6v-3.4',
  prioritas: 'm-3.4-3.4 6.8 6.8m0-6.8-6.8 6.8',
};

/** Rak hanya muat sekian map. Jumlah persisnya selalu ada di panel. */
export const MAKS_MAP = 10;
export const MAKS_DIURUS = 4;
export const MAKS_POSTER = 3;
export const MAKS_BARIS_BUKU = 4;

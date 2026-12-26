/** Empat modul BANTUIN dan manfaatnya (DESIGN 12.2), dipakai landing dan Beranda. */
import type { ModulId } from '../ilustrasi/ikon-modul.js';

export interface InfoModul {
  id: ModulId;
  nama: string;
  nomor: string;
  manfaat: string;
}

/** Urutan tampil: Cekin → Catetin → Ramein → Siapin (urutan langkah alur cara kerja). */
export const MODUL: readonly InfoModul[] = [
  { id: 'cekin', nama: 'Cekin', nomor: '01', manfaat: 'Ceritakan usahamu, dapat rencana 30 hari.' },
  {
    id: 'catetin',
    nama: 'Catetin',
    nomor: '02',
    manfaat: 'Catat lewat chat, tahu untung-rugi dan harga jual yang aman.',
  },
  {
    id: 'ramein',
    nama: 'Ramein',
    nomor: '03',
    manfaat: 'Bikin deskripsi, caption, dan kalender konten dalam hitungan detik.',
  },
  {
    id: 'siapin',
    nama: 'Siapin',
    nomor: '04',
    manfaat: 'Cek dokumen yang masih kurang dan rangkum usahamu.',
  },
];

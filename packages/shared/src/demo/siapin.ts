/**
 * Fixture demo Siapin: ask dan summary.
 * Jawaban demo sengaja tidak menyebut persyaratan legalitas: isi itu hanya boleh berasal
 * dari basis pengetahuan yang diverifikasi tim (AGENTS.md, ADR-006).
 */
import type {
  SiapinAskReq,
  SiapinAskRes,
  SiapinSummaryReq,
  SiapinSummaryRes,
} from '../schemas/siapin/api.js';
import type { ContohDemo } from './jenis.js';

export const DEMO_SIAPIN_ASK: ContohDemo<SiapinAskReq, SiapinAskRes> = {
  masukan: { pertanyaan: 'Aku mau ngajuin KUR, perlu apa aja?', tujuan: 'kur' },
  respons: {
    jawaban:
      'Untuk KUR, Kakak bisa mulai dari checklist KUR di Siapin, lalu siapkan Ringkasan Usaha dari catatan Catetin. Syarat bisa berubah, jadi cek ulang di situs resmi bank penyalur sebelum mengurus ya.',
    yakin: false,
    sumber: [],
  },
};

export const DEMO_SIAPIN_SUMMARY: ContohDemo<SiapinSummaryReq, SiapinSummaryRes> = {
  masukan: {
    namaUsaha: 'Warung Bu Sari',
    jenisUsaha: 'kuliner',
    lamaUsaha: '6bln-2thn',
    produkUtama: ['Es teh', 'Keripik singkong'],
    rataRataPemasukanBulanan: 3_000_000,
    jumlahBulanTercatat: 2,
    kanalJual: ['langsung', 'wa'],
  },
  respons: {
    narasi:
      'Warung Bu Sari adalah usaha kuliner yang sudah berjalan antara enam bulan sampai dua tahun. Produk utamanya es teh dan keripik singkong, dijual langsung dan lewat WhatsApp. Dari catatan 2 bulan terakhir, rata-rata pemasukan per bulan sekitar Rp3.000.000.',
  },
};

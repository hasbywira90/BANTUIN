/** Fixture demo Catetin: parse-transactions dan explain. */
import type { ExplainReq, ExplainRes, ParseReq, ParseRes } from '../schemas/catetin/api.js';
import type { ContohDemo } from './jenis.js';

export const DEMO_PARSE: ContohDemo<ParseReq, ParseRes> = {
  masukan: { teks: 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu', hariIni: '2026-12-21' },
  respons: {
    transaksi: [
      {
        tipe: 'masuk',
        item: 'es teh',
        jumlah: 20,
        hargaSatuanTeks: '5 ribuan',
        totalTeks: null,
        kategori: 'penjualan',
        pribadi: false,
        tanggal: '2026-12-21',
        yakin: true,
      },
      {
        tipe: 'keluar',
        item: 'gula',
        jumlah: 1,
        hargaSatuanTeks: null,
        totalTeks: '30 ribu',
        kategori: 'bahan',
        pribadi: false,
        tanggal: '2026-12-21',
        yakin: true,
      },
    ],
    perluKlarifikasi: null,
  },
};

export const DEMO_EXPLAIN: ContohDemo<ExplainReq, ExplainRes> = {
  masukan: {
    jenis: 'laporan',
    angka: { pemasukan: 520_000, pengeluaran: 122_000, selisihKas: 398_000, jumlahHari: 7 },
    konteks: { periode: 'mingguan' },
  },
  respons: {
    penjelasan:
      'Minggu ini uang masuk Rp520.000 dan keluar Rp122.000, jadi sisa uangnya Rp398.000, Kak. Ini belum tentu untung, karena belanja stok ikut terhitung. Hitung HPP biar untungnya kelihatan ya.',
  },
};

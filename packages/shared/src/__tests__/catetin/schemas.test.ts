/** Uji kontrak skema Catetin: parse-transactions (3.2), explain (3.3), model data. */
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { ExplainReq, ExplainRes, ParseReq, ParseRes } from '../../schemas/catetin/api.js';
import { PerhitunganHPP, Satuan, Transaksi } from '../../schemas/catetin/data.js';

const lolos = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(true);
const gagal = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(false);

describe('3.2 parse-transactions', () => {
  it('menerima contoh permintaan', () => {
    lolos(ParseReq, {
      teks: 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu',
      hariIni: '2026-12-21',
    });
  });

  it('menolak permintaan tidak valid', () => {
    gagal(ParseReq, { teks: '', hariIni: '2026-12-21' });
    gagal(ParseReq, { teks: 'x'.repeat(601), hariIni: '2026-12-21' });
    gagal(ParseReq, { teks: 'jual', hariIni: '21/12/2026' });
    gagal(ParseReq, { teks: 'jual', hariIni: '2026-12-21', itemDikenal: Array(21).fill('x') });
  });

  const RES_CONTOH = {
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
  };

  it('menerima contoh respons dan contoh ambigu', () => {
    lolos(ParseRes, RES_CONTOH);
    lolos(ParseRes, {
      transaksi: [],
      perluKlarifikasi: 'Kopinya laku berapa gelas dan harganya berapa, Kak?',
    });
  });

  it('menolak respons kosong tanpa klarifikasi dan respons yang mengandung angka hasil AI', () => {
    gagal(ParseRes, { transaksi: [], perluKlarifikasi: null });
    const [pertama] = RES_CONTOH.transaksi;
    gagal(ParseRes, { ...RES_CONTOH, transaksi: [{ ...pertama, jumlah: 0 }] });
    gagal(ParseRes, { ...RES_CONTOH, transaksi: [{ ...pertama, hargaSatuanTeks: 5000 }] });
    gagal(ParseRes, { ...RES_CONTOH, transaksi: [{ ...pertama, tipe: 'hutang' }] });
  });
});

describe('3.3 explain', () => {
  it('kontrak', () => {
    lolos(ExplainReq, {
      jenis: 'hpp',
      angka: { hppPerUnit: 1926, hargaSaran: 3000, hargaSekarang: 2000, markupSekarangPersen: 4 },
      konteks: { namaProduk: 'Es teh', statusHarga: 'tipis' },
    });
    lolos(ExplainReq, {
      jenis: 'laporan',
      angka: { pemasukan: 520000, pengeluaran: 122000, labaBersih: 398000, jumlahHari: 7 },
      konteks: { periode: 'mingguan' },
    });
    const banyak = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`a${i}`, i]));
    gagal(ExplainReq, { jenis: 'hpp', angka: banyak, konteks: {} });
    gagal(ExplainReq, { jenis: 'cerita', angka: {}, konteks: {} });
    lolos(ExplainRes, { penjelasan: 'Untung minggu ini Rp398.000, Kak.' });
    gagal(ExplainRes, { penjelasan: 'x'.repeat(401) });
  });
});

describe('model data Catetin (SDD 6.1)', () => {
  it('Satuan', () => {
    lolos(Satuan, 'kg');
    gagal(Satuan, 'ons');
  });

  const transaksi = {
    id: 't1',
    tanggal: '2026-12-21',
    tipe: 'masuk',
    item: 'es teh',
    jumlah: 20,
    hargaSatuan: 5000,
    total: 100_000,
    kategori: 'penjualan',
    pribadi: false,
    sumber: 'chat',
    teksAsli: 'tadi jual 20 es teh 5 ribuan',
    dibuatPada: '2026-12-21T10:00:00+07:00',
  };

  it('Transaksi', () => {
    lolos(Transaksi, transaksi);
    lolos(Transaksi, { ...transaksi, hargaSatuan: null, dibuatPada: '2026-12-21T03:00:00.000Z' });
    gagal(Transaksi, { ...transaksi, total: 100.5 });
    gagal(Transaksi, { ...transaksi, jumlah: 0 });
    gagal(Transaksi, { ...transaksi, sumber: 'ai' });
    gagal(Transaksi, { ...transaksi, dibuatPada: 'kemarin' });
  });

  it('PerhitunganHPP', () => {
    const hpp = {
      id: 'h1',
      produkId: 'p1',
      hasilPerBatch: 20,
      bahan: [
        {
          nama: 'Gula',
          hargaBeli: 16_000,
          jumlahBeli: 1,
          satuanBeli: 'kg',
          jumlahPakai: 400,
          satuanPakai: 'g',
        },
      ],
      tenagaKerja: 20_000,
      overhead: 3_000,
      kemasanPerUnit: 300,
      penyusutan: [{ nama: 'Dispenser', hargaAlat: 600_000, umurBulan: 24, batchPerBulan: 40 }],
      markup: 0.5,
      hppPerUnit: 1926.25,
      hargaSaran: 3000,
      dibuatPada: '2026-12-21T10:00:00+07:00',
    };
    lolos(PerhitunganHPP, hpp);
    gagal(PerhitunganHPP, { ...hpp, hasilPerBatch: 0 });
    gagal(PerhitunganHPP, { ...hpp, bahan: [{ ...hpp.bahan[0], satuanPakai: 'ons' }] });
  });
});

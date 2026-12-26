import type { ParseRes } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { faktaMeleset, nilaiParse, salahNama, type KasusParse } from '../../../../../eval/nilai.js';

const HARI_INI = '2026-12-21';
const kasus: KasusParse = {
  teks: 'kemarin jual 20 es teh 5 ribuan',
  harapan: [
    {
      tipe: 'masuk',
      item: ['es teh'],
      jumlah: [20],
      total: 100_000,
      pribadi: false,
      tanggalOffset: -1,
    },
  ],
};
const tepat: ParseRes['transaksi'][number] = {
  tipe: 'masuk',
  item: 'Es Teh manis',
  jumlah: 20,
  hargaSatuanTeks: '5 ribuan',
  totalTeks: null,
  kategori: 'penjualan',
  pribadi: false,
  tanggal: '2026-12-20',
  yakin: true,
};
const jawab = (...transaksi: ParseRes['transaksi']): ParseRes => ({
  transaksi,
  perluKlarifikasi: null,
});

describe('penilaian evaluasi parsing', () => {
  it('jawaban tepat mendapat nilai penuh', () => {
    expect(nilaiParse(kasus, jawab(tepat), HARI_INI)).toEqual({
      benar: 5,
      dari: 5,
      tanggalBenar: 1,
      tanggalDari: 1,
      salah: [],
    });
  });

  it('hanya field yang keliru yang mengurangi nilai', () => {
    const n = nilaiParse(kasus, jawab({ ...tepat, hargaSatuanTeks: '50 ribu' }), HARI_INI);
    expect(n).toMatchObject({ benar: 4, dari: 5 });
    expect(n.salah).toHaveLength(1);
  });

  it('tanggal keliru dicatat terpisah dari field utama', () => {
    const n = nilaiParse(kasus, jawab({ ...tepat, tanggal: HARI_INI }), HARI_INI);
    expect(n).toMatchObject({ benar: 5, dari: 5, tanggalBenar: 0, tanggalDari: 1 });
  });

  it('transaksi karangan dan transaksi yang hilang sama-sama mengurangi nilai', () => {
    expect(nilaiParse(kasus, jawab(tepat, { ...tepat, item: 'gula' }), HARI_INI)).toMatchObject({
      benar: 5,
      dari: 10,
    });
    expect(nilaiParse(kasus, jawab(), HARI_INI)).toMatchObject({ benar: 0, dari: 5 });
  });

  it('kalimat jelas yang ditanya balik atau gagal dijawab bernilai nol', () => {
    const tanya = { transaksi: [tepat], perluKlarifikasi: 'Berapa harganya, Kak?' };
    expect(nilaiParse(kasus, tanya, HARI_INI)).toMatchObject({ benar: 0, dari: 5 });
    expect(nilaiParse(kasus, null, HARI_INI)).toMatchObject({ benar: 0, dari: 5 });
  });

  it('kalimat ambigu benar hanya bila AI bertanya balik', () => {
    const ambigu: KasusParse = { teks: 'jual kopi tadi', harapan: 'PERLU_KLARIFIKASI' };
    expect(
      nilaiParse(ambigu, { transaksi: [], perluKlarifikasi: 'Berapa gelas, Kak?' }, HARI_INI),
    ).toMatchObject({ benar: 1, dari: 1 });
    expect(nilaiParse(ambigu, jawab(tepat), HARI_INI)).toMatchObject({ benar: 0, dari: 1 });
    expect(nilaiParse(ambigu, null, HARI_INI)).toMatchObject({ benar: 0, dari: 1 });
  });
});

describe('pemeriksaan fakta jawaban Siapin', () => {
  const fakta = { harusAda: [['6 bulan', 'enam bulan'], ['50 juta']], tidakBoleh: ['atau usia'] };

  it('menerima padanan kata dan mengabaikan huruf besar', () => {
    expect(faktaMeleset('Usaha jalan Enam Bulan, NPWP di atas Rp50 juta.', fakta)).toEqual([]);
  });

  it('menangkap fakta yang hilang dan syarat yang dibalik', () => {
    expect(faktaMeleset('Usaha 6 bulan, atau usia 21 tahun.', fakta)).toEqual([
      'tidak menyebut "50 juta"',
      'keliru menulis "atau usia"',
    ]);
  });
});

describe('salahNama', () => {
  it('menangkap AI yang menyebut dirinya Kancil', () => {
    expect(salahNama('Maaf banget, Kancil belum yakin.')).toBe(true);
    expect(salahNama('Maaf banget, Cilin belum yakin.')).toBe(false);
  });
});

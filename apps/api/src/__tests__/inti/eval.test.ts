import type { ParseRes } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { nilaiParse } from '../../../../../eval/penilai.js';

const kasus = {
  teks: 'kemarin jual 20 es teh 5 ribuan',
  harapan: [
    {
      tipe: 'masuk',
      item: 'es teh',
      jumlah: 20,
      total: 100_000,
      pribadi: false,
      tanggalOffset: -1,
    },
  ],
};
const es = {
  tipe: 'masuk',
  item: 'Es teh manis',
  jumlah: 20,
  hargaSatuanTeks: '5 ribuan',
  totalTeks: null,
  kategori: 'penjualan',
  pribadi: false,
  tanggal: '2026-12-23',
  yakin: true,
} as const;
const jawab = (...transaksi: ParseRes['transaksi']): ParseRes => ({
  transaksi,
  perluKlarifikasi: null,
});

describe('penilai evaluasi AI', () => {
  it.each([
    ['semua kolom benar', jawab(es), 6],
    ['harga keliru', jawab({ ...es, hargaSatuanTeks: '4 ribu' }), 5],
    ['tanggal keliru', jawab({ ...es, tanggal: '2026-12-24' }), 5],
    ['dua transaksi berlebih', jawab(es, es, es), 4],
    ['tidak ada jawaban', null, 0],
  ])('%s', (_, res, benar) => {
    expect(nilaiParse(kasus, res, '2026-12-24')).toMatchObject({ benar, dari: 6 });
  });

  it('kalimat ambigu benar hanya bila AI bertanya balik', () => {
    const ambigu = { teks: 'jual kopi tadi', harapan: 'PERLU_KLARIFIKASI' as const };
    const tanya = { transaksi: [], perluKlarifikasi: 'Berapa harganya, Kak?' };
    expect(nilaiParse(ambigu, tanya, '2026-12-24').benar).toBe(1);
    expect(nilaiParse(ambigu, jawab(es), '2026-12-24').benar).toBe(0);
  });
});

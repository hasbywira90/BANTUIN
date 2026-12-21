import { describe, expect, it } from 'vitest';
import { ringkasUsaha } from '../../logic/siapin/ringkasan.js';

const t = (
  tanggal: string,
  tipe: 'masuk' | 'keluar',
  item: string,
  total: number,
  pribadi = false,
) => ({
  tanggal,
  tipe,
  item,
  total,
  pribadi,
});

describe('ringkasUsaha', () => {
  it('rata-rata pemasukan per bulan tercatat, tanpa pengeluaran dan uang pribadi', () => {
    const r = ringkasUsaha([
      t('2026-11-03', 'masuk', 'Es teh', 1_000_000),
      t('2026-11-20', 'masuk', 'Keripik', 500_000),
      t('2026-12-02', 'masuk', 'es teh ', 1_500_001),
      t('2026-12-02', 'keluar', 'gula', 300_000),
      t('2026-12-05', 'masuk', 'hadiah', 900_000, true),
    ]);
    expect(r.jumlahBulanTercatat).toBe(2);
    expect(r.totalPemasukan).toBe(3_000_001);
    expect(r.rataRataPemasukanBulanan).toBe(1_500_001);
    expect(r.produkUtama).toEqual(['Es teh', 'Keripik']);
  });

  it('tanpa transaksi: nol', () => {
    expect(ringkasUsaha([])).toEqual({
      rataRataPemasukanBulanan: 0,
      jumlahBulanTercatat: 0,
      totalPemasukan: 0,
      produkUtama: [],
    });
  });

  it('maks 5 produk utama', () => {
    const banyak = ['a', 'b', 'c', 'd', 'e', 'f'].map((p, i) =>
      t('2026-12-01', 'masuk', p, (i + 1) * 1000),
    );
    expect(ringkasUsaha(banyak).produkUtama).toEqual(['f', 'e', 'd', 'c', 'b']);
  });
});

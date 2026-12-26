import { describe, expect, it } from 'vitest';
import { susunLaporan } from '../../logic/catetin/laporan.js';
import { rekapPenjualan, type TransaksiRekap } from '../../logic/catetin/tutup-toko.js';
import { perkiraanUntung } from '../../logic/catetin/untung.js';

const t = (ubah: Partial<TransaksiRekap>): TransaksiRekap => ({
  tanggal: '2026-12-22',
  tipe: 'masuk',
  item: 'Es teh',
  jumlah: 20,
  total: 100_000,
  kategori: 'penjualan',
  pribadi: false,
  ...ubah,
});
const HARI = { mulai: '2026-12-22', selesai: '2026-12-22' };

describe('perkiraan untung jualan', () => {
  const transaksi = [
    t({}),
    t({ item: 'Keripik', jumlah: 4, total: 60_000 }),
    t({ tipe: 'keluar', item: 'Gula 10 kg', jumlah: 1, total: 160_000, kategori: 'bahan' }),
    t({ item: 'Modal tambahan', jumlah: 1, total: 500_000, kategori: 'lainnya' }),
  ];

  it('belanja stok dan modal masuk memengaruhi kas, bukan untung', () => {
    const hpp = new Map([
      ['es teh', 1_926.25],
      ['keripik', 9_000],
    ]);
    // Es teh 100.000 − 20 × 1.926,25 = 61.475; keripik 60.000 − 4 × 9.000 = 24.000
    expect(perkiraanUntung(rekapPenjualan(transaksi, HARI, hpp))).toEqual({
      untung: 85_475,
      dihitung: ['Es teh', 'Keripik'],
      tanpaHpp: [],
    });
    expect(susunLaporan(transaksi, 'harian', '2026-12-22').selisihKas).toBe(500_000);
  });

  it('item tanpa HPP disebut, tidak dianggap untung penuh', () => {
    const u = perkiraanUntung(rekapPenjualan(transaksi, HARI, new Map([['keripik', 9_000]])));
    expect(u).toEqual({ untung: 24_000, dihitung: ['Keripik'], tanpaHpp: ['Es teh'] });
  });

  it('tanpa HPP sama sekali → null, bukan 0', () => {
    expect(perkiraanUntung(rekapPenjualan(transaksi, HARI)).untung).toBeNull();
    expect(perkiraanUntung([])).toEqual({ untung: null, dihitung: [], tanpaHpp: [] });
  });

  it('rentang inklusif di kedua ujung', () => {
    const daftar = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23'].map((tanggal) =>
      t({ tanggal, jumlah: 1, total: 5_000 }),
    );
    const r = rekapPenjualan(daftar, { mulai: '2026-12-21', selesai: '2026-12-22' });
    expect(r[0]).toMatchObject({ jumlah: 2, pemasukan: 10_000 });
  });
});

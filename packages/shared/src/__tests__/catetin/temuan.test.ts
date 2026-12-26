import { describe, expect, it } from 'vitest';
import { cariTemuan, type MasukanTemuan } from '../../logic/catetin/temuan.js';
import type { TransaksiRekap } from '../../logic/catetin/tutup-toko.js';
import { tambahHari } from '../../logic/umum/tanggal.js';

const HARI_INI = '2026-12-22';
const jual = (
  hariLalu: number,
  total: number,
  item = 'Es teh',
  jumlah = total / 5_000,
): TransaksiRekap => ({
  tanggal: tambahHari(HARI_INI, -hariLalu),
  tipe: 'masuk',
  item,
  jumlah,
  total,
  kategori: 'penjualan',
  pribadi: false,
});
const cari = (ubah: Partial<MasukanTemuan>) =>
  cariTemuan({
    transaksi: [],
    hargaJual: new Map(),
    hppPerItem: new Map(),
    hariIni: HARI_INI,
    ...ubah,
  });
const jenis = (ubah: Partial<MasukanTemuan>) => cari(ubah).map((t) => t.jenis);
const aman = new Map([['es teh', 2_000]]);

/** Penjualan harian: `lalu` mulai hari -8 mundur, `ini` mulai hari -1 mundur. */
const duaMinggu = (lalu: number, ini: number, hariTerisi = 7) =>
  Array.from({ length: hariTerisi }, (_, i) => [jual(8 + i, lalu), jual(1 + i, ini)]).flat();

describe('temuan Cilin', () => {
  it('tanpa catatan: tidak ada temuan', () => {
    expect(cari({})).toEqual([]);
  });

  it('harga di bawah HPP → rugi; memakai harga jual produk bila ada', () => {
    const transaksi = [jual(1, 100_000)];
    expect(cari({ transaksi, hppPerItem: new Map([['es teh', 5_500]]) })).toEqual([
      { jenis: 'harga_rugi', item: 'Es teh', harga: 5_000, hppPerUnit: 5_500 },
    ]);
    // Harga sudah dinaikkan setelah penjualan itu: tidak lagi dianggap rugi.
    const hargaJual = new Map([['es teh', 9_000]]);
    expect(jenis({ transaksi, hargaJual, hppPerItem: new Map([['es teh', 5_500]]) })).toEqual([]);
  });

  it('untung di bawah 15% → tipis', () => {
    expect(
      jenis({ transaksi: [jual(1, 100_000)], hppPerItem: new Map([['es teh', 4_500]]) }),
    ).toEqual(['harga_tipis']);
  });

  it('penjualan turun ≥ 20% dibanding 7 hari sebelumnya', () => {
    expect(cari({ transaksi: duaMinggu(100_000, 80_000), hppPerItem: aman })).toEqual([
      { jenis: 'penjualan_turun', persen: 20, andalan: 'Es teh' },
    ]);
    expect(jenis({ transaksi: duaMinggu(100_000, 85_000), hppPerItem: aman })).toEqual([]);
    expect(jenis({ transaksi: duaMinggu(80_000, 100_000), hppPerItem: aman })).toEqual([]);
  });

  it('jarang mencatat tidak dikira sepi pembeli', () => {
    const transaksi = [jual(8, 500_000), jual(9, 500_000), jual(1, 5_000)];
    expect(jenis({ transaksi, hppPerItem: aman })).toEqual([]);
    expect(jenis({ transaksi: duaMinggu(100_000, 50_000, 3), hppPerItem: aman })).toEqual([]);
    expect(jenis({ transaksi: duaMinggu(100_000, 50_000, 4), hppPerItem: aman })).toEqual([
      'penjualan_turun',
    ]);
  });

  it('produk teratas tanpa HPP → ajakan menghitung modal', () => {
    const transaksi = [jual(1, 100_000), jual(1, 30_000, 'Keripik', 2)];
    expect(cari({ transaksi })).toEqual([{ jenis: 'belum_hpp', item: 'Es teh' }]);
  });

  it('urutan: rugi, turun, tipis, belum HPP', () => {
    const transaksi = [
      ...duaMinggu(100_000, 50_000),
      jual(1, 10_000, 'Kopi', 2),
      jual(1, 10_000, 'Roti', 2),
    ];
    const hppPerItem = new Map([
      ['kopi', 4_800],
      ['roti', 6_000],
    ]);
    expect(jenis({ transaksi, hppPerItem })).toEqual([
      'harga_rugi',
      'penjualan_turun',
      'harga_tipis',
      'belum_hpp',
    ]);
  });

  it('transaksi pribadi dan pengeluaran diabaikan', () => {
    const transaksi = [
      { ...jual(1, 100_000), pribadi: true },
      { ...jual(1, 100_000), tipe: 'keluar' as const, kategori: 'bahan' as const },
    ];
    expect(cari({ transaksi })).toEqual([]);
  });
});

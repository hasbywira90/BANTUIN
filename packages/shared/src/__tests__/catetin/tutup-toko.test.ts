import { describe, expect, it } from 'vitest';
import {
  pilihAndalan,
  rekapPenjualan,
  type TransaksiRekap,
} from '../../logic/catetin/tutup-toko.js';

const jual = (
  item: string,
  jumlah: number,
  total: number,
  ubah: Partial<TransaksiRekap> = {},
): TransaksiRekap => ({
  tanggal: '2026-12-22',
  tipe: 'masuk',
  item,
  jumlah,
  total,
  kategori: 'penjualan',
  pribadi: false,
  ...ubah,
});

const HARI = { mulai: '2026-12-22', selesai: '2026-12-22' };

describe('rekap Tutup Toko', () => {
  const transaksi = [
    jual('Es teh', 20, 100_000),
    jual('es teh ', 5, 25_000),
    jual('Keripik', 4, 60_000),
    jual('Es teh', 9, 45_000, { tanggal: '2026-12-21' }),
    jual('Gula', 1, 30_000, { tipe: 'keluar', kategori: 'bahan' }),
    jual('Kembalian', 1, 10_000, { pribadi: true }),
    jual('Modal', 1, 500_000, { kategori: 'lainnya' }),
  ];

  it('hanya penjualan hari itu, dikelompokkan per nama tanpa beda huruf/spasi', () => {
    expect(rekapPenjualan(transaksi, HARI)).toEqual([
      { item: 'Es teh', jumlah: 25, pemasukan: 125_000, hargaRataRata: 5_000, untung: null },
      { item: 'Keripik', jumlah: 4, pemasukan: 60_000, hargaRataRata: 15_000, untung: null },
    ]);
  });

  it('untung dihitung bila HPP ada', () => {
    const r = rekapPenjualan(transaksi, HARI, new Map([['keripik', 9_000]]));
    expect(r.find((p) => p.item === 'Keripik')?.untung).toBe(24_000);
    expect(r.find((p) => p.item === 'Es teh')?.untung).toBeNull();
  });

  it('andalan: untung terbesar bila ada HPP, walau bukan yang paling laku', () => {
    const r = rekapPenjualan(transaksi, HARI, new Map([['keripik', 9_000]]));
    expect(pilihAndalan(r)).toMatchObject({ produk: { item: 'Keripik' }, alasan: 'untung' });
  });

  it('andalan tanpa HPP (atau semua rugi): paling banyak terjual', () => {
    expect(pilihAndalan(rekapPenjualan(transaksi, HARI))).toMatchObject({
      produk: { item: 'Es teh' },
      alasan: 'laku',
    });
    const rugi = rekapPenjualan(transaksi, HARI, new Map([['keripik', 20_000]]));
    expect(pilihAndalan(rugi)?.alasan).toBe('laku');
  });

  it('tanpa penjualan: null', () => {
    expect(
      pilihAndalan(rekapPenjualan(transaksi, { mulai: '2026-12-25', selesai: '2026-12-25' })),
    ).toBeNull();
  });
});

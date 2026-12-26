import { describe, expect, it } from 'vitest';
import {
  normalisasiItem,
  rentangPeriode,
  susunLaporan,
  type TransaksiLaporan,
} from '../../logic/catetin/laporan.js';

const t = (
  tanggal: string,
  tipe: 'masuk' | 'keluar',
  item: string,
  total: number,
  pribadi = false,
): TransaksiLaporan => ({ tanggal, tipe, item, total, pribadi });

// 21 Des 2026 jatuh pada hari Senin.
const DATA: TransaksiLaporan[] = [
  t('2026-11-30', 'masuk', 'es teh', 50_000), // bulan lalu
  t('2026-12-01', 'masuk', 'es teh', 80_000),
  t('2026-12-01', 'keluar', 'Gula', 30_000),
  t('2026-12-20', 'masuk', 'es teh', 60_000), // Minggu, pekan sebelumnya
  t('2026-12-21', 'masuk', 'es teh', 100_000),
  t('2026-12-21', 'keluar', 'gula', 30_000),
  t('2026-12-21', 'keluar', 'makan siang', 25_000, true), // pribadi
  t('2026-12-22', 'keluar', 'Gas ', 22_000),
  t('2026-12-23', 'keluar', 'gula  ', 15_000),
  t('2026-12-23', 'masuk', 'brownies', 420_000),
  t('2026-12-24', 'keluar', 'plastik', 10_000),
  t('2026-12-25', 'keluar', 'teh', 25_000),
  t('2026-12-26', 'keluar', 'es batu', 8_000),
  t('2026-12-27', 'keluar', 'listrik rumah', 200_000, true), // pribadi, Minggu
  t('2026-12-27', 'keluar', 'cup', 12_000),
  t('2026-12-28', 'masuk', 'es teh', 70_000), // Senin pekan berikutnya
  t('2027-01-01', 'masuk', 'es teh', 90_000), // bulan depan
];

describe('rentangPeriode', () => {
  it('harian', () => {
    expect(rentangPeriode('harian', '2026-12-23')).toEqual({
      mulai: '2026-12-23',
      selesai: '2026-12-23',
    });
  });

  it.each([
    ['2026-12-21', '2026-12-21', '2026-12-27'], // Senin
    ['2026-12-24', '2026-12-21', '2026-12-27'], // Kamis
    ['2026-12-27', '2026-12-21', '2026-12-27'], // Minggu
    ['2026-12-31', '2026-12-28', '2027-01-03'], // lintas tahun
  ])('mingguan Senin–Minggu untuk %s', (hariIni, mulai, selesai) => {
    expect(rentangPeriode('mingguan', hariIni)).toEqual({ mulai, selesai });
  });

  it.each([
    ['2026-12-15', '2026-12-01', '2026-12-31'],
    ['2026-02-10', '2026-02-01', '2026-02-28'],
    ['2028-02-10', '2028-02-01', '2028-02-29'], // kabisat
    ['2026-04-30', '2026-04-01', '2026-04-30'],
  ])('bulanan untuk %s', (hariIni, mulai, selesai) => {
    expect(rentangPeriode('bulanan', hariIni)).toEqual({ mulai, selesai });
  });

  it('menolak tanggal tidak valid', () => {
    expect(() => rentangPeriode('harian', '2026-02-30')).toThrow(RangeError);
    expect(() => rentangPeriode('harian', '21-12-2026')).toThrow(RangeError);
  });
});

describe('susunLaporan: cocok dengan hitungan manual', () => {
  it('harian 21 Des: transaksi pribadi diabaikan', () => {
    const l = susunLaporan(DATA, 'harian', '2026-12-21');
    expect(l.pemasukan).toBe(100_000);
    expect(l.pengeluaran).toBe(30_000);
    expect(l.labaBersih).toBe(70_000);
    expect(l.jumlahTransaksi).toBe(2);
    expect(l.perHari).toEqual([{ tanggal: '2026-12-21', pemasukan: 100_000, pengeluaran: 30_000 }]);
  });

  it('mingguan 21–27 Des', () => {
    const l = susunLaporan(DATA, 'mingguan', '2026-12-24');
    // masuk: 100.000 + 420.000
    expect(l.pemasukan).toBe(520_000);
    // keluar: 30.000 + 22.000 + 15.000 + 10.000 + 25.000 + 8.000 + 12.000
    expect(l.pengeluaran).toBe(122_000);
    expect(l.labaBersih).toBe(398_000);
    // 2 masuk + 7 keluar usaha; 2 transaksi pribadi tidak dihitung
    expect(l.jumlahTransaksi).toBe(9);
    expect(l.perHari).toHaveLength(7);
    expect(l.perHari[0]).toEqual({
      tanggal: '2026-12-21',
      pemasukan: 100_000,
      pengeluaran: 30_000,
    });
    expect(l.perHari[6]).toEqual({ tanggal: '2026-12-27', pemasukan: 0, pengeluaran: 12_000 });
    // 5 pengeluaran terbesar per item; "gula" dan "gula  " digabung
    expect(l.pengeluaranTerbesar).toEqual([
      { item: 'gula', total: 45_000 },
      { item: 'teh', total: 25_000 },
      { item: 'gas', total: 22_000 },
      { item: 'cup', total: 12_000 },
      { item: 'plastik', total: 10_000 },
    ]);
  });

  it('bulanan Desember', () => {
    const l = susunLaporan(DATA, 'bulanan', '2026-12-10');
    expect(l.mulai).toBe('2026-12-01');
    expect(l.selesai).toBe('2026-12-31');
    // masuk: 80.000 + 60.000 + 100.000 + 420.000 + 70.000
    expect(l.pemasukan).toBe(730_000);
    // keluar: 30.000 + 122.000
    expect(l.pengeluaran).toBe(152_000);
    expect(l.labaBersih).toBe(578_000);
    expect(l.perHari).toHaveLength(31);
    expect(l.pengeluaranTerbesar[0]).toEqual({ item: 'gula', total: 75_000 });
    expect(l.pengeluaranTerbesar.map((p) => p.item)).not.toContain('listrik rumah');
    expect(l.pengeluaranTerbesar.map((p) => p.item)).not.toContain('makan siang');
  });

  it('periode tanpa transaksi menghasilkan nol, laba boleh negatif', () => {
    expect(susunLaporan(DATA, 'harian', '2026-12-29')).toMatchObject({
      pemasukan: 0,
      pengeluaran: 0,
      labaBersih: 0,
      pengeluaranTerbesar: [],
    });
    const rugi = susunLaporan([t('2026-12-22', 'keluar', 'gas', 22_000)], 'harian', '2026-12-22');
    expect(rugi.labaBersih).toBe(-22_000);
  });

  it('seri pengeluaran diurutkan menurun, seri sama menurut nama', () => {
    const l = susunLaporan(
      [
        t('2026-12-21', 'keluar', 'b', 1000),
        t('2026-12-21', 'keluar', 'a', 1000),
        t('2026-12-21', 'keluar', 'c', 2000),
      ],
      'harian',
      '2026-12-21',
    );
    expect(l.pengeluaranTerbesar.map((p) => p.item)).toEqual(['c', 'a', 'b']);
  });

  it('normalisasiItem', () => {
    expect(normalisasiItem('  Es   Teh ')).toBe('es teh');
  });
});

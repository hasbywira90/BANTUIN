import { describe, expect, it } from 'vitest';
import { formatRupiah, parseRupiah } from '../../logic/catetin/rupiah.js';

describe('parseRupiah: 16 kasus wajib SDD 7.1', () => {
  it.each([
    ['5 ribuan', 5000],
    ['2500an', 2500],
    ['2.500-an', 2500],
    ['10rb an', 10_000],
    ['10rban', 10_000],
    ['5rb', 5000],
    ['5k', 5000],
    ['lima ribu', 5000],
    ['Rp5.000', 5000],
    ['Rp 12.500', 12500],
    ['1,5 juta', 1_500_000],
    ['1.5 juta', 1_500_000],
    ['2 jt', 2_000_000],
    ['seribu', 1000],
    ['seribuan', 1000],
    ['dua puluh lima ribu', 25000],
    ['seratus ribu', 100_000],
    ['30 ribu', 30000],
    ['gratis', null],
    ['banyak', null],
    ['-5000', null],
  ])('%s → %s', (masukan, harapan) => {
    expect(parseRupiah(masukan)).toBe(harapan);
  });
});

describe('parseRupiah: format tambahan', () => {
  it.each([
    ['5000', 5000],
    ['RP 5.000,-', 5000],
    ['Rp5.000.-', 5000],
    ['IDR 7.500', 7500],
    ['Rp 12.500,00', 12500],
    ['1.250.000', 1_250_000],
    ['  35RB  ', 35000],
    ['35 rb', 35000],
    ['2,25 rb', 2250],
    ['1.500 rb', 1_500_000],
    ['1.234,5 juta', 1_234_500_000],
    ['15 rupiah', 15],
    ['0', 0],
    ['sebelas ribu', 11000],
    ['dua belas ribu', 12000],
    ['dua ratus lima puluh ribu', 250_000],
    ['satu juta lima ratus ribu', 1_500_000],
    ['sejuta', 1_000_000],
    ['tiga ribuan', 3000],
    [
      'sembilan ratus sembilan puluh sembilan juta sembilan ratus sembilan puluh sembilan ribu sembilan ratus sembilan puluh sembilan',
      999_999_999,
    ],
  ])('%s → %s', (masukan, harapan) => {
    expect(parseRupiah(masukan)).toBe(harapan);
  });

  it.each([
    [''],
    ['   '],
    ['rp'],
    ['Rp -5.000'],
    ['1,50'], // pecahan rupiah tanpa satuan
    ['5.00'], // pemisah ambigu
    ['1.000.5 juta'], // pemisah ribuan dan desimal sama
    ['12.34.567'],
    ['5 ribu juta'],
    ['lima lima'],
    ['ribu'],
    ['juta ribu'],
    ['seribu juta'],
    ['lima ribu dua juta'],
    ['5 ribu rupiah lagi'],
    ['20000000000'], // di atas batas Rupiah
    ['abc123'],
  ])('%j → null', (masukan) => {
    expect(parseRupiah(masukan)).toBeNull();
  });
});

describe('formatRupiah', () => {
  it('memakai format id-ID tanpa desimal', () => {
    expect(formatRupiah(5000).replace(/\s/g, ' ')).toBe('Rp 5.000');
    expect(formatRupiah(1_926.25).replace(/\s/g, ' ')).toBe('Rp 1.926');
  });
});

import { describe, expect, it } from 'vitest';
import { hitungTotal, hitungTotalDariTeks } from '../../logic/catetin/transaksi.js';

describe('hitungTotal (SDD 7.2)', () => {
  it('total = jumlah × hargaSatuan bila harga satuan ada', () => {
    expect(hitungTotal({ jumlah: 20, hargaSatuan: 5000 })).toEqual({
      total: 100_000,
      hargaSatuan: 5000,
    });
  });

  it('harga satuan diutamakan di atas total langsung', () => {
    expect(hitungTotal({ jumlah: 2, hargaSatuan: 5000, totalLangsung: 9000 })).toEqual({
      total: 10_000,
      hargaSatuan: 5000,
    });
  });

  it('jumlah pecahan dibulatkan ke rupiah', () => {
    expect(hitungTotal({ jumlah: 1.5, hargaSatuan: 12_333 })).toEqual({
      total: 18_500,
      hargaSatuan: 12_333,
    });
  });

  it('total langsung dipakai; harga satuan diisi bila habis dibagi', () => {
    expect(hitungTotal({ jumlah: 12, hargaSatuan: null, totalLangsung: 420_000 })).toEqual({
      total: 420_000,
      hargaSatuan: 35_000,
    });
  });

  it('total langsung tidak habis dibagi → harga satuan null', () => {
    expect(hitungTotal({ jumlah: 3, hargaSatuan: null, totalLangsung: 10_000 })).toEqual({
      total: 10_000,
      hargaSatuan: null,
    });
  });

  it.each([
    [{ jumlah: 1, hargaSatuan: null }],
    [{ jumlah: 1, hargaSatuan: null, totalLangsung: null }],
    [{ jumlah: 0, hargaSatuan: 5000 }],
    [{ jumlah: -1, hargaSatuan: 5000 }],
    [{ jumlah: Number.NaN, hargaSatuan: 5000 }],
    [{ jumlah: 1, hargaSatuan: -5000 }],
    [{ jumlah: 1, hargaSatuan: 5000.5 }],
  ])('masukan tidak lengkap/tidak valid → null: %j', (m) => {
    expect(hitungTotal(m)).toBeNull();
  });
});

describe('hitungTotalDariTeks (alur ADR-003, SDD Lampiran A)', () => {
  it('"20 es teh 5 ribuan" → 100.000', () => {
    expect(
      hitungTotalDariTeks({ jumlah: 20, hargaSatuanTeks: '5 ribuan', totalTeks: null })?.total,
    ).toBe(100_000);
  });

  it('"beli gula 30 ribu" → 30.000', () => {
    expect(hitungTotalDariTeks({ jumlah: 1, hargaSatuanTeks: null, totalTeks: '30 ribu' })).toEqual(
      {
        total: 30_000,
        hargaSatuan: 30_000,
      },
    );
  });

  it('"12 box brownies @35rb" → 420.000', () => {
    expect(
      hitungTotalDariTeks({ jumlah: 12, hargaSatuanTeks: '35rb', totalTeks: null })?.total,
    ).toBe(420_000);
  });

  it('teks harga tak terbaca → null', () => {
    expect(
      hitungTotalDariTeks({ jumlah: 1, hargaSatuanTeks: 'murah', totalTeks: null }),
    ).toBeNull();
  });
});

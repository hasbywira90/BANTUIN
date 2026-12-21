import { describe, expect, it } from 'vitest';
import {
  ceilKe500,
  GalatSatuan,
  hargaSaran,
  hitungHPP,
  konversiSatuan,
  MARKUP_TIPIS,
  nilaiHarga,
  type MasukanHPP,
} from '../../logic/catetin/hpp.js';

/** Contoh hitung es teh SDD 7.3: 20 gelas per batch, markup 50%. */
const ES_TEH: MasukanHPP = {
  hasilPerBatch: 20,
  bahan: [
    {
      nama: 'Teh',
      hargaBeli: 25_000,
      jumlahBeli: 250,
      satuanBeli: 'g',
      jumlahPakai: 25,
      satuanPakai: 'g',
    },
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
};

describe('hitungHPP: contoh es teh (CAT-08, CAT-09)', () => {
  const h = hitungHPP(ES_TEH);

  it('rincian komponen', () => {
    expect(h.rincianBahan).toEqual([
      { nama: 'Teh', biaya: 2_500 },
      { nama: 'Gula', biaya: 6_400 },
    ]);
    expect(h.kemasanBatch).toBe(6_000);
    expect(h.penyusutanBatch).toBe(625);
  });

  it('total batch 38.525, HPP 1.926,25 (tampil 1.926), harga saran 3.000', () => {
    expect(h.totalBiayaBatch).toBe(38_525);
    expect(h.hppPerUnit).toBeCloseTo(1_926.25, 10);
    expect(h.hppTampil).toBe(1_926);
    expect(h.hargaSaran).toBe(3_000);
  });

  it.each([
    [2_000, 'tipis'],
    [1_500, 'rugi'],
    [3_000, 'cukup'],
  ] as const)('harga sekarang Rp%i → %s', (harga, status) => {
    expect(nilaiHarga(harga, h.hppPerUnit).status).toBe(status);
  });
});

describe('konversiSatuan', () => {
  it.each([
    [1, 'kg', 'g', 1000],
    [400, 'g', 'kg', 0.4],
    [1.5, 'l', 'ml', 1500],
    [250, 'ml', 'l', 0.25],
    [3, 'butir', 'butir', 3],
  ] as const)('%d %s → %s = %d', (jumlah, dari, ke, hasil) => {
    expect(konversiSatuan(jumlah, dari, ke)).toBeCloseTo(hasil, 10);
  });

  it.each([
    ['kg', 'ml'],
    ['g', 'pcs'],
    ['butir', 'pcs'],
    ['bungkus', 'g'],
  ] as const)('%s ↔ %s tidak bisa dikonversi', (dari, ke) => {
    expect(konversiSatuan(1, dari, ke)).toBeNull();
  });
});

describe('ceilKe500', () => {
  it.each([
    [2_889.375, 3_000],
    [2_500, 2_500],
    [2_500.01, 3_000],
    [1, 500],
    [0, 0],
    [-10, 0],
    [0.1 * 3 * 5_000, 1_500], // 1500.0000000000002 tidak naik ke 2.000
  ])('%d → %d', (n, hasil) => {
    expect(ceilKe500(n)).toBe(hasil);
  });
});

describe('hitungHPP: kasus lain', () => {
  it('memakai HPP penuh (tidak dibulatkan) untuk harga saran', () => {
    // HPP penuh 1.000,4 × 1,4995 = 1.500,1 → 2.000; bila HPP dibulatkan dulu: 1.000 × 1,4995 = 1.499,5 → 1.500.
    const h = hitungHPP({
      hasilPerBatch: 10,
      bahan: [],
      tenagaKerja: 10_004,
      overhead: 0,
      kemasanPerUnit: 0,
      penyusutan: [],
      markup: 0.4995,
    });
    expect(h.hppTampil).toBe(1_000);
    expect(h.hargaSaran).toBe(2_000);
    expect(hargaSaran(h.hppTampil, 0.4995)).toBe(1_500);
  });

  it('satuan tidak cocok melempar GalatSatuan', () => {
    const salah: MasukanHPP = {
      ...ES_TEH,
      bahan: [
        {
          nama: 'Telur',
          hargaBeli: 30_000,
          jumlahBeli: 1,
          satuanBeli: 'kg',
          jumlahPakai: 2,
          satuanPakai: 'butir',
        },
      ],
    };
    expect(() => hitungHPP(salah)).toThrow(GalatSatuan);
  });

  it.each([
    [{ ...ES_TEH, hasilPerBatch: 0 }],
    [{ ...ES_TEH, penyusutan: [{ nama: 'Alat', hargaAlat: 1, umurBulan: 0, batchPerBulan: 1 }] }],
    [
      {
        ...ES_TEH,
        bahan: [
          {
            nama: 'X',
            hargaBeli: 1,
            jumlahBeli: 0,
            satuanBeli: 'g' as const,
            jumlahPakai: 1,
            satuanPakai: 'g' as const,
          },
        ],
      },
    ],
  ])('pembagi nol melempar RangeError', (m) => {
    expect(() => hitungHPP(m)).toThrow(RangeError);
  });
});

describe('nilaiHarga', () => {
  it('batas tipis memakai MARKUP_TIPIS = 0,15', () => {
    expect(MARKUP_TIPIS).toBe(0.15);
    expect(nilaiHarga(1_149, 1_000).status).toBe('tipis');
    expect(nilaiHarga(1_150, 1_000).status).toBe('cukup');
    expect(nilaiHarga(1_000, 1_000).status).toBe('tipis');
    expect(nilaiHarga(999, 1_000).status).toBe('rugi');
  });

  it('markupSekarang dihitung dari HPP penuh', () => {
    expect(nilaiHarga(3_000, 2_000).markupSekarang).toBeCloseTo(0.5, 10);
  });

  it('ambang dapat disesuaikan', () => {
    expect(nilaiHarga(1_200, 1_000, 0.3).status).toBe('tipis');
  });

  it('HPP 0 tidak membagi dengan nol', () => {
    expect(nilaiHarga(1_000, 0)).toEqual({ status: 'cukup', markupSekarang: null });
  });
});

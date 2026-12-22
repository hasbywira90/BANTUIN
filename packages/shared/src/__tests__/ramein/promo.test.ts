import { describe, expect, it } from 'vitest';
import {
  batasPromo,
  hargaSetelahDiskon,
  nilaiPromo,
  pilihanDiskon,
} from '../../logic/ramein/promo.js';

describe('Promo Aman', () => {
  it('harga setelah diskon dibulatkan ke atas ke Rp100', () => {
    expect(hargaSetelahDiskon(15_000, 10)).toBe(13_500);
    expect(hargaSetelahDiskon(5_000, 5)).toBe(4_800); // 4.750 → 4.800
    expect(hargaSetelahDiskon(15_000, 0)).toBe(15_000);
  });

  it('diskon maksimal = kelipatan 5% terbesar yang masih untung ≥ 15% dari HPP', () => {
    // HPP 10.000 → batas aman 11.500. 20% → 12.000 (aman), 25% → 11.300 (tidak).
    const b = batasPromo(15_000, 10_000);
    expect(b).toEqual({ hppPerUnit: 10_000, hargaAmanMin: 11_500, diskonMaksPersen: 20 });
    expect(pilihanDiskon(b)).toEqual([5, 10, 15, 20]);
  });

  it('tanpa ruang diskon: 0 dan tidak ada pilihan', () => {
    const b = batasPromo(11_000, 10_000);
    expect(b?.diskonMaksPersen).toBe(0);
    expect(pilihanDiskon(b)).toEqual([]);
  });

  it('HPP atau harga kosong: null', () => {
    expect(batasPromo(15_000, 0)).toBeNull();
    expect(batasPromo(0, 10_000)).toBeNull();
    expect(pilihanDiskon(null)).toEqual([]);
  });

  it('diskon dibatasi 50% walau HPP sangat kecil; chip maksimal 4 terkecil', () => {
    const b = batasPromo(10_000, 100);
    expect(b?.diskonMaksPersen).toBe(50);
    expect(pilihanDiskon(b)).toEqual([5, 10, 15, 20]);
  });

  it('status pilihan diskon: cukup, tipis, rugi', () => {
    expect(nilaiPromo(15_000, 10_000, 20)).toMatchObject({ hargaPromo: 12_000, status: 'cukup' });
    expect(nilaiPromo(15_000, 10_000, 30)).toMatchObject({ hargaPromo: 10_500, status: 'tipis' });
    expect(nilaiPromo(15_000, 10_000, 40)).toMatchObject({
      hargaPromo: 9_000,
      status: 'rugi',
      untungPerUnit: -1_000,
    });
  });
});

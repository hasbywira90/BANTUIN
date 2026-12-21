import { describe, expect, it } from 'vitest';
import { AnggaranHarian } from '../../middleware/anggaran.js';

describe('AnggaranHarian', () => {
  it('habis setelah batas dan reset tepat 00.00 WIB', () => {
    // 2026-12-21 23.59 WIB = 16.59 UTC
    let jam = Date.UTC(2026, 11, 21, 16, 59);
    const anggaran = new AnggaranHarian(2, () => jam);
    expect(anggaran.pakai()).toBe(true);
    expect(anggaran.pakai()).toBe(true);
    expect(anggaran.pakai()).toBe(false);

    jam = Date.UTC(2026, 11, 21, 17, 0); // 00.00 WIB tanggal 22
    expect(anggaran.pakai()).toBe(true);
  });

  it('batas 0 selalu menolak', () => {
    expect(new AnggaranHarian(0).pakai()).toBe(false);
  });
});

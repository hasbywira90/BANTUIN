import { describe, expect, it } from 'vitest';
import { rekomendasiKanal } from '../../logic/ramein/kanal.js';

describe('rekomendasiKanal', () => {
  it('dua kanal dengan satu alasan masing-masing', () => {
    const r = rekomendasiKanal('kuliner');
    expect(r.map((k) => k.kanal)).toEqual(['wa', 'medsos']);
    for (const k of r) expect(k.alasan.length).toBeGreaterThan(0);
  });

  it('kanal yang belum dipakai didahulukan', () => {
    expect(rekomendasiKanal('kuliner', ['wa']).map((k) => k.kanal)).toEqual([
      'medsos',
      'marketplace',
    ]);
    const semua = rekomendasiKanal('fashion', ['wa', 'medsos', 'marketplace']);
    expect(semua.every((k) => k.sudahDipakai)).toBe(true);
  });
});

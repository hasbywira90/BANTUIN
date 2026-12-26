import { describe, expect, it } from 'vitest';
import { DEMO_CONTENT } from '../../demo/ramein.js';
import { ContentReq, ContentRes } from '../../schemas/ramein/api.js';

describe('fixture demo Ramein', () => {
  it('content lolos skema, kalender maks 2 promo, tanpa kata terlarang', () => {
    expect(ContentReq.safeParse(DEMO_CONTENT.masukan).success).toBe(true);
    expect(ContentRes.safeParse(DEMO_CONTENT.respons).success).toBe(true);
    const promo = DEMO_CONTENT.respons.kalender?.filter((k) => k.jenis === 'promo') ?? [];
    expect(promo.length).toBeLessThanOrEqual(2);
    const teks = JSON.stringify(DEMO_CONTENT.respons).toLowerCase();
    for (const kata of [
      'terlaris',
      'terbaik',
      'asli',
      'halal',
      'bpom',
      'tanpa pengawet',
      '100%',
      'dijamin',
    ]) {
      expect(teks).not.toContain(kata);
    }
  });
});

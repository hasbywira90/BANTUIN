import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { buatId } from '../../lib/waktu.js';

afterEach(() => vi.unstubAllGlobals());

describe('buatId', () => {
  it('tetap menghasilkan UUID v4 unik saat randomUUID tidak ada (http://alamat-wifi)', () => {
    const getRandomValues = crypto.getRandomValues.bind(crypto);
    vi.stubGlobal('crypto', { getRandomValues });
    const id = Array.from({ length: 200 }, buatId);
    for (const i of id) expect(z.uuidv4().safeParse(i).success).toBe(true);
    expect(new Set(id).size).toBe(200);
  });
});

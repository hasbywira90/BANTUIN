import { DEMO_PARSE } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { GalatKlien, panggilAI } from '../../api/klien.js';
import { TEKS } from '../../lib/teks.js';
import { fetchTiruan } from '../bantu.js';

describe('panggilAI', () => {
  it('memvalidasi respons dan membaca header mode demo', async () => {
    const { f, panggilan } = fetchTiruan(DEMO_PARSE.respons, { demo: true });
    const hasil = await panggilAI('parse', DEMO_PARSE.masukan, { fetch: f });
    expect(hasil.demo).toBe(true);
    expect(hasil.data.transaksi).toHaveLength(2);
    expect(panggilan[0]?.url).toBe('/api/ai/parse-transactions');
  });

  it('respons yang tidak lolos skema → ai_invalid_output', async () => {
    const { f } = fetchTiruan({ transaksi: 'bukan daftar' });
    await expect(panggilAI('parse', DEMO_PARSE.masukan, { fetch: f })).rejects.toMatchObject({
      kode: 'ai_invalid_output',
    });
  });

  it('galat API dipetakan ke teks DESIGN 9.2', async () => {
    const { f } = fetchTiruan(
      { error: { code: 'quota_exceeded', message: 'x', retryable: false } },
      { status: 429 },
    );
    const galat = await panggilAI('parse', DEMO_PARSE.masukan, { fetch: f }).catch((e) => e);
    expect(galat).toBeInstanceOf(GalatKlien);
    expect(galat.message).toBe(TEKS.kuotaHabis);
  });

  it('jaringan gagal → galat jaringan', async () => {
    const f = (async () => {
      throw new TypeError('gagal');
    }) as unknown as typeof fetch;
    await expect(panggilAI('parse', DEMO_PARSE.masukan, { fetch: f })).rejects.toMatchObject({
      kode: 'jaringan',
    });
  });
});

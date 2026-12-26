import {
  CekinInterpretRes,
  CekinPlanRes,
  ContentRes,
  ParseRes,
  SiapinAskRes,
} from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { PenyediaGemini, keSkemaJson } from '../../ai/gemini.js';
import { GalatKeluaranAI, GalatPenyediaAI } from '../../ai/provider.js';
import { KUNCI_UJI } from '../bantu.js';

const Skema = z.object({ teks: z.string().max(10) });
const opsi = { system: 'sistem', user: 'pengguna', schema: Skema, maxTokens: 50, temperature: 0.2 };

function fetchTiruan(respons: () => Response) {
  const panggilan: Array<{ url: string; init: RequestInit }> = [];
  const f = (async (url: string, init: RequestInit) => {
    panggilan.push({ url, init });
    return respons();
  }) as unknown as typeof fetch;
  return { f, panggilan };
}

const jawabTeks = (text: string, finishReason = 'STOP') =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] }, finishReason }] }), {
    status: 200,
  });

const penyedia = (f: typeof fetch) =>
  new PenyediaGemini({ kunci: KUNCI_UJI, model: 'gemini-uji', fetch: f });

describe('PenyediaGemini', () => {
  it('mengirim permintaan generateContent dengan kunci di header dan skema JSON', async () => {
    const { f, panggilan } = fetchTiruan(() => jawabTeks('{"teks":"halo"}'));
    await expect(penyedia(f).generateJSON(opsi)).resolves.toEqual({ teks: 'halo' });

    const { url, init } = panggilan[0]!;
    expect(url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-uji:generateContent',
    );
    expect(url).not.toContain(KUNCI_UJI);
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe(KUNCI_UJI);
    const body = JSON.parse(init.body as string);
    expect(body.systemInstruction.parts[0].text).toBe('sistem');
    expect(body.contents[0]).toEqual({ role: 'user', parts: [{ text: 'pengguna' }] });
    expect(body.generationConfig).toMatchObject({
      temperature: 0.2,
      maxOutputTokens: 50,
      responseMimeType: 'application/json',
    });
    expect(body.generationConfig.responseJsonSchema.$schema).toBeUndefined();
    expect(body.generationConfig.responseJsonSchema.properties.teks).toBeDefined();
  });

  it('membuang pagar kode dan bagian pikiran', async () => {
    const { f } = fetchTiruan(
      () =>
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { text: 'mikir', thought: true },
                    { text: '```json\n{"teks":"ok"}\n```' },
                  ],
                },
              },
            ],
          }),
        ),
    );
    await expect(penyedia(f).generateJSON(opsi)).resolves.toEqual({ teks: 'ok' });
  });

  it.each([
    ['bukan JSON', () => jawabTeks('bukan json')],
    ['tidak sesuai skema', () => jawabTeks('{"teks":"terlalu panjang sekali"}')],
    ['terpotong', () => jawabTeks('{"teks":"o', 'MAX_TOKENS')],
    ['kosong', () => new Response(JSON.stringify({ candidates: [] }))],
    ['diblokir', () => new Response(JSON.stringify({ promptFeedback: { blockReason: 'SAFETY' } }))],
  ])('keluaran %s → GalatKeluaranAI', async (_n, respons) => {
    const { f } = fetchTiruan(respons);
    await expect(penyedia(f).generateJSON(opsi)).rejects.toBeInstanceOf(GalatKeluaranAI);
  });

  it.each([
    [500, true],
    [503, true],
    [429, false],
    [400, false],
  ])(
    'HTTP %i → GalatPenyediaAI (bisa diulang: %s), isi galat tidak diteruskan',
    async (status, ulang) => {
      const r = new Response(`{"error":{"message":"${KUNCI_UJI}"}}`, { status });
      const { f } = fetchTiruan(() => r);
      const err = await penyedia(f)
        .generateJSON(opsi)
        .catch((e: unknown) => e);
      expect(err).toBeInstanceOf(GalatPenyediaAI);
      expect((err as GalatPenyediaAI).bisaDiulang).toBe(ulang);
      expect((err as Error).message).not.toContain(KUNCI_UJI);
      expect(JSON.stringify(err)).not.toContain(KUNCI_UJI);
    },
  );

  it('galat jaringan bisa diulang, abort tidak', async () => {
    const gagal = (name: string) =>
      (async () => {
        throw Object.assign(new Error('x'), { name });
      }) as unknown as typeof fetch;
    await expect(penyedia(gagal('TypeError')).generateJSON(opsi)).rejects.toMatchObject({
      sebab: 'jaringan',
      bisaDiulang: true,
    });
    await expect(penyedia(gagal('TimeoutError')).generateJSON(opsi)).rejects.toMatchObject({
      sebab: 'waktu_habis',
      bisaDiulang: false,
    });
  });

  // Dengan batas ini Gemini menjawab 400 "too many states for serving", dan Catetin selalu gagal.
  it('skema keluaran tidak membawa batas angka atau daftar panjang yang ditolak Gemini', () => {
    for (const skema of [ParseRes, ContentRes, CekinInterpretRes, CekinPlanRes, SiapinAskRes]) {
      const teks = JSON.stringify(keSkemaJson(skema));
      expect(teks).not.toMatch(/"(exclusive)?(min|max)imum"/i);
      for (const [, n] of teks.matchAll(/"maxItems":(\d+)/g)) expect(Number(n)).toBeLessThan(13);
    }
    // Panjang yang pasti tetap dikirim: 7 hari kalender, 12 aksi rencana.
    expect(JSON.stringify(keSkemaJson(ContentRes))).toContain('"minItems":7,"maxItems":7');
    expect(JSON.stringify(keSkemaJson(CekinPlanRes))).toContain('"minItems":12,"maxItems":12');
  });

  it('skema JSON di-cache per skema', () => {
    expect(keSkemaJson(Skema)).toBe(keSkemaJson(Skema));
  });

  it('batas jumlah item larik tidak dikirim ke Gemini (400 "too many states"), batas lain tetap', () => {
    const Daftar = z.object({
      transaksi: z
        .array(z.object({ item: z.string().max(80) }))
        .min(1)
        .max(20),
    });
    const teks = JSON.stringify(keSkemaJson(Daftar));
    expect(teks).not.toMatch(/maxItems|minItems|\$schema/);
    expect(teks).toContain('"maxLength":80');
    // zod tetap menolak lebih dari 20 item.
    const banyak = { transaksi: Array.from({ length: 21 }, () => ({ item: 'x' })) };
    expect(Daftar.safeParse(banyak).success).toBe(false);
  });
});

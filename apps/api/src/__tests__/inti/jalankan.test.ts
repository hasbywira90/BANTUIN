import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { jalankanAI } from '../../ai/jalankan.js';
import { GalatKeluaranAI, GalatPenyediaAI, type AIProvider } from '../../ai/provider.js';
import { GalatApi } from '../../middleware/galat.js';
import { PenyediaTiruan } from '../bantu.js';

const Skema = z.object({ teks: z.string() });
const dasar = { system: 's', user: 'u', schema: Skema, maxTokens: 10, temperature: 0 };

async function kodeGalat(p: Promise<unknown>) {
  try {
    await p;
  } catch (err) {
    return err instanceof GalatApi ? err.kode : 'lain';
  }
  return null;
}

describe('jalankanAI', () => {
  it('keluaran tidak valid diulang sekali dengan pesan perbaikan', async () => {
    const p = new PenyediaTiruan([{ salah: 1 }, { teks: 'ok' }]);
    await expect(jalankanAI(p, dasar)).resolves.toEqual({ teks: 'ok' });
    expect(p.panggilan).toHaveLength(2);
    expect(p.panggilan[0]?.user).toBe('u');
    expect(p.panggilan[1]?.user).toContain('<perbaikan>');
  });

  it('dua kali tidak valid → ai_invalid_output', async () => {
    const p = new PenyediaTiruan([{ salah: 1 }, { salah: 2 }]);
    expect(await kodeGalat(jalankanAI(p, dasar))).toBe('ai_invalid_output');
    expect(p.panggilan).toHaveLength(2);
  });

  it('pemeriksaan pasca-proses gagal → ulang, lalu galat', async () => {
    const p = new PenyediaTiruan([{ teks: 'x' }, { teks: 'x' }]);
    const periksa = () => ({ pesan: 'salah' });
    expect(await kodeGalat(jalankanAI(p, { ...dasar, periksa }))).toBe('ai_invalid_output');
  });

  it('pemulihan dipakai pada percobaan terakhir', async () => {
    const p = new PenyediaTiruan([{ teks: 'x' }, { teks: 'x' }]);
    const periksa = () => ({ pesan: 'salah', pulihkan: () => ({ teks: 'dipulihkan' }) });
    await expect(jalankanAI(p, { ...dasar, periksa })).resolves.toEqual({ teks: 'dipulihkan' });
  });

  it('5xx diulang sekali lalu ai_unavailable', async () => {
    const p = new PenyediaTiruan([
      new GalatPenyediaAI('status', true, 500),
      new GalatPenyediaAI('status', true, 503),
    ]);
    expect(await kodeGalat(jalankanAI(p, dasar))).toBe('ai_unavailable');
    expect(p.panggilan).toHaveLength(2);
  });

  it('galat tidak dapat diulang (429 penyedia) langsung ai_unavailable', async () => {
    const p = new PenyediaTiruan([new GalatPenyediaAI('status', false, 429), { teks: 'ok' }]);
    expect(await kodeGalat(jalankanAI(p, dasar))).toBe('ai_unavailable');
    expect(p.panggilan).toHaveLength(1);
  });

  it('waktu habis memutus permintaan → ai_unavailable', async () => {
    const lambat: AIProvider = {
      nama: 'lambat',
      generateJSON: ({ signal }) =>
        new Promise((_, tolak) =>
          signal?.addEventListener('abort', () => tolak(new GalatPenyediaAI('waktu_habis', false))),
        ),
    };
    expect(await kodeGalat(jalankanAI(lambat, { ...dasar, batasWaktuMs: 20 }))).toBe(
      'ai_unavailable',
    );
  });

  it('galat keluaran AI dikirim balik sebagai perbaikan', async () => {
    const p = new PenyediaTiruan([new GalatKeluaranAI('Keluaran bukan JSON'), { teks: 'ok' }]);
    await jalankanAI(p, dasar);
    expect(p.panggilan[1]?.user).toContain('Keluaran bukan JSON');
  });
});

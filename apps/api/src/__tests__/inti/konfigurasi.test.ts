import { describe, expect, it } from 'vitest';
import { GalatKonfigurasi, muatKonfigurasi } from '../../konfigurasi.js';

describe('muatKonfigurasi', () => {
  it('mode demo tidak butuh kunci', () => {
    const k = muatKonfigurasi({ DEMO_MODE: 'true' });
    expect(k).toMatchObject({ modeDemo: true, ai: null, port: 3000, anggaranHarian: 500 });
  });

  it('mode live gagal cepat dan hanya menyebut nama variabel yang kurang', () => {
    let pesan = '';
    try {
      muatKonfigurasi({ AI_API_KEY: 'rahasia-jangan-bocor' });
    } catch (err) {
      expect(err).toBeInstanceOf(GalatKonfigurasi);
      pesan = (err as Error).message;
    }
    expect(pesan).toContain('AI_PROVIDER');
    expect(pesan).toContain('AI_MODEL');
    expect(pesan).not.toContain('AI_API_KEY');
    expect(pesan).not.toContain('rahasia-jangan-bocor');
  });

  it('nilai kosong dianggap tidak diisi', () => {
    expect(() => muatKonfigurasi({ AI_PROVIDER: 'gemini', AI_API_KEY: '', AI_MODEL: 'm' })).toThrow(
      /AI_API_KEY/,
    );
  });

  it('menolak penyedia yang belum didukung', () => {
    expect(() => muatKonfigurasi({ AI_PROVIDER: 'lain', AI_API_KEY: 'k', AI_MODEL: 'm' })).toThrow(
      /belum didukung/,
    );
  });

  it('membaca konfigurasi live lengkap', () => {
    const k = muatKonfigurasi({
      PORT: '8080',
      ALLOWED_ORIGIN: 'https://a.id, https://b.id',
      AI_PROVIDER: 'gemini',
      AI_API_KEY: 'k',
      AI_MODEL: 'm',
      DAILY_AI_BUDGET: '20',
      NODE_ENV: 'production',
    });
    expect(k).toEqual({
      port: 8080,
      asalDiizinkan: ['https://a.id', 'https://b.id'],
      modeDemo: false,
      anggaranHarian: 20,
      produksi: true,
      ai: { penyedia: 'gemini', kunci: 'k', model: 'm' },
    });
  });

  it('galat validasi tidak mencetak nilai', () => {
    expect(() => muatKonfigurasi({ DEMO_MODE: 'true', PORT: 'bukan-angka' })).toThrow(
      /^Variabel lingkungan tidak valid: PORT$/,
    );
  });
});

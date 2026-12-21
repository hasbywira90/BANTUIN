import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { angkaAsing, nilaiToken } from '../../ai/periksa-angka.js';
import { PenyediaTiruan, appUji } from '../bantu.js';

const masukan = {
  jenis: 'laporan',
  angka: { pemasukan: 1_250_000, pengeluaran: 400_000, labaBersih: 850_000 },
  konteks: { periode: 'mingguan' },
};

describe('pemeriksa angka', () => {
  it('membaca format angka Indonesia', () => {
    expect(nilaiToken('398.000')).toBe(398_000);
    expect(nilaiToken('1.250.000')).toBe(1_250_000);
    expect(nilaiToken('12,5')).toBe(12.5);
    expect(nilaiToken('7')).toBe(7);
  });

  it('menemukan angka yang tidak ada di masukan', () => {
    expect(angkaAsing('Untung Rp850.000 dari Rp1.250.000', [1_250_000, 850_000])).toEqual([]);
    expect(angkaAsing('Untung Rp900.000', [850_000])).toEqual([900_000]);
    expect(angkaAsing('Margin 18,7%', [18.66])).toEqual([]);
  });
});

describe('POST /api/ai/explain', () => {
  it('angka asing → ulang dengan perbaikan, lalu lolos', async () => {
    const penyedia = new PenyediaTiruan([
      { penjelasan: 'Untung Kakak Rp900.000 minggu ini.' },
      { penjelasan: 'Untung bersih Kakak Rp850.000 minggu ini.' },
    ]);
    const { app } = appUji({ penyedia });
    const res = await request(app).post('/api/ai/explain').send(masukan);
    expect(res.status).toBe(200);
    expect(res.body.penjelasan).toContain('Rp850.000');
    expect(penyedia.panggilan[1]?.user).toContain('900000');
  });

  it('angka asing dua kali → 502', async () => {
    const salah = { penjelasan: 'Untung Rp1.000.000.' };
    const { app } = appUji({ penyedia: new PenyediaTiruan([salah, salah]) });
    const res = await request(app).post('/api/ai/explain').send(masukan);
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('ai_invalid_output');
  });
});

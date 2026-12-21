import { DEMO_SIAPIN_SUMMARY } from '@bantuin/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { PenyediaTiruan, appUji } from '../bantu.js';

const masukan = { ...DEMO_SIAPIN_SUMMARY.masukan, namaUsaha: 'Warung Uji' };

describe('POST /api/ai/siapin/summary', () => {
  it('angka yang tidak ada di data → ulang, lalu lolos', async () => {
    const penyedia = new PenyediaTiruan([
      { narasi: 'Pemasukan sekitar Rp5.000.000 per bulan.' },
      { narasi: 'Dari catatan 2 bulan, rata-rata pemasukan Rp3.000.000 per bulan.' },
    ]);
    const res = await request(appUji({ penyedia }).app)
      .post('/api/ai/siapin/summary')
      .send(masukan);
    expect(res.status).toBe(200);
    expect(res.body.narasi).toContain('Rp3.000.000');
  });

  it('jumlahBulanTercatat 0 wajib menyebut data masih sedikit', async () => {
    const tanpa = { narasi: 'Warung Uji adalah usaha kuliner.' };
    const penyedia = new PenyediaTiruan([tanpa, { narasi: 'Data penjualan masih sedikit.' }]);
    const res = await request(appUji({ penyedia }).app)
      .post('/api/ai/siapin/summary')
      .send({ ...masukan, jumlahBulanTercatat: 0, rataRataPemasukanBulanan: 0 });
    expect(res.status).toBe(200);
    expect(res.body.narasi).toMatch(/sedikit/);
    expect(penyedia.panggilan[1]?.user).toContain('masih sedikit');
  });
});

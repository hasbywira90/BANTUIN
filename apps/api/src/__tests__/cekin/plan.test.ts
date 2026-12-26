import { DEMO_CEKIN_PLAN } from '@bantuin/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { PenyediaTiruan, appUji } from '../bantu.js';

const { masukan } = DEMO_CEKIN_PLAN;
const masukanLive = { ...masukan, jenisUsaha: 'jasa' };
const alasanLengkap = masukan.aksi.map((a) => ({ id: a.id, alasan: `Alasan ${a.id}` }));

describe('POST /api/ai/cekin/plan', () => {
  it('id aksi diubah AI → ulang, lalu 502 bila tetap berbeda', async () => {
    const ubah = {
      ringkasan: 'r',
      alasan: [...alasanLengkap.slice(1), { id: 'RAM-A9', alasan: 'baru' }],
    };
    const penyedia = new PenyediaTiruan([ubah, ubah]);
    const { app } = appUji({ penyedia });
    const res = await request(app).post('/api/ai/cekin/plan').send(masukanLive);
    expect(res.status).toBe(502);
    expect(penyedia.panggilan[1]?.user).toContain('id tidak dikenal: RAM-A9');
  });

  it('alasan diurutkan mengikuti urutan aksi dari kode', async () => {
    const penyedia = new PenyediaTiruan([{ ringkasan: 'r', alasan: [...alasanLengkap].reverse() }]);
    const { app } = appUji({ penyedia });
    const res = await request(app).post('/api/ai/cekin/plan').send(masukanLive);
    expect(res.status).toBe(200);
    expect(res.body.alasan.map((a: { id: string }) => a.id)).toEqual(masukan.aksi.map((a) => a.id));
  });
});

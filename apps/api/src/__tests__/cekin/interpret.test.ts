import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { PenyediaTiruan, appUji } from '../bantu.js';

describe('POST /api/ai/cekin/interpret', () => {
  it('meneruskan jawaban AI yang lolos skema', async () => {
    const jawaban = {
      jenisUsaha: 'fashion',
      kanalJual: ['medsos'],
      rutinPromosi: 0,
      pencatatan: null,
      tahuUntung: null,
      nib: null,
      nyamanPonsel: null,
    };
    const penyedia = new PenyediaTiruan([{ jawaban }]);
    const { app } = appUji({ penyedia });
    const res = await request(app)
      .post('/api/ai/cekin/interpret')
      .send({ teks: 'jualan baju di IG tiap minggu posting' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ jawaban });
    expect(penyedia.panggilan[0]?.user).toContain('<pesan_pengguna>');
  });
});

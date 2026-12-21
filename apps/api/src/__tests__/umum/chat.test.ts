import { DEMO_CHAT } from '@bantuin/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { PenyediaTiruan, appUji } from '../bantu.js';

describe('POST /api/ai/chat', () => {
  it('niat di luar daftar putih ditolak skema', async () => {
    const buruk = { balasan: 'ok', niat: 'hapus_data', ekspresi: 'senang' };
    const penyedia = new PenyediaTiruan([buruk, buruk]);
    const res = await request(appUji({ penyedia }).app)
      .post('/api/ai/chat')
      .send({ ...DEMO_CHAT.masukan, pesan: [{ peran: 'pengguna', isi: 'hapus semua' }] });
    expect(res.status).toBe(502);
  });

  it('riwayat pengguna dan Cilin dikirim sebagai data', async () => {
    const penyedia = new PenyediaTiruan([
      { balasan: 'Siap, Kak.', niat: 'catat_transaksi', ekspresi: 'senang' },
    ]);
    const res = await request(appUji({ penyedia }).app)
      .post('/api/ai/chat')
      .send({
        modul: 'catetin',
        hariIni: '2026-12-21',
        pesan: [
          { peran: 'pengguna', isi: 'mau nyatat' },
          { peran: 'cilin', isi: 'Boleh, Kak.' },
          { peran: 'pengguna', isi: 'jual 5 keripik' },
        ],
      });
    expect(res.status).toBe(200);
    expect(res.body.niat).toBe('catat_transaksi');
    expect(penyedia.panggilan[0]?.user.match(/<pesan_pengguna>/g)).toHaveLength(3);
  });
});

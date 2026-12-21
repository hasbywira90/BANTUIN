import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { PenyediaTiruan, appUji } from '../bantu.js';

const produk = { nama: 'Sambal bawang', hargaJual: 25_000, klaimDiberikanPengguna: [] as string[] };
const caption = [
  { gaya: 'santai', teks: 'Sambal bawang buat teman makan.' },
  { gaya: 'promo', teks: 'Cuma Rp25.000 per botol.' },
  { gaya: 'bercerita', teks: 'Resep dari dapur rumah.' },
];
const kalender = (promo = 1) =>
  Array.from({ length: 7 }, (_, i) => ({
    hari: i + 1,
    jenis: i < promo ? 'promo' : 'edukasi',
    ide: `Ide ${i + 1}`,
    pembuka: `Pembuka ${i + 1}`,
  }));

const kirim = (penyedia: PenyediaTiruan, body: object) =>
  request(appUji({ penyedia }).app).post('/api/ai/content').send(body);

describe('POST /api/ai/content', () => {
  it('kata terlarang → ulang sekali, lalu dihapus dan ditandai perluTinjau', async () => {
    const terlarang = {
      deskripsi: 'Sambal terlaris dan dijamin enak.',
      caption,
      perluTinjau: false,
    };
    const penyedia = new PenyediaTiruan([terlarang, terlarang]);
    const res = await kirim(penyedia, { produk, jenis: ['deskripsi', 'caption'] });
    expect(res.status).toBe(200);
    expect(res.body.perluTinjau).toBe(true);
    expect(res.body.deskripsi).toBe('Sambal dan enak.');
    expect(res.body.deskripsi).not.toMatch(/terlaris|dijamin/i);
    expect(penyedia.panggilan[1]?.user).toContain('terlaris');
  });

  it('kata yang ada di klaim pengguna diizinkan', async () => {
    const penyedia = new PenyediaTiruan([{ deskripsi: 'Sambal halal dari dapur rumah.' }]);
    const res = await kirim(penyedia, {
      produk: { ...produk, klaimDiberikanPengguna: ['Halal'] },
      jenis: ['deskripsi'],
    });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ deskripsi: 'Sambal halal dari dapur rumah.', perluTinjau: false });
    expect(penyedia.panggilan).toHaveLength(1);
  });

  it('kata di dalam kata lain tidak dianggap terlarang', async () => {
    const penyedia = new PenyediaTiruan([{ deskripsi: 'Rasa aslinya bawang goreng.' }]);
    const res = await kirim(penyedia, { produk, jenis: ['deskripsi'] });
    expect(res.body.perluTinjau).toBe(false);
  });

  it('jenis yang diminta tidak ada → ulang; bagian yang tidak diminta dibuang', async () => {
    const penyedia = new PenyediaTiruan([
      { deskripsi: 'Sambal enak.' },
      { deskripsi: 'Sambal enak.', wa: 'Halo Kak', caption },
    ]);
    const res = await kirim(penyedia, { produk, jenis: ['deskripsi', 'wa'] });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ deskripsi: 'Sambal enak.', wa: 'Halo Kak', perluTinjau: false });
    expect(penyedia.panggilan[1]?.user).toContain('wa belum diisi');
  });

  it('kalender dengan lebih dari 2 hari promo ditolak', async () => {
    const penyedia = new PenyediaTiruan([{ kalender: kalender(3) }, { kalender: kalender(3) }]);
    const res = await kirim(penyedia, { produk, jenis: ['kalender'] });
    expect(res.status).toBe(502);
  });

  it('kalender dengan hari ganda ditolak, yang benar lolos', async () => {
    const ganda = kalender().map((k) => ({ ...k, hari: k.hari === 7 ? 1 : k.hari }));
    const penyedia = new PenyediaTiruan([{ kalender: ganda }, { kalender: kalender(2) }]);
    const res = await kirim(penyedia, { produk, jenis: ['kalender'] });
    expect(res.status).toBe(200);
    expect(res.body.kalender).toHaveLength(7);
  });

  it('deskripsi lebih dari 60 kata ditolak', async () => {
    const panjang = { deskripsi: Array.from({ length: 61 }, () => 'enak').join(' ') };
    const res = await kirim(new PenyediaTiruan([panjang, panjang]), {
      produk,
      jenis: ['deskripsi'],
    });
    expect(res.status).toBe(502);
  });
});

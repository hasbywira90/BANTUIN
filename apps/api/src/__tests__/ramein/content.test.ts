import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEMO_CONTENT_TUTUP, DEMO_CONTENT_TUTUP_PROMO } from '@bantuin/shared';
import { keSkemaJson } from '../../ai/gemini.js';
import { PenyediaTiruan, appDemo, appUji } from '../bantu.js';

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
    expect(penyedia.panggilan).toHaveLength(2);
    expect(penyedia.panggilan[1]?.user).toContain('<perbaikan>');
  });

  it('AI hanya ditawari bagian yang diminta, dan semuanya wajib', async () => {
    const penyedia = new PenyediaTiruan([{ deskripsi: 'Sambal enak.', wa: 'Halo Kak' }]);
    await kirim(penyedia, { produk, jenis: ['deskripsi', 'wa'] });
    const skema = keSkemaJson(penyedia.panggilan[0]!.schema) as Record<string, object>;
    expect(Object.keys(skema.properties!)).toEqual(['deskripsi', 'wa', 'perluTinjau']);
    expect(skema.required).toEqual(['deskripsi', 'wa']);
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

  describe('Promo Aman (RAM-09)', () => {
    const promo = { diskonPersen: 10, hargaPromo: 22_500 };

    it('promo dikirim ke AI sebagai data; harga promo yang cocok lolos tanpa ulang', async () => {
      const penyedia = new PenyediaTiruan([
        { wa: 'Promo sambal bawang diskon 10%: Rp22.500, biasanya Rp25.000.' },
      ]);
      const res = await kirim(penyedia, { produk, jenis: ['wa'], promo });
      expect(res.status).toBe(200);
      expect(res.body.perluTinjau).toBe(false);
      expect(penyedia.panggilan).toHaveLength(1);
      expect(penyedia.panggilan[0]?.user).toContain('<promo>');
      expect(penyedia.panggilan[0]?.user).toContain('22500');
    });

    it('hargaPromo tidak cocok dengan diskon → validation_error, AI tidak dipanggil', async () => {
      const penyedia = new PenyediaTiruan([]);
      const res = await kirim(penyedia, {
        produk,
        jenis: ['wa'],
        promo: { diskonPersen: 10, hargaPromo: 20_000 },
      });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('validation_error');
      expect(penyedia.panggilan).toHaveLength(0);
    });

    it('harga atau diskon karangan → ulang sekali, lalu ditandai perluTinjau', async () => {
      const ngarang = { wa: 'Diskon 30%! Sambal bawang cuma Rp17.500.' };
      const penyedia = new PenyediaTiruan([ngarang, ngarang]);
      const res = await kirim(penyedia, { produk, jenis: ['wa'], promo });
      expect(res.status).toBe(200);
      expect(res.body.perluTinjau).toBe(true);
      expect(penyedia.panggilan).toHaveLength(2);
      expect(penyedia.panggilan[1]?.user).toMatch(/harga 17500.*diskon 30%/);
    });

    it('tanpa promo: diskon apa pun dianggap karangan; jumlah kecil bukan harga', async () => {
      const penyedia = new PenyediaTiruan([
        { wa: 'Beli 2 botol sambal bawang Rp25.000 per botol, ada diskon 5%.' },
        { wa: 'Beli 2 botol sambal bawang Rp25.000 per botol.' },
      ]);
      const res = await kirim(penyedia, { produk, jenis: ['wa'] });
      expect(res.body).toEqual({
        wa: 'Beli 2 botol sambal bawang Rp25.000 per botol.',
        perluTinjau: false,
      });
      expect(penyedia.panggilan).toHaveLength(2);
    });

    it('mode demo: contoh Tutup Toko dengan dan tanpa promo', async () => {
      const app = appDemo().app;
      const biasa = await request(app).post('/api/ai/content').send(DEMO_CONTENT_TUTUP.masukan);
      expect(biasa.body.wa).toBe(DEMO_CONTENT_TUTUP.respons.wa);
      const diskon = await request(app)
        .post('/api/ai/content')
        .send(DEMO_CONTENT_TUTUP_PROMO.masukan);
      expect(diskon.body.wa).toBe(DEMO_CONTENT_TUTUP_PROMO.respons.wa);
      expect(diskon.body.wa).toContain('Rp4.500');
    });
  });
});

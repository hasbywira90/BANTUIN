import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { cariKb, token } from '../../kb/cari.js';
import { muatKb, type EntriKb } from '@bantuin/shared';
import { JAWABAN_TIDAK_YAKIN } from '../../routes/siapin/ask.js';
import { PenyediaTiruan, appUji } from '../bantu.js';

const sumberResmi = {
  judul: 'Halaman resmi uji',
  url: 'https://contoh.go.id/nib',
  diverifikasiPada: '2026-12-01',
};
const kbUji: EntriKb[] = [
  {
    id: 'nib-uji',
    tujuan: 'nib',
    judul: 'Mengurus NIB',
    ringkasan: 'NIB didaftarkan secara daring lewat sistem perizinan.',
    langkah: ['Buat akun', 'Isi data usaha'],
    dokumen: [],
    sumber: [sumberResmi],
  },
];

describe('basis pengetahuan', () => {
  it('berkas KB bawaan lolos skema dan memuat tiga tujuan', () => {
    const kb = muatKb();
    expect(kb.map((e) => e.judul)).toEqual(['Mengurus NIB', 'Mengajukan KUR', 'Mengurus PIRT']);
  });

  it('teks penanda [ISI ...] tidak ikut dicari', () => {
    expect(token('[ISI dari sumber resmi] daftar NIB')).toEqual(['daftar', 'nib']);
  });

  it('pertanyaan di luar KB tidak menemukan konteks', () => {
    expect(cariKb(muatKb(), 'Bagaimana cara ekspor ke Jepang?')).toEqual([]);
    expect(cariKb(kbUji, 'cara daftar NIB gimana')[0]?.entri.id).toBe('nib-uji');
  });
});

describe('POST /api/ai/siapin/ask', () => {
  it('di luar KB → yakin=false dengan teks DESIGN 9.2, tanpa memanggil AI', async () => {
    const penyedia = new PenyediaTiruan();
    const { app } = appUji({ penyedia, kb: kbUji });
    const res = await request(app)
      .post('/api/ai/siapin/ask')
      .send({ pertanyaan: 'Berapa pajak ekspor kopi ke Jepang?' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ jawaban: JAWABAN_TIDAK_YAKIN, yakin: false, sumber: [] });
    expect(penyedia.panggilan).toHaveLength(0);
  });

  it('sumber hanya dari KB; sumber karangan AI dibuang', async () => {
    const penyedia = new PenyediaTiruan([
      {
        jawaban: 'Daftar NIB secara daring ya, Kak.',
        yakin: true,
        sumber: [
          { judul: 'karangan', url: 'https://palsu.example/nib', diverifikasiPada: '2026-01-01' },
          { judul: 'diganti AI', url: sumberResmi.url, diverifikasiPada: '2020-01-01' },
        ],
      },
    ]);
    const { app } = appUji({ penyedia, kb: kbUji });
    const res = await request(app)
      .post('/api/ai/siapin/ask')
      .send({ pertanyaan: 'Cara daftar NIB?' });
    expect(res.status).toBe(200);
    expect(res.body.sumber).toEqual([sumberResmi]);
    expect(res.body.yakin).toBe(true);
    expect(penyedia.panggilan[0]?.user).toContain('<konteks>');
    expect(penyedia.panggilan[0]?.system).toContain('Kamu adalah Cilin,');
    expect(penyedia.panggilan[0]?.system).not.toMatch(/kancil/i);
  });

  it('tanpa sumber terverifikasi, jawaban tidak boleh yakin', async () => {
    const penyedia = new PenyediaTiruan([{ jawaban: 'x', yakin: true, sumber: [] }]);
    const { app } = appUji({ penyedia, kb: kbUji });
    const res = await request(app)
      .post('/api/ai/siapin/ask')
      .send({ pertanyaan: 'Cara daftar NIB?' });
    expect(res.body.yakin).toBe(false);
  });

  it('KB bawaan masih berisi penanda: URL tidak valid tidak pernah dikirim sebagai sumber', async () => {
    const penyedia = new PenyediaTiruan([
      {
        jawaban: 'x',
        yakin: true,
        sumber: [{ judul: 'a', url: 'https://x.id', diverifikasiPada: '2026-12-01' }],
      },
    ]);
    const { app } = appUji({ penyedia });
    const res = await request(app)
      .post('/api/ai/siapin/ask')
      .send({ pertanyaan: 'Syarat mengajukan KUR apa?', tujuan: 'kur' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ yakin: false, sumber: [] });
  });

  it('produksi: draf yang belum diverifikasi tidak dikirim ke AI', async () => {
    const draf: EntriKb = {
      ...kbUji[0]!,
      dokumen: [{ id: 'ktp', nama: 'KTP' }],
      sumber: [{ ...sumberResmi, diverifikasiPada: '2026-12-DD' }],
    };
    const tanya = async (entri: EntriKb) => {
      const penyedia = new PenyediaTiruan([{ jawaban: 'x', yakin: false, sumber: [] }]);
      const { app } = appUji({ penyedia, kb: [entri], konfigurasi: { produksi: true } });
      const res = await request(app)
        .post('/api/ai/siapin/ask')
        .send({ pertanyaan: 'Cara daftar NIB?', tujuan: 'nib' });
      return { body: res.body, panggilan: penyedia.panggilan.length };
    };
    expect(await tanya(draf)).toEqual({
      body: { jawaban: JAWABAN_TIDAK_YAKIN, yakin: false, sumber: [] },
      panggilan: 0,
    });
    // Pembanding: entri yang sama dengan tanggal lengkap tetap dipakai.
    expect((await tanya({ ...draf, sumber: [sumberResmi] })).panggilan).toBe(1);
  });
});

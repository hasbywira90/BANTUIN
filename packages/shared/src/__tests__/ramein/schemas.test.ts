/** Uji kontrak skema Ramein: content (3.4). */
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { ContentReq, ContentRes } from '../../schemas/ramein/api.js';

const gagal = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(false);

describe('3.4 content', () => {
  const REQ = {
    produk: {
      nama: 'Keripik singkong pedas manis',
      hargaJual: 15000,
      targetPembeli: 'anak sekolah',
      klaimDiberikanPengguna: ['tanpa MSG'],
    },
    jenis: ['deskripsi', 'caption', 'wa', 'kalender'],
  };

  it('menerima contoh demo dan mengisi nilai bawaan', () => {
    const hasil = ContentReq.parse(REQ);
    expect(hasil.nada).toBe('santai');
    const tanpaKlaim = ContentReq.parse({ ...REQ, produk: { nama: 'Kopi', hargaJual: 5000 } });
    expect(tanpaKlaim.produk.klaimDiberikanPengguna).toEqual([]);
  });

  it('menolak harga 0, jenis kosong, nada tak dikenal', () => {
    gagal(ContentReq, { ...REQ, produk: { ...REQ.produk, hargaJual: 0 } });
    gagal(ContentReq, { ...REQ, jenis: [] });
    gagal(ContentReq, { ...REQ, nada: 'marah' });
  });

  const kalender = Array.from({ length: 7 }, (_, i) => ({
    hari: i + 1,
    jenis: 'edukasi',
    ide: 'Cara menyimpan keripik',
    pembuka: 'Kak, tahu nggak?',
  }));
  const caption = [
    { gaya: 'santai', teks: 'a' },
    { gaya: 'promo', teks: 'b' },
    { gaya: 'bercerita', teks: 'c' },
  ];

  it('respons', () => {
    const r = ContentRes.parse({ deskripsi: 'Renyah.', caption, wa: 'Halo Kak', kalender });
    expect(r.perluTinjau).toBe(false);
    gagal(ContentRes, { caption: caption.slice(0, 2) });
    gagal(ContentRes, { kalender: kalender.slice(0, 6) });
    gagal(ContentRes, { kalender: kalender.map((k) => ({ ...k, hari: 8 })) });
  });
});

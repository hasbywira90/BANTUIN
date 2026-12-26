import { susunRencana, type KodeAksi, type Temuan } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { isiTemuan, perluPengingatEkspor, pilihSaran } from '../../components/beranda/saran.js';

const rencana = susunRencana({
  pemasaran: 'prioritas',
  keuangan: 'prioritas',
  legalitas: 'perlu_perhatian',
  digital: 'aman',
});

describe('saran Cilin', () => {
  it('tanpa Cekin: ajak cek kondisi', () => {
    expect(pilihSaran(null, new Set(), 1)).toEqual({ jenis: 'cekin' });
  });

  it('langkah pertama minggu berjalan yang belum selesai; yang terdeteksi dilewati', () => {
    const awal = pilihSaran(rencana, new Set(), 1);
    expect(awal.jenis === 'langkah' && awal.aksi.id).toBe(rencana[0]!.aksiId);
    const lewat = pilihSaran(rencana, new Set([rencana[0]!.aksiId as KodeAksi]), 1);
    expect(lewat.jenis === 'langkah' && lewat.aksi.id).toBe(rencana[1]!.aksiId);
  });

  it('semua selesai → beres', () => {
    expect(
      pilihSaran(
        rencana.map((l) => ({ ...l, selesai: true })),
        new Set(),
        4,
      ),
    ).toEqual({ jenis: 'beres' });
  });
});

describe('temuan dari catatan (UMU-11)', () => {
  const rugi: Temuan = { jenis: 'harga_rugi', item: 'es teh', harga: 1_500, hppPerUnit: 1_926.25 };
  const belum: Temuan = { jenis: 'belum_hpp', item: 'es teh' };

  it('temuan mendahului langkah rencana', () => {
    expect(pilihSaran(rencana, new Set(), 1, [rugi, belum])).toEqual({
      jenis: 'temuan',
      temuan: rugi,
    });
    expect(pilihSaran(rencana, new Set(), 1, [belum])).toEqual({ jenis: 'temuan', temuan: belum });
  });

  it('sebelum Cekin: masalah mendesak tampil, ajakan hitung HPP tidak menutupi Cekin', () => {
    expect(pilihSaran(null, new Set(), 1, [rugi]).jenis).toBe('temuan');
    expect(pilihSaran(null, new Set(), 1, [belum])).toEqual({ jenis: 'cekin' });
  });

  it('kalimat memuat angka dari kode dan tombol ke produknya', () => {
    const isi = isiTemuan(rugi);
    expect(isi.teks.replace(/\s/g, ' ')).toBe(
      'Es teh dijual Rp 1.500, padahal modalnya Rp 1.926. Tiap laku malah rugi, Kak.',
    );
    expect(isi.ke).toBe('/app/catetin/hpp?produk=es+teh');
    expect(isiTemuan({ jenis: 'penjualan_turun', persen: 30, andalan: 'keripik' })).toMatchObject({
      ke: '/app/ramein?produk=keripik',
      aksi: 'Bikin promo',
    });
  });
});

describe('pengingat ekspor', () => {
  const sekarang = new Date('2026-12-21T10:00:00+07:00');
  it('tanpa data: tidak muncul', () => {
    expect(perluPengingatEkspor({ dataPertama: null, eksporTerakhir: null, sekarang })).toBe(false);
  });
  it('data pertama ≥ 7 hari dan belum pernah ekspor: muncul', () => {
    expect(
      perluPengingatEkspor({
        dataPertama: '2026-12-14T09:00:00+07:00',
        eksporTerakhir: null,
        sekarang,
      }),
    ).toBe(true);
    expect(
      perluPengingatEkspor({
        dataPertama: '2026-12-18T09:00:00+07:00',
        eksporTerakhir: null,
        sekarang,
      }),
    ).toBe(false);
  });
  it('ekspor terakhir < 7 hari: tidak muncul', () => {
    expect(
      perluPengingatEkspor({
        dataPertama: '2026-11-01T09:00:00+07:00',
        eksporTerakhir: '2026-12-20T09:00:00.000Z',
        sekarang,
      }),
    ).toBe(false);
  });
});

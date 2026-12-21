import { susunRencana, type KodeAksi } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { perluPengingatEkspor, pilihSaran } from '../../components/beranda/saran.js';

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

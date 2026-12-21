import { describe, expect, it } from 'vitest';
import {
  hitungSkorArea,
  hitungStatusArea,
  nilaiCekin,
  skorKanal,
  statusDariRasio,
  urutanFokus,
} from '../../logic/cekin/cekin.js';
import type { JawabanCekin } from '../../schemas/cekin/data.js';

const TERBAIK: JawabanCekin = {
  jenisUsaha: 'kuliner',
  kanalJual: ['wa', 'marketplace'],
  rutinPromosi: 0,
  pencatatan: 0,
  tahuUntung: 0,
  nib: 0,
  nyamanPonsel: 0,
};

const TERBURUK: JawabanCekin = {
  jenisUsaha: 'kuliner',
  kanalJual: ['langsung'],
  rutinPromosi: 2,
  pencatatan: 2,
  tahuUntung: 2,
  nib: 2,
  nyamanPonsel: 2,
};

describe('skorKanal', () => {
  it.each([
    [['wa', 'medsos'], 0],
    [['wa', 'medsos', 'marketplace', 'langsung'], 0],
    [['wa'], 1],
    [['marketplace', 'langsung', 'reseller'], 1],
    [['wa', 'wa'], 1], // duplikat tidak dihitung dua kali
    [['langsung', 'reseller'], 2],
    [[], 2],
  ] as const)('%j → %i', (kanal, skor) => {
    expect(skorKanal(kanal)).toBe(skor);
  });
});

describe('statusDariRasio', () => {
  it.each([
    [0, 'aman'],
    [0.25, 'aman'],
    [0.26, 'perlu_perhatian'],
    [0.5, 'perlu_perhatian'],
    [0.51, 'prioritas'],
    [1, 'prioritas'],
  ] as const)('%d → %s', (rasio, status) => {
    expect(statusDariRasio(rasio)).toBe(status);
  });
});

describe('mesin Cekin (CEK-02)', () => {
  it('jawaban terbaik → empat area aman', () => {
    expect(hitungStatusArea(TERBAIK)).toEqual({
      pemasaran: 'aman',
      keuangan: 'aman',
      legalitas: 'aman',
      digital: 'aman',
    });
  });

  it('jawaban terburuk → empat area prioritas, urutan Pemasaran, Keuangan, Legalitas, Digital', () => {
    const hasil = nilaiCekin(TERBURUK);
    expect(hasil.skor).toEqual({ pemasaran: 4, keuangan: 4, legalitas: 2, digital: 2 });
    expect(Object.values(hasil.status)).toEqual([
      'prioritas',
      'prioritas',
      'prioritas',
      'prioritas',
    ]);
    expect(hasil.urutanFokus).toEqual(['pemasaran', 'keuangan', 'legalitas', 'digital']);
  });

  it('skor area dan status campuran', () => {
    const j: JawabanCekin = {
      ...TERBAIK,
      kanalJual: ['wa'], // 1
      rutinPromosi: 0, // pemasaran 1/4 = 25% → aman
      pencatatan: 1,
      tahuUntung: 1, // keuangan 2/4 = 50% → perlu perhatian
      nib: 1, // legalitas 1/2 = 50% → perlu perhatian
      nyamanPonsel: 2, // digital 2/2 → prioritas
    };
    expect(hitungSkorArea(j)).toEqual({ pemasaran: 1, keuangan: 2, legalitas: 1, digital: 2 });
    const hasil = nilaiCekin(j);
    expect(hasil.status).toEqual({
      pemasaran: 'aman',
      keuangan: 'perlu_perhatian',
      legalitas: 'perlu_perhatian',
      digital: 'prioritas',
    });
    expect(hasil.urutanFokus).toEqual(['digital', 'keuangan', 'legalitas', 'pemasaran']);
  });

  it('deterministik: jawaban identik → hasil identik', () => {
    const a = nilaiCekin(TERBURUK);
    const b = nilaiCekin({ ...TERBURUK, kanalJual: [...TERBURUK.kanalJual] });
    expect(b).toEqual(a);
    expect(nilaiCekin(TERBURUK)).toEqual(a);
  });

  it('jenis usaha (Q1) tidak memengaruhi skor', () => {
    expect(nilaiCekin({ ...TERBURUK, jenisUsaha: 'jasa' })).toEqual(nilaiCekin(TERBURUK));
  });

  it('urutan fokus semua aman = urutan pemecah seri', () => {
    expect(urutanFokus(hitungStatusArea(TERBAIK))).toEqual([
      'pemasaran',
      'keuangan',
      'legalitas',
      'digital',
    ]);
  });
});

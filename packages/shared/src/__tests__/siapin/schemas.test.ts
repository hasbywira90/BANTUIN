/** Uji kontrak skema Siapin: ask (3.7) dan summary (3.8). */
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import {
  SiapinAskReq,
  SiapinAskRes,
  SiapinSummaryReq,
  SiapinSummaryRes,
} from '../../schemas/siapin/api.js';

const lolos = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(true);
const gagal = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(false);

describe('3.7 siapin/ask', () => {
  it('kontrak', () => {
    lolos(SiapinAskReq, { pertanyaan: 'Aku mau ngajuin KUR, perlu apa aja?', tujuan: 'kur' });
    gagal(SiapinAskReq, { pertanyaan: '', tujuan: 'kur' });
    gagal(SiapinAskReq, { pertanyaan: 'x', tujuan: 'sim' });
    const sumber = {
      judul: 'Halaman resmi',
      url: 'https://example.go.id/kur',
      diverifikasiPada: '2026-12-20',
    };
    lolos(SiapinAskRes, { jawaban: 'Belum yakin, Kak.', yakin: false, sumber: [] });
    lolos(SiapinAskRes, { jawaban: 'Siapkan KTP.', yakin: true, sumber: [sumber] });
    gagal(SiapinAskRes, { jawaban: 'x', yakin: true, sumber: [{ ...sumber, url: 'bukan url' }] });
    gagal(SiapinAskRes, { jawaban: 'x', yakin: true, sumber: [sumber, sumber, sumber, sumber] });
  });
});

describe('3.8 siapin/summary', () => {
  it('kontrak', () => {
    const req = {
      jenisUsaha: 'kuliner',
      lamaUsaha: '6bln-2thn',
      produkUtama: ['Es teh'],
      rataRataPemasukanBulanan: 3_000_000,
      jumlahBulanTercatat: 0,
      kanalJual: ['langsung', 'wa'],
    };
    lolos(SiapinSummaryReq, req);
    gagal(SiapinSummaryReq, { ...req, lamaUsaha: '10thn' });
    gagal(SiapinSummaryReq, { ...req, rataRataPemasukanBulanan: 1.5 });
    gagal(SiapinSummaryReq, { ...req, produkUtama: Array(6).fill('x') });
    lolos(SiapinSummaryRes, { narasi: 'Usaha es teh milik Kakak...' });
    gagal(SiapinSummaryRes, { narasi: 'x'.repeat(801) });
  });
});

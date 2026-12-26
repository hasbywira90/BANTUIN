/** Uji kontrak skema umum: tipe dasar, galat (API 1.1), health (3.1), chat (3.9). */
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { ChatReq, ChatRes, GalatRes, HealthRes } from '../../schemas/umum/api.js';
import { Rupiah, Tanggal } from '../../schemas/umum/dasar.js';

const lolos = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(true);
const gagal = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(false);

describe('tipe dasar', () => {
  it('Tanggal', () => {
    lolos(Tanggal, '2026-12-21');
    gagal(Tanggal, '21-12-2026');
    gagal(Tanggal, '2026-12-21T10:00:00Z');
  });

  it('Rupiah: bilangan bulat ≥ 0, maks 10 miliar', () => {
    lolos(Rupiah, 0);
    lolos(Rupiah, 10_000_000_000);
    gagal(Rupiah, -1);
    gagal(Rupiah, 1.5);
    gagal(Rupiah, 10_000_000_001);
    gagal(Rupiah, '5000');
  });
});

describe('galat (API 1.1)', () => {
  it('menerima contoh dan menolak kode tak dikenal', () => {
    lolos(GalatRes, {
      error: { code: 'validation_error', message: 'Teks terlalu panjang.', retryable: false },
    });
    gagal(GalatRes, { error: { code: 'teapot', message: 'x', retryable: false } });
  });
});

describe('3.1 health', () => {
  it('kontrak', () => {
    lolos(HealthRes, { ok: true, versi: '0.1.0', mode: 'demo', penyedia: 'gemini' });
    gagal(HealthRes, { ok: false, versi: '0.1.0', mode: 'demo', penyedia: 'gemini' });
    gagal(HealthRes, { ok: true, versi: '0.1.0', mode: 'tes', penyedia: 'gemini' });
  });
});

describe('3.9 chat', () => {
  it('kontrak', () => {
    const req = {
      modul: 'umum',
      pesan: [{ peran: 'pengguna', isi: 'Halo Cilin' }],
      hariIni: '2026-12-21',
    };
    lolos(ChatReq, req);
    gagal(ChatReq, { ...req, pesan: [] });
    gagal(ChatReq, { ...req, pesan: Array(9).fill(req.pesan[0]) });
    gagal(ChatReq, { ...req, modul: 'admin' });
    lolos(ChatRes, { balasan: 'Halo, Kak!', niat: 'umum', ekspresi: 'senang' });
    gagal(ChatRes, { balasan: 'Halo', niat: 'hapus_data', ekspresi: 'senang' });
    gagal(ChatRes, { balasan: 'Halo', niat: 'umum', ekspresi: 'marah' });
  });
});

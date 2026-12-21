/** Uji kontrak skema Cekin: interpret (3.5), plan (3.6), model data. */
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { susunRencana } from '../../logic/cekin/aksi.js';
import {
  CekinInterpretReq,
  CekinInterpretRes,
  CekinPlanReq,
  CekinPlanRes,
} from '../../schemas/cekin/api.js';
import { HasilCekin, JawabanCekin, Skor } from '../../schemas/cekin/data.js';

const lolos = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(true);
const gagal = (s: z.ZodType, v: unknown) => expect(s.safeParse(v).success).toBe(false);

const STATUS_CONTOH = {
  pemasaran: 'prioritas',
  keuangan: 'prioritas',
  legalitas: 'perlu_perhatian',
  digital: 'aman',
} as const;

const RENCANA_CONTOH = susunRencana(STATUS_CONTOH);

describe('Skor', () => {
  it('hanya 0, 1, 2', () => {
    lolos(Skor, 0);
    lolos(Skor, 2);
    gagal(Skor, 3);
    gagal(Skor, '1');
  });
});

describe('3.5 cekin/interpret', () => {
  it('kontrak', () => {
    lolos(CekinInterpretReq, { teks: 'jual keripik lewat WA, belum pernah nyatat' });
    gagal(CekinInterpretReq, { teks: '' });
    lolos(CekinInterpretRes, {
      jawaban: {
        jenisUsaha: 'kuliner',
        kanalJual: ['wa'],
        rutinPromosi: null,
        pencatatan: 2,
        tahuUntung: null,
        nib: null,
        nyamanPonsel: null,
      },
    });
    gagal(CekinInterpretRes, {
      jawaban: {
        jenisUsaha: 'kuliner',
        kanalJual: ['wa'],
        rutinPromosi: 3,
        pencatatan: 2,
        tahuUntung: null,
        nib: null,
        nyamanPonsel: null,
      },
    });
  });
});

describe('3.6 cekin/plan', () => {
  const aksi = RENCANA_CONTOH.map((l) => ({ id: l.aksiId, judul: 'Judul aksi' }));

  it('menerima rencana dari susunRencana', () => {
    lolos(CekinPlanReq, { jenisUsaha: 'kuliner', status: STATUS_CONTOH, aksi });
    lolos(CekinPlanRes, {
      ringkasan: 'Kita mulai dari pemasaran dan keuangan dulu ya, Kak.',
      alasan: aksi.map((a) => ({ id: a.id, alasan: 'Biar usaha makin dikenal.' })),
    });
  });

  it('menolak jumlah aksi ≠ 12, ID di luar pola, status area kurang', () => {
    gagal(CekinPlanReq, { jenisUsaha: 'kuliner', status: STATUS_CONTOH, aksi: aksi.slice(0, 11) });
    gagal(CekinPlanReq, {
      jenisUsaha: 'kuliner',
      status: STATUS_CONTOH,
      aksi: [{ id: 'XYZ-A1', judul: 'x' }, ...aksi.slice(1)],
    });
    const { digital: _digital, ...statusKurang } = STATUS_CONTOH;
    gagal(CekinPlanReq, { jenisUsaha: 'kuliner', status: statusKurang, aksi });
    gagal(CekinPlanRes, { ringkasan: 'x', alasan: [] });
  });
});

describe('model data Cekin (SDD 6.1)', () => {
  it('JawabanCekin dan HasilCekin', () => {
    const jawaban = {
      jenisUsaha: 'kuliner',
      kanalJual: ['langsung'],
      rutinPromosi: 2,
      pencatatan: 2,
      tahuUntung: 2,
      nib: 1,
      nyamanPonsel: 0,
    };
    lolos(JawabanCekin, jawaban);
    gagal(JawabanCekin, { ...jawaban, nib: 3 });
    const alasan = { pemasaran: 'a', keuangan: 'b', legalitas: 'c', digital: 'd' };
    const hasil = {
      id: 'c1',
      jawaban,
      status: STATUS_CONTOH,
      alasan,
      rencana: RENCANA_CONTOH,
      dibuatPada: '2026-12-21T10:00:00+07:00',
    };
    lolos(HasilCekin, hasil);
    gagal(HasilCekin, { ...hasil, rencana: RENCANA_CONTOH.slice(0, 11) });
  });
});

/** Fixture demo Cekin: interpret dan plan. Rencana disusun oleh kode yang sama dengan aplikasi. */
import { cariAksi, susunRencana } from '../logic/cekin/aksi.js';
import type {
  CekinInterpretReq,
  CekinInterpretRes,
  CekinPlanReq,
  CekinPlanRes,
} from '../schemas/cekin/api.js';
import type { ContohDemo } from './jenis.js';

export const DEMO_CEKIN_INTERPRET: ContohDemo<CekinInterpretReq, CekinInterpretRes> = {
  masukan: { teks: 'jual keripik lewat WA, belum pernah nyatat' },
  respons: {
    jawaban: {
      jenisUsaha: 'kuliner',
      kanalJual: ['wa'],
      rutinPromosi: null,
      pencatatan: 2,
      tahuUntung: null,
      nib: null,
      nyamanPonsel: null,
    },
  },
};

const STATUS_DEMO = {
  pemasaran: 'prioritas',
  keuangan: 'prioritas',
  legalitas: 'perlu_perhatian',
  digital: 'aman',
} as const;

const AKSI_DEMO = susunRencana(STATUS_DEMO).map((l) => ({
  id: l.aksiId,
  judul: cariAksi(l.aksiId)?.judul ?? l.aksiId,
}));

export const DEMO_CEKIN_PLAN: ContohDemo<CekinPlanReq, CekinPlanRes> = {
  masukan: { jenisUsaha: 'kuliner', status: { ...STATUS_DEMO }, aksi: AKSI_DEMO },
  respons: {
    ringkasan:
      'Kita mulai dari pemasaran dan keuangan dulu ya, Kak. Pelan-pelan saja, tiga langkah kecil tiap minggu.',
    alasan: AKSI_DEMO.map((a) => ({ id: a.id, alasan: cariAksi(a.id)?.alasanBawaan ?? '' })),
  },
};

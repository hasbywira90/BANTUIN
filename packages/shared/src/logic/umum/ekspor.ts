/**
 * Berkas ekspor/impor data lokal (SDD 6.3, PRD UMU-05 dan UMU-06).
 * Impor ditolak bila `app` atau `schemaVersion` tidak dikenal, atau isinya tidak lolos skema.
 */
import { z } from 'zod';
import { PerhitunganHPP, Transaksi } from '../../schemas/catetin/data.js';
import { HasilCekin } from '../../schemas/cekin/data.js';
import { DraftKonten } from '../../schemas/ramein/data.js';
import { ItemChecklist } from '../../schemas/siapin/data.js';
import { PesanChat, Produk, ProfilUsaha } from '../../schemas/umum/data.js';
import { WaktuIso } from '../../schemas/umum/dasar.js';

export const NAMA_APP = 'bantuin';
export const VERSI_SKEMA_EKSPOR = 1;

export const DataEkspor = z.object({
  profil: z.array(ProfilUsaha).max(1),
  cekin: z.array(HasilCekin),
  transaksi: z.array(Transaksi),
  produk: z.array(Produk),
  hpp: z.array(PerhitunganHPP),
  konten: z.array(DraftKonten),
  checklist: z.array(ItemChecklist),
  chat: z.array(PesanChat),
});
export type DataEkspor = z.infer<typeof DataEkspor>;

export const BerkasEkspor = z.object({
  app: z.literal(NAMA_APP),
  schemaVersion: z.literal(VERSI_SKEMA_EKSPOR),
  exportedAt: WaktuIso,
  data: DataEkspor,
});
export type BerkasEkspor = z.infer<typeof BerkasEkspor>;

/** Membuat berkas ekspor. `exportedAt` diterima dari pemanggil agar fungsi tetap murni. */
export function buatBerkasEkspor(data: DataEkspor, exportedAt: string): BerkasEkspor {
  return BerkasEkspor.parse({ app: NAMA_APP, schemaVersion: VERSI_SKEMA_EKSPOR, exportedAt, data });
}

export type AlasanTolakImpor =
  'bukan_json' | 'app_tidak_dikenal' | 'versi_tidak_dikenal' | 'format_tidak_valid';

export type HasilImpor =
  { ok: true; berkas: BerkasEkspor } | { ok: false; alasan: AlasanTolakImpor; pesan: string };

const PESAN_TOLAK: Record<AlasanTolakImpor, string> = {
  bukan_json: 'Berkas ini bukan berkas cadangan BANTUIN.',
  app_tidak_dikenal: 'Berkas ini bukan berkas cadangan BANTUIN.',
  versi_tidak_dikenal: 'Versi berkas cadangan ini belum didukung.',
  format_tidak_valid: 'Isi berkas cadangan rusak atau tidak lengkap.',
};

const tolak = (alasan: AlasanTolakImpor): HasilImpor => ({
  ok: false,
  alasan,
  pesan: PESAN_TOLAK[alasan],
});

/** Memvalidasi objek hasil `JSON.parse` sebelum data lokal diganti. */
export function validasiImpor(masukan: unknown): HasilImpor {
  if (typeof masukan !== 'object' || masukan === null || Array.isArray(masukan)) {
    return tolak('app_tidak_dikenal');
  }
  const kepala = masukan as Record<string, unknown>;
  if (kepala.app !== NAMA_APP) return tolak('app_tidak_dikenal');
  if (kepala.schemaVersion !== VERSI_SKEMA_EKSPOR) return tolak('versi_tidak_dikenal');

  const hasil = BerkasEkspor.safeParse(masukan);
  return hasil.success ? { ok: true, berkas: hasil.data } : tolak('format_tidak_valid');
}

/** Seperti `validasiImpor`, tetapi menerima teks berkas mentah. */
export function bacaBerkasImpor(teks: string): HasilImpor {
  let json: unknown;
  try {
    json = JSON.parse(teks);
  } catch {
    return tolak('bukan_json');
  }
  return validasiImpor(json);
}

/** Pilihan saran Cilin dan pengingat ekspor di Beranda (DESIGN 8.2). Murni agar mudah diuji. */
import {
  cariAksi,
  type Aksi,
  type KodeAksi,
  type LangkahRencana,
  type Minggu,
} from '@bantuin/shared';

export const HARI_PENGINGAT_EKSPOR = 7;
const MS_HARI = 86_400_000;

export type Saran = { jenis: 'cekin' } | { jenis: 'langkah'; aksi: Aksi } | { jenis: 'beres' };

/** Langkah pertama yang belum selesai, dahulukan minggu berjalan. */
export function pilihSaran(
  rencana: readonly LangkahRencana[] | null,
  terdeteksi: ReadonlySet<KodeAksi>,
  minggu: Minggu,
): Saran {
  if (!rencana) return { jenis: 'cekin' };
  const belum = rencana.filter((l) => !l.selesai && !terdeteksi.has(l.aksiId as KodeAksi));
  const pilihan = belum.find((l) => l.minggu === minggu) ?? belum.find((l) => l.minggu > minggu);
  const aksi = pilihan ? cariAksi(pilihan.aksiId) : undefined;
  return aksi ? { jenis: 'langkah', aksi } : { jenis: 'beres' };
}

/**
 * Pengingat ekspor muncul bila ada data, dan cadangan terakhir (atau data pertama, bila belum
 * pernah ekspor) sudah ≥ 7 hari lalu.
 */
export function perluPengingatEkspor(p: {
  dataPertama: string | null;
  eksporTerakhir: string | null;
  sekarang: Date;
}): boolean {
  if (!p.dataPertama) return false;
  const acuan = Date.parse(p.eksporTerakhir ?? p.dataPertama);
  if (Number.isNaN(acuan)) return false;
  return p.sekarang.getTime() - acuan >= HARI_PENGINGAT_EKSPOR * MS_HARI;
}

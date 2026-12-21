/**
 * Basis pengetahuan Siapin (SDD 10, ADR-006, ADR-017). Isi hanya dari situs resmi dan diverifikasi tim;
 * nilai `[ISI ...]` dan penanda lain dalam kurung siku wajib diganti sebelum rilis.
 * Dipakai server (`siapin/ask`) dan klien (checklist, panduan) dari satu sumber.
 */
import { z } from 'zod';
import kur from '../../kb/siapin/kur.json' with { type: 'json' };
import nib from '../../kb/siapin/nib.json' with { type: 'json' };
import pirt from '../../kb/siapin/pirt.json' with { type: 'json' };
import { EntriKb } from '../../schemas/siapin/kb.js';
import type { Tujuan } from '../../schemas/siapin/data.js';

/** Memuat dan memvalidasi semua entri KB bawaan. Melempar bila berkas rusak. */
export function muatKb(): EntriKb[] {
  return z.array(EntriKb).parse([...nib, ...kur, ...pirt]);
}

const POLA_PENANDA = /\[[^\]]*\]/;
const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const POLA_URL = /^https:\/\/\S+$/;

function semuaTeks(e: EntriKb): string[] {
  return [
    e.judul,
    e.ringkasan,
    e.catatan ?? '',
    ...e.langkah,
    ...e.dokumen.flatMap((d) => [d.id, d.nama]),
    ...e.sumber.flatMap((s) => [s.judul, s.url, s.diverifikasiPada]),
  ];
}

/**
 * Entri dianggap terverifikasi bila tidak ada lagi teks penanda `[...]`, punya minimal satu sumber
 * HTTPS dengan tanggal verifikasi lengkap, dan punya minimal satu dokumen serta satu langkah.
 */
export function entriTerverifikasi(e: EntriKb): boolean {
  if (semuaTeks(e).some((t) => POLA_PENANDA.test(t))) return false;
  if (e.dokumen.length === 0 || e.langkah.length === 0 || e.sumber.length === 0) return false;
  return e.sumber.every((s) => POLA_URL.test(s.url) && POLA_TANGGAL.test(s.diverifikasiPada));
}

/**
 * Entri yang boleh tampil di klien. Di produksi hanya yang terverifikasi (PRD SIA-01);
 * di mode pengembangan entri contoh ikut tampil dengan label "Contoh, belum diverifikasi".
 */
export function entriTampil(
  kb: readonly EntriKb[],
  opsi: { pengembangan: boolean },
): Array<EntriKb & { terverifikasi: boolean }> {
  return kb
    .map((e) => ({ ...e, terverifikasi: entriTerverifikasi(e) }))
    .filter((e) => e.terverifikasi || opsi.pengembangan);
}

/** Persentase kesiapan: dokumen berstatus `siap` dibanding semua dokumen tujuan, dibulatkan. */
export function persenKesiapan(
  dokumenIds: readonly string[],
  status: Readonly<Record<string, 'belum' | 'diurus' | 'siap' | undefined>>,
): number {
  if (dokumenIds.length === 0) return 0;
  const siap = dokumenIds.filter((id) => status[id] === 'siap').length;
  return Math.round((siap / dokumenIds.length) * 100);
}

export const URUTAN_TUJUAN: readonly Tujuan[] = ['nib', 'kur', 'pirt', 'halal'];

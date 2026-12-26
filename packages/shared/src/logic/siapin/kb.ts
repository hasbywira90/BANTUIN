/**
 * Basis pengetahuan Siapin (SDD 10, ADR-006, ADR-017). Isi hanya dari situs resmi dan diverifikasi tim;
 * nilai `[ISI ...]` dan penanda lain dalam kurung siku wajib diganti sebelum rilis.
 * Dipakai server (`siapin/ask`) dan klien (checklist, panduan) dari satu sumber.
 */
import kur from '../../kb/siapin/kur.json' with { type: 'json' };
import nib from '../../kb/siapin/nib.json' with { type: 'json' };
import pirt from '../../kb/siapin/pirt.json' with { type: 'json' };
import type { EntriKb } from '../../schemas/siapin/kb.js';
import type { Tujuan } from '../../schemas/siapin/data.js';

/**
 * Semua entri KB bawaan. Bentuknya diperiksa skema `EntriKb` di uji dan saat server mulai, bukan di
 * HP pengguna, supaya halaman Siapin tidak mengunduh zod.
 */
export const muatKb = () => [...nib, ...kur, ...pirt] as EntriKb[];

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

export const URUTAN_TUJUAN: readonly Tujuan[] = ['nib', 'kur', 'pirt', 'halal'];

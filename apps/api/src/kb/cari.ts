/**
 * Pencarian kata kunci sederhana (SDD 10.3): frekuensi istilah pada judul, ringkasan, dan langkah.
 * Teks penanda `[ ... ]` diabaikan agar entri yang belum diisi tidak ikut cocok.
 */
import type { Tujuan } from '@bantuin/shared';
import type { EntriKb } from '@bantuin/shared';

/** Skor minimal agar konteks dianggap relevan. Di bawahnya server langsung menjawab `yakin=false`. */
export const AMBANG_SKOR_KB = 3;
export const JUMLAH_KONTEKS_KB = 3;

const BOBOT_JUDUL = 3;
const BONUS_TUJUAN = 1;

const KATA_UMUM = new Set([
  'aku',
  'saya',
  'kak',
  'mau',
  'ingin',
  'apa',
  'aja',
  'saja',
  'yang',
  'untuk',
  'buat',
  'perlu',
  'di',
  'ke',
  'dan',
  'atau',
  'itu',
  'ini',
  'gimana',
  'bagaimana',
  'cara',
  'caranya',
  'apakah',
  'bisa',
  'dong',
  'ya',
  'sih',
  'kalau',
  'kalo',
  'ada',
  'dengan',
]);

export function token(teks: string): string[] {
  return teks
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, ' ')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length > 1 && !KATA_UMUM.has(t));
}

function hitung(daftar: string[], istilah: Set<string>): number {
  return daftar.reduce((n, t) => n + (istilah.has(t) ? 1 : 0), 0);
}

export interface HasilCariKb {
  entri: EntriKb;
  skor: number;
}

/** Mengembalikan maksimal 3 entri terbaik yang skornya mencapai ambang, menurun. */
export function cariKb(kb: readonly EntriKb[], pertanyaan: string, tujuan?: Tujuan): HasilCariKb[] {
  const istilah = new Set(token(pertanyaan));
  if (istilah.size === 0) return [];

  return kb
    .map((entri) => {
      const isi = [entri.ringkasan, ...entri.langkah].join(' ');
      const skorTeks =
        hitung(token(entri.judul), istilah) * BOBOT_JUDUL + hitung(token(isi), istilah);
      const skor = skorTeks > 0 && tujuan === entri.tujuan ? skorTeks + BONUS_TUJUAN : skorTeks;
      return { entri, skor };
    })
    .filter((h) => h.skor >= AMBANG_SKOR_KB)
    .sort((a, b) => b.skor - a.skor || a.entri.id.localeCompare(b.entri.id))
    .slice(0, JUMLAH_KONTEKS_KB);
}

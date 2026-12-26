/** Pemeriksaan kata terlarang konten Ramein (API.md 3.4, SDD 9.4 butir 5). */
import type { ContentRes } from '@bantuin/shared';
import { KATA_TERLARANG } from '../../ai/prompts/ramein/content.js';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pola = (kata: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escape(kata)}(?![\\p{L}\\p{N}])`, 'giu');

/** Kata terlarang yang berlaku: yang tidak disebut di klaim pengguna. */
export function kataTerlarangBerlaku(klaim: readonly string[]): string[] {
  const klaimKecil = klaim.map((k) => k.toLowerCase());
  return KATA_TERLARANG.filter((k) => !klaimKecil.some((c) => c.includes(k.toLowerCase())));
}

/** Semua teks konten, dipakai pemeriksaan kata terlarang dan angka harga. */
export function teksKonten(res: ContentRes): string[] {
  return [
    res.deskripsi ?? '',
    res.wa ?? '',
    ...(res.caption ?? []).map((c) => c.teks),
    ...(res.kalender ?? []).flatMap((k) => [k.ide, k.pembuka]),
  ];
}

export function cariKataTerlarang(res: ContentRes, klaim: readonly string[]): string[] {
  const semua = teksKonten(res).join('\n');
  return kataTerlarangBerlaku(klaim).filter((k) => pola(k).test(semua));
}

function bersihkan(teks: string, kata: readonly string[]): string {
  let hasil = teks;
  for (const k of kata) hasil = hasil.replace(pola(k), '');
  return hasil
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.!?])/g, '$1')
    .trim();
}

/** Hapus kata terlarang dari semua teks dan tandai `perluTinjau`. */
export function hapusKataTerlarang(res: ContentRes, klaim: readonly string[]): ContentRes {
  const kata = kataTerlarangBerlaku(klaim);
  return {
    ...res,
    ...(res.deskripsi !== undefined ? { deskripsi: bersihkan(res.deskripsi, kata) } : {}),
    ...(res.wa !== undefined ? { wa: bersihkan(res.wa, kata) } : {}),
    ...(res.caption
      ? { caption: res.caption.map((c) => ({ ...c, teks: bersihkan(c.teks, kata) })) }
      : {}),
    ...(res.kalender
      ? {
          kalender: res.kalender.map((k) => ({
            ...k,
            ide: bersihkan(k.ide, kata),
            pembuka: bersihkan(k.pembuka, kata),
          })),
        }
      : {}),
    perluTinjau: true,
  };
}

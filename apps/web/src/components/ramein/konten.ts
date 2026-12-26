/** Bentuk konten Ramein yang sedang diedit dan disimpan per jenis (DraftKonten.isi). */
import type { ContentRes, JenisHariKalender, JenisKonten } from '@bantuin/shared';

export interface KontenLengkap {
  deskripsi: string;
  caption: NonNullable<ContentRes['caption']>;
  wa: string;
  kalender: NonNullable<ContentRes['kalender']>;
}

export const JENIS_KONTEN: readonly JenisKonten[] = ['deskripsi', 'caption', 'wa', 'kalender'];

export const JUDUL_JENIS_KONTEN: Record<JenisKonten, string> = {
  deskripsi: 'Deskripsi',
  caption: 'Caption',
  wa: 'WhatsApp',
  kalender: 'Kalender',
};

export const LABEL_GAYA_CAPTION = {
  santai: 'Caption santai',
  promo: 'Caption promo',
  bercerita: 'Caption bercerita',
} as const;

export const LABEL_HARI_KALENDER: Record<JenisHariKalender, string> = {
  edukasi: 'Edukasi',
  cerita: 'Cerita',
  promo: 'Promo',
  testimoni: 'Testimoni',
  di_balik_layar: 'Di balik layar',
  interaksi: 'Interaksi',
};

/** Respons lengkap (keempat jenis diminta) → konten yang bisa diedit; null bila ada yang kosong. */
export function kontenDariRespons(res: ContentRes): KontenLengkap | null {
  if (!res.deskripsi || !res.caption || !res.wa || !res.kalender) return null;
  return { deskripsi: res.deskripsi, caption: res.caption, wa: res.wa, kalender: res.kalender };
}

/** Teks kalender lengkap untuk disalin sekaligus. */
export function teksKalender(k: KontenLengkap['kalender']): string {
  return k
    .map((h) => `Hari ${h.hari} (${LABEL_HARI_KALENDER[h.jenis]}): ${h.ide}\n${h.pembuka}`)
    .join('\n\n');
}

/** POST /api/ai/content (API.md 3.4). */
import { ContentReq, ContentRes, type JenisKonten } from '@bantuin/shared';
import { demoContent } from '../../ai/demo/ramein.js';
import { promptContent } from '../../ai/prompts/ramein/content.js';
import type { DefinisiRuteAI } from '../rute-ai.js';
import { cariKataTerlarang, hapusKataTerlarang } from './kata-terlarang.js';
import { angkaKeliru, pesanAngkaKeliru } from './periksa-harga.js';

export const MAKS_KATA_DESKRIPSI = 60;
export const MAKS_HARI_PROMO = 2;

/** Pemeriksaan struktur yang tidak tertangkap zod. */
export function masalahStruktur(res: ContentRes): string[] {
  const masalah: string[] = [];
  if (res.deskripsi && res.deskripsi.trim().split(/\s+/).length > MAKS_KATA_DESKRIPSI) {
    masalah.push(`deskripsi lebih dari ${MAKS_KATA_DESKRIPSI} kata`);
  }
  if (res.caption) {
    const gaya = new Set(res.caption.map((c) => c.gaya));
    if (gaya.size !== 3)
      masalah.push('caption harus bergaya santai, promo, dan bercerita masing-masing sekali');
  }
  if (res.kalender) {
    const hari = new Set(res.kalender.map((k) => k.hari));
    if (hari.size !== 7) masalah.push('kalender harus berisi hari 1 sampai 7 masing-masing sekali');
    const promo = res.kalender.filter((k) => k.jenis === 'promo').length;
    if (promo > MAKS_HARI_PROMO) masalah.push(`kalender maksimal ${MAKS_HARI_PROMO} hari promo`);
  }
  return masalah;
}

export const ruteContent: DefinisiRuteAI<ContentReq, ContentRes> = {
  jalur: '/content',
  batasIsi: '4kb',
  skemaReq: ContentReq,
  skemaRes: ContentRes,
  // Bagian yang diminta wajib dan berurutan. Selama opsional, Gemini melompati `caption` lalu tidak bisa
  // menutup `wa`: sisa JSON dan kalimat berulang masuk ke teksnya sampai batas token.
  skemaAI: ({ jenis }) =>
    ContentRes.pick(
      Object.fromEntries(jenis.map((j) => [j, true])) as Partial<Record<JenisKonten, true>>,
    )
      .required()
      .extend({ perluTinjau: ContentRes.shape.perluTinjau }),
  suhu: 0.8,
  maksToken: 1200,
  prompt: promptContent,
  demo: demoContent,
  periksa: (res, req) => {
    const masalah = masalahStruktur(res);
    if (masalah.length > 0) return { pesan: masalah.join('; ') };
    const klaim = req.produk.klaimDiberikanPengguna;
    const terlarang = cariKataTerlarang(res, klaim);
    const angka = pesanAngkaKeliru(angkaKeliru(res, req));
    if (terlarang.length === 0 && angka === null) return null;
    const pesan = [
      terlarang.length > 0 ? `Jangan memakai kata: ${terlarang.join(', ')}` : '',
      angka ?? '',
    ].filter(Boolean);
    return {
      pesan: pesan.join('; '),
      // Setelah diulang tetap keliru: kata terlarang dibuang; angka harga tidak bisa ditebak
      // ulang, jadi konten ditandai perlu ditinjau pengguna.
      pulihkan: (h) => {
        const bersih = terlarang.length > 0 ? hapusKataTerlarang(h, klaim) : h;
        return pesanAngkaKeliru(angkaKeliru(bersih, req))
          ? { ...bersih, perluTinjau: true }
          : bersih;
      },
    };
  },
  // Hanya bagian yang diminta yang dikembalikan.
  rapikan: (res, req) => ({
    perluTinjau: res.perluTinjau,
    ...(req.jenis.includes('deskripsi') ? { deskripsi: res.deskripsi } : {}),
    ...(req.jenis.includes('caption') ? { caption: res.caption } : {}),
    ...(req.jenis.includes('wa') ? { wa: res.wa } : {}),
    ...(req.jenis.includes('kalender') ? { kalender: res.kalender } : {}),
  }),
};

/** Prompt content (SDD 9.3, API.md 3.4). */
import type { ContentReq } from '@bantuin/shared';
import { blokData, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_CONTENT = 'content-v2';

/** Kata yang dilarang kecuali ada di klaim pengguna (API.md 3.4). */
export const KATA_TERLARANG = [
  'terlaris',
  'terbaik',
  'asli',
  'halal',
  'BPOM',
  'tanpa pengawet',
  '100%',
  'dijamin',
] as const;

const TUGAS = `Tugas: tulis konten promosi produk UMKM. Isi HANYA field yang diminta di <jenis>.
- deskripsi: maks 60 kata.
- caption: tepat 3, gaya "santai", "promo", "bercerita" masing-masing sekali.
- wa: teks promo WhatsApp singkat dan sopan.
- kalender: tepat 7 hari, hari 1 sampai 7 masing-masing sekali, jenis bervariasi, maksimal 2 hari berjenis "promo".
- Nada bahasa keseluruhan mengikuti <nada>.
- Hanya gunakan fakta dari <produk>. Klaim hanya dari klaimDiberikanPengguna.
- Dilarang memakai kata: ${KATA_TERLARANG.join(', ')}, kecuali kata itu ada di klaimDiberikanPengguna.
- Harga normal hanya hargaJual dari <produk>. Bila ada <promo>, sebut diskon persis diskonPersen persen dan harga promo persis hargaPromo. Jangan menulis angka harga atau diskon lain, dan jangan menghitung angka sendiri.
- Bila tidak ada <promo>, jangan menyebut diskon atau potongan harga.
- Isi perluTinjau dengan false.`;

export function promptContent(req: ContentReq): Prompt {
  return {
    system: sistem(TUGAS),
    user: [
      blokData('produk', req.produk),
      req.jenisUsaha ? `<jenisUsaha>${req.jenisUsaha}</jenisUsaha>` : '',
      `<nada>${req.nada}</nada>`,
      req.promo ? blokData('promo', req.promo) : '',
      blokData('jenis', req.jenis),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

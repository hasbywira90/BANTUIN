/** Prompt content (SDD 9.3, API.md 3.4). */
import type { ContentReq } from '@bantuin/shared';
import { blokData, sistem } from '../../persona.js';
import type { Prompt } from '../jenis.js';

export const VERSI_PROMPT_CONTENT = 'content-v3';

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
- Kamu menulis atas nama penjual untuk calon pembelinya. Jangan menyebut Cilin.
- deskripsi: maks 60 kata.
- caption: tepat 3, gaya "santai", "promo", "bercerita" masing-masing sekali.
- wa: pesan WhatsApp dari penjual yang menawarkan produk ini ke pelanggan, singkat dan sopan.
- kalender: tepat 7 hari, hari 1 sampai 7 masing-masing sekali, jenis bervariasi, maksimal 2 hari berjenis "promo". "ide" menjelaskan isi konten hari itu, "pembuka" kalimat pertama yang siap diunggah. Hari "testimoni" hanya mengajak pembeli bercerita atau berterima kasih atas ceritanya. Jangan menulis nama, kutipan, atau pendapat pembeli: kamu tidak punya testimoni sungguhan.
- Nada bahasa keseluruhan mengikuti <nada>.
- Hanya gunakan fakta dari <produk>. Klaim hanya dari klaimDiberikanPengguna.
- Dilarang memakai kata: ${KATA_TERLARANG.join(', ')}, kecuali kata itu ada di klaimDiberikanPengguna.
- Tulis harga dengan format rupiah Indonesia, misalnya Rp520.000. Harga normal hanya hargaJual dari <produk>. Bila ada <promo>, sebut diskon persis diskonPersen persen dan harga promo persis hargaPromo. Jangan menulis angka harga atau diskon lain, dan jangan menghitung angka sendiri.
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

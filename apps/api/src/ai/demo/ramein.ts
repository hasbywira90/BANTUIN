/** Respons demo Ramein: hanya bagian yang diminta yang dikembalikan. */
import {
  DEMO_CONTENT,
  DEMO_CONTENT_TUTUP,
  DEMO_CONTENT_TUTUP_PROMO,
  type ContentReq,
  type ContentRes,
} from '@bantuin/shared';
import { normalTeks, salin, samaJson } from './cocok.js';

/**
 * Contoh Tutup Toko dicocokkan dengan nama dan promo persis (yang berpromo diperiksa lebih dulu).
 * Contoh Ramein (keripik) cukup cocok nama, seperti sebelumnya.
 */
function cariContoh(req: ContentReq): ContentRes | null {
  const nama = normalTeks(req.produk.nama);
  const lengkap = (res: ContentRes) => req.jenis.every((j) => res[j] !== undefined);
  for (const contoh of [DEMO_CONTENT_TUTUP_PROMO, DEMO_CONTENT_TUTUP]) {
    if (
      nama === normalTeks(contoh.masukan.produk.nama) &&
      samaJson(req.promo, contoh.masukan.promo) &&
      lengkap(contoh.respons)
    ) {
      return contoh.respons;
    }
  }
  if (nama === normalTeks(DEMO_CONTENT.masukan.produk.nama)) return DEMO_CONTENT.respons;
  return null;
}

export function demoContent(req: ContentReq): ContentRes | null {
  const contoh = cariContoh(req);
  if (!contoh) return null;
  const penuh = salin(contoh);
  const res: ContentRes = { perluTinjau: penuh.perluTinjau };
  for (const jenis of req.jenis) {
    if (jenis === 'deskripsi') res.deskripsi = penuh.deskripsi;
    if (jenis === 'caption') res.caption = penuh.caption;
    if (jenis === 'wa') res.wa = penuh.wa;
    if (jenis === 'kalender') res.kalender = penuh.kalender;
  }
  return res;
}

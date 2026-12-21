/** Respons demo Ramein: hanya bagian yang diminta yang dikembalikan. */
import { DEMO_CONTENT, type ContentReq, type ContentRes } from '@bantuin/shared';
import { normalTeks, salin } from './cocok.js';

export function demoContent(req: ContentReq): ContentRes | null {
  if (normalTeks(req.produk.nama) !== normalTeks(DEMO_CONTENT.masukan.produk.nama)) return null;
  const penuh = salin(DEMO_CONTENT.respons);
  const res: ContentRes = { perluTinjau: penuh.perluTinjau };
  for (const jenis of req.jenis) {
    if (jenis === 'deskripsi') res.deskripsi = penuh.deskripsi;
    if (jenis === 'caption') res.caption = penuh.caption;
    if (jenis === 'wa') res.wa = penuh.wa;
    if (jenis === 'kalender') res.kalender = penuh.kalender;
  }
  return res;
}

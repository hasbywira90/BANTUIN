/** Respons demo Catetin. `null` bila masukan bukan contoh demo. */
import {
  DEMO_EXPLAIN,
  DEMO_PARSE,
  type ExplainReq,
  type ExplainRes,
  type ParseReq,
  type ParseRes,
} from '@bantuin/shared';
import { normalTeks, salin, samaJson } from './cocok.js';

export function demoParse(req: ParseReq): ParseRes | null {
  if (normalTeks(req.teks) !== normalTeks(DEMO_PARSE.masukan.teks)) return null;
  const res = salin(DEMO_PARSE.respons);
  // Tanggal mengikuti hari ini pengguna, sama seperti perilaku AI sungguhan.
  for (const t of res.transaksi) t.tanggal = req.hariIni;
  return res;
}

export function demoExplain(req: ExplainReq): ExplainRes | null {
  const m = DEMO_EXPLAIN.masukan;
  return req.jenis === m.jenis && samaJson(req.angka, m.angka) ? salin(DEMO_EXPLAIN.respons) : null;
}

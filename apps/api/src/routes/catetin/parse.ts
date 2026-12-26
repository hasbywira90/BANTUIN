/** POST /api/ai/parse-transactions (API.md 3.2). */
import { ParseReq, ParseRes } from '@bantuin/shared';
import { demoParse } from '../../ai/demo/catetin.js';
import { promptParse } from '../../ai/prompts/catetin/parse.js';
import type { DefinisiRuteAI } from '../rute-ai.js';

export const ruteParse: DefinisiRuteAI<ParseReq, ParseRes> = {
  jalur: '/parse-transactions',
  batasIsi: '1kb',
  skemaReq: ParseReq,
  skemaRes: ParseRes,
  suhu: 0,
  // Sekitar 100 token per transaksi, cukup untuk 20 transaksi (batas skema).
  maksToken: 2200,
  prompt: promptParse,
  demo: demoParse,
  // Transaksi tanpa teks harga sama sekali ditandai ragu; server tidak mengubah teks jadi angka.
  rapikan: (res) => ({
    ...res,
    transaksi: res.transaksi.map((t) =>
      t.hargaSatuanTeks === null && t.totalTeks === null ? { ...t, yakin: false } : t,
    ),
  }),
};

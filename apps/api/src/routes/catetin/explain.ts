/** POST /api/ai/explain (API.md 3.3): tolak angka yang tidak ada di masukan. */
import { ExplainReq, ExplainRes } from '@bantuin/shared';
import { demoExplain } from '../../ai/demo/catetin.js';
import { angkaAsing, angkaDalamTeks } from '../../ai/periksa-angka.js';
import { promptExplain } from '../../ai/prompts/catetin/explain.js';
import type { DefinisiRuteAI } from '../rute-ai.js';

export const ruteExplain: DefinisiRuteAI<ExplainReq, ExplainRes> = {
  jalur: '/explain',
  batasIsi: '4kb',
  skemaReq: ExplainReq,
  skemaRes: ExplainRes,
  suhu: 0.3,
  maksToken: 300,
  prompt: promptExplain,
  demo: demoExplain,
  periksa: (res, req) => {
    const diizinkan = [
      ...Object.values(req.angka),
      ...angkaDalamTeks(req.konteks.namaProduk ?? ''),
    ];
    const asing = angkaAsing(res.penjelasan, diizinkan);
    return asing.length === 0
      ? null
      : { pesan: `Jangan menulis angka yang tidak ada di <angka>: ${asing.join(', ')}` };
  },
};

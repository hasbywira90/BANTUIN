/** POST /api/ai/siapin/summary (API.md 3.8): tanpa angka baru; data sedikit wajib disebut. */
import { SiapinSummaryReq, SiapinSummaryRes } from '@bantuin/shared';
import { demoSiapinSummary } from '../../ai/demo/siapin.js';
import { angkaAsing, angkaDalamTeks } from '../../ai/periksa-angka.js';
import { promptSiapinSummary } from '../../ai/prompts/siapin/summary.js';
import type { DefinisiRuteAI } from '../rute-ai.js';

const POLA_DATA_SEDIKIT = /sedikit|belum banyak|masih baru dicatat|belum cukup/i;

export const ruteSiapinSummary: DefinisiRuteAI<SiapinSummaryReq, SiapinSummaryRes> = {
  jalur: '/siapin/summary',
  batasIsi: '4kb',
  skemaReq: SiapinSummaryReq,
  skemaRes: SiapinSummaryRes,
  suhu: 0.4,
  maksToken: 500,
  prompt: promptSiapinSummary,
  demo: demoSiapinSummary,
  periksa: (res, req) => {
    const diizinkan = [
      req.rataRataPemasukanBulanan,
      req.jumlahBulanTercatat,
      ...angkaDalamTeks([req.namaUsaha ?? '', ...req.produkUtama].join(' ')),
    ];
    const asing = angkaAsing(res.narasi, diizinkan);
    if (asing.length > 0) {
      return { pesan: `Jangan menulis angka yang tidak ada di <data>: ${asing.join(', ')}` };
    }
    if (req.jumlahBulanTercatat < 1 && !POLA_DATA_SEDIKIT.test(res.narasi)) {
      return { pesan: 'Sebutkan bahwa data penjualan masih sedikit.' };
    }
    return null;
  },
};

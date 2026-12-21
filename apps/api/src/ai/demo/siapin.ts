/** Respons demo Siapin. */
import {
  DEMO_SIAPIN_ASK,
  DEMO_SIAPIN_SUMMARY,
  type SiapinAskReq,
  type SiapinAskRes,
  type SiapinSummaryReq,
  type SiapinSummaryRes,
} from '@bantuin/shared';
import { normalTeks, salin, samaJson } from './cocok.js';

export function demoSiapinAsk(req: SiapinAskReq): SiapinAskRes | null {
  return normalTeks(req.pertanyaan) === normalTeks(DEMO_SIAPIN_ASK.masukan.pertanyaan)
    ? salin(DEMO_SIAPIN_ASK.respons)
    : null;
}

export function demoSiapinSummary(req: SiapinSummaryReq): SiapinSummaryRes | null {
  return samaJson(req, DEMO_SIAPIN_SUMMARY.masukan) ? salin(DEMO_SIAPIN_SUMMARY.respons) : null;
}

/** Skema permintaan dan respons AI (API.md). Dimuat `klien.ts` saat ada permintaan, bukan saat layar dibuka. */
import {
  CekinInterpretReq,
  CekinInterpretRes,
  CekinPlanReq,
  CekinPlanRes,
  ChatReq,
  ChatRes,
  ContentReq,
  ContentRes,
  ExplainReq,
  ExplainRes,
  ParseReq,
  ParseRes,
  SiapinAskReq,
  SiapinAskRes,
  SiapinSummaryReq,
  SiapinSummaryRes,
} from '@bantuin/shared';

export { GalatRes } from '@bantuin/shared';

export const SKEMA = {
  parse: { req: ParseReq, res: ParseRes },
  explain: { req: ExplainReq, res: ExplainRes },
  content: { req: ContentReq, res: ContentRes },
  cekinInterpret: { req: CekinInterpretReq, res: CekinInterpretRes },
  cekinPlan: { req: CekinPlanReq, res: CekinPlanRes },
  siapinAsk: { req: SiapinAskReq, res: SiapinAskRes },
  siapinSummary: { req: SiapinSummaryReq, res: SiapinSummaryRes },
  chat: { req: ChatReq, res: ChatRes },
} as const;

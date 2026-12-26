/** POST /api/ai/cekin/interpret (API.md 3.5). */
import { CekinInterpretReq, CekinInterpretRes } from '@bantuin/shared';
import { demoCekinInterpret } from '../../ai/demo/cekin.js';
import { promptCekinInterpret } from '../../ai/prompts/cekin/interpret.js';
import type { DefinisiRuteAI } from '../rute-ai.js';

export const ruteCekinInterpret: DefinisiRuteAI<CekinInterpretReq, CekinInterpretRes> = {
  jalur: '/cekin/interpret',
  batasIsi: '2kb',
  skemaReq: CekinInterpretReq,
  skemaRes: CekinInterpretRes,
  suhu: 0,
  maksToken: 400,
  prompt: promptCekinInterpret,
  demo: demoCekinInterpret,
};

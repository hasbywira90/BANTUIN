/** Respons demo Cekin. */
import {
  DEMO_CEKIN_INTERPRET,
  DEMO_CEKIN_PLAN,
  type CekinInterpretReq,
  type CekinInterpretRes,
  type CekinPlanReq,
  type CekinPlanRes,
} from '@bantuin/shared';
import { normalTeks, salin, samaJson } from './cocok.js';

export function demoCekinInterpret(req: CekinInterpretReq): CekinInterpretRes | null {
  return normalTeks(req.teks) === normalTeks(DEMO_CEKIN_INTERPRET.masukan.teks)
    ? salin(DEMO_CEKIN_INTERPRET.respons)
    : null;
}

export function demoCekinPlan(req: CekinPlanReq): CekinPlanRes | null {
  const m = DEMO_CEKIN_PLAN.masukan;
  const cocok =
    req.jenisUsaha === m.jenisUsaha &&
    samaJson(req.status, m.status) &&
    samaJson(
      req.aksi.map((a) => a.id),
      m.aksi.map((a) => a.id),
    );
  return cocok ? salin(DEMO_CEKIN_PLAN.respons) : null;
}

import { describe, expect, it } from 'vitest';
import { DEMO_CEKIN_INTERPRET, DEMO_CEKIN_PLAN } from '../../demo/cekin.js';
import {
  CekinInterpretReq,
  CekinInterpretRes,
  CekinPlanReq,
  CekinPlanRes,
} from '../../schemas/cekin/api.js';

describe('fixture demo Cekin', () => {
  it('interpret lolos skema', () => {
    expect(CekinInterpretReq.safeParse(DEMO_CEKIN_INTERPRET.masukan).success).toBe(true);
    expect(CekinInterpretRes.safeParse(DEMO_CEKIN_INTERPRET.respons).success).toBe(true);
  });

  it('plan lolos skema dan ID alasan sama persis dengan aksi', () => {
    expect(CekinPlanReq.safeParse(DEMO_CEKIN_PLAN.masukan).success).toBe(true);
    expect(CekinPlanRes.safeParse(DEMO_CEKIN_PLAN.respons).success).toBe(true);
    expect(DEMO_CEKIN_PLAN.respons.alasan.map((a) => a.id)).toEqual(
      DEMO_CEKIN_PLAN.masukan.aksi.map((a) => a.id),
    );
    expect(DEMO_CEKIN_PLAN.respons.alasan.every((a) => a.alasan.length > 0)).toBe(true);
  });
});

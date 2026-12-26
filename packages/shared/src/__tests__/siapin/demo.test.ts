import { describe, expect, it } from 'vitest';
import { DEMO_SIAPIN_ASK, DEMO_SIAPIN_SUMMARY } from '../../demo/siapin.js';
import {
  SiapinAskReq,
  SiapinAskRes,
  SiapinSummaryReq,
  SiapinSummaryRes,
} from '../../schemas/siapin/api.js';

describe('fixture demo Siapin', () => {
  it('ask lolos skema dan tidak mengaku yakin tanpa sumber', () => {
    expect(SiapinAskReq.safeParse(DEMO_SIAPIN_ASK.masukan).success).toBe(true);
    expect(SiapinAskRes.safeParse(DEMO_SIAPIN_ASK.respons).success).toBe(true);
    expect(DEMO_SIAPIN_ASK.respons.yakin).toBe(false);
  });

  it('summary lolos skema', () => {
    expect(SiapinSummaryReq.safeParse(DEMO_SIAPIN_SUMMARY.masukan).success).toBe(true);
    expect(SiapinSummaryRes.safeParse(DEMO_SIAPIN_SUMMARY.respons).success).toBe(true);
  });
});

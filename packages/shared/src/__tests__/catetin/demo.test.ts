import { describe, expect, it } from 'vitest';
import { DEMO_EXPLAIN, DEMO_PARSE } from '../../demo/catetin.js';
import { hitungTotalDariTeks } from '../../logic/catetin/transaksi.js';
import { ExplainReq, ExplainRes, ParseReq, ParseRes } from '../../schemas/catetin/api.js';

describe('fixture demo Catetin', () => {
  it('parse-transactions lolos skema dan menghasilkan angka contoh API.md', () => {
    expect(ParseReq.safeParse(DEMO_PARSE.masukan).success).toBe(true);
    expect(ParseRes.safeParse(DEMO_PARSE.respons).success).toBe(true);
    const total = DEMO_PARSE.respons.transaksi.map((t) => hitungTotalDariTeks(t)?.total);
    expect(total).toEqual([100_000, 30_000]);
  });

  it('explain lolos skema', () => {
    expect(ExplainReq.safeParse(DEMO_EXPLAIN.masukan).success).toBe(true);
    expect(ExplainRes.safeParse(DEMO_EXPLAIN.respons).success).toBe(true);
  });
});

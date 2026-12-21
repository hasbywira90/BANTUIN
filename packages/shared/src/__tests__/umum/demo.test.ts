import { describe, expect, it } from 'vitest';
import { DEMO_CHAT } from '../../demo/umum.js';
import { ChatReq, ChatRes } from '../../schemas/umum/api.js';

describe('fixture demo umum', () => {
  it('chat lolos skema permintaan dan respons', () => {
    expect(ChatReq.safeParse(DEMO_CHAT.masukan).success).toBe(true);
    expect(ChatRes.safeParse(DEMO_CHAT.respons).success).toBe(true);
  });
});

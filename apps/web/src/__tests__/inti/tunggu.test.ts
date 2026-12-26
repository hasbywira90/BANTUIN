import { afterEach, describe, expect, it, vi } from 'vitest';
import { tungguSebentar } from '../../lib/tunggu.js';

afterEach(() => vi.useRealTimers());

describe('tungguSebentar', () => {
  it('memberi nilai bila siap sebelum batas', async () => {
    await expect(tungguSebentar(Promise.resolve('siap'))).resolves.toBe('siap');
  });

  it('memberi undefined setelah 200 ms agar layar tidak tertahan', async () => {
    vi.useFakeTimers();
    const hasil = tungguSebentar(new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(200);
    await expect(hasil).resolves.toBeUndefined();
  });
});

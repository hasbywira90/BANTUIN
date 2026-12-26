import { afterEach, describe, expect, it, vi } from 'vitest';
import { salinTeks } from '../../lib/salin.js';

/** Mencatat apa yang sedang terpilih saat `execCommand('copy')` dipanggil. */
const pasangCaraLama = (hasil: boolean) => {
  const terpilih: string[] = [];
  document.execCommand = vi.fn(() => {
    terpilih.push((document.activeElement as HTMLTextAreaElement).value);
    return hasil;
  });
  return terpilih;
};

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('salinTeks', () => {
  it('memakai papan klip modern bila tersedia', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const lama = pasangCaraLama(true);
    expect(await salinTeks('es teh')).toBe(true);
    expect(writeText).toHaveBeenCalledWith('es teh');
    expect(lama).toEqual([]);
  });

  it.each([
    ['tidak ada (http://alamat-wifi)', {}],
    [
      'ditolak',
      { clipboard: { writeText: () => Promise.reject(new DOMException('', 'NotAllowedError')) } },
    ],
  ])('papan klip modern %s: cara lama menyalin, lalu fokus kembali', async (_nama, navigator) => {
    vi.stubGlobal('navigator', navigator);
    const lama = pasangCaraLama(true);
    const tombol = document.body.appendChild(document.createElement('button'));
    tombol.focus();
    expect(await salinTeks('es teh\nbaris dua')).toBe(true);
    expect(lama).toEqual(['es teh\nbaris dua']);
    expect(document.activeElement).toBe(tombol);
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('melapor gagal bila kedua cara gagal', async () => {
    vi.stubGlobal('navigator', {});
    pasangCaraLama(false);
    expect(await salinTeks('es teh')).toBe(false);
  });
});

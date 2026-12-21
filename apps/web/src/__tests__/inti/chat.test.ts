import { describe, expect, it } from 'vitest';
import { RETENSI_CHAT, pesanModul, tambahPesan } from '../../db/chat.js';
import { buatDb } from '../../db/db.js';

describe('retensi chat', () => {
  it('menyimpan 100 pesan terakhir per modul saja', async () => {
    const db = buatDb('uji-retensi');
    for (let i = 0; i < RETENSI_CHAT + 5; i++) {
      await tambahPesan('catetin', 'pengguna', `pesan ${i}`, db);
    }
    await tambahPesan('umum', 'pengguna', 'lain modul', db);
    const catetin = await pesanModul('catetin', db);
    expect(catetin).toHaveLength(RETENSI_CHAT);
    expect(catetin.at(-1)?.isi).toBe(`pesan ${RETENSI_CHAT + 4}`);
    expect(await pesanModul('umum', db)).toHaveLength(1);
    db.close();
  });
});

import type { Transaksi } from '@bantuin/shared';
import { describe, expect, it } from 'vitest';
import { buatDb } from '../../db/db.js';
import { gantiDenganImpor, hapusSemua, kumpulkanEkspor, periksaImpor } from '../../db/ekspor.js';

const transaksi: Transaksi = {
  id: 't1',
  tanggal: '2026-12-21',
  tipe: 'masuk',
  item: 'es teh',
  jumlah: 20,
  hargaSatuan: 5_000,
  total: 100_000,
  kategori: 'penjualan',
  pribadi: false,
  sumber: 'chat',
  dibuatPada: '2026-12-21T10:00:00.000+07:00',
};

describe('ekspor → hapus → impor', () => {
  it('memulihkan semua data', async () => {
    const db = buatDb('uji-ekspor');
    await db.transaksi.add(transaksi);
    await db.produk.add({ id: 'p1', nama: 'Es teh', hargaJual: 5_000 });
    await db.chat.add({
      id: 'c1',
      modul: 'catetin',
      peran: 'pengguna',
      isi: 'jual 20 es teh',
      dibuatPada: '2026-12-21T10:00:00.000+07:00',
    });

    const berkas = await kumpulkanEkspor(db);
    const teks = JSON.stringify(berkas);
    await hapusSemua(db);
    expect(await db.transaksi.count()).toBe(0);

    const hasil = periksaImpor(teks);
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    await gantiDenganImpor(hasil.berkas, db);
    expect(await db.transaksi.toArray()).toEqual([transaksi]);
    expect(await db.produk.count()).toBe(1);
    expect(await db.chat.count()).toBe(1);
    db.close();
  });

  it('berkas asing ditolak tanpa mengubah data', async () => {
    expect(periksaImpor('bukan json')).toMatchObject({ ok: false, alasan: 'bukan_json' });
    expect(periksaImpor(JSON.stringify({ app: 'lain' }))).toMatchObject({
      ok: false,
      alasan: 'app_tidak_dikenal',
    });
  });
});

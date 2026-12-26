import type { Transaksi } from '@bantuin/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { db } from '../../db/db.js';
import { buatId, waktuIso } from '../../lib/waktu.js';
import { Riwayat } from '../../routes/catetin/Riwayat.js';
import { kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);

it('mencari di seluruh riwayat meski yang dirender baru halaman pertama', async () => {
  const catatan = Array.from({ length: 41 }, (_, i): Transaksi => ({
    id: buatId(),
    tanggal: i === 0 ? '2026-12-01' : '2026-12-02',
    dibuatPada: waktuIso(),
    tipe: 'masuk',
    kategori: 'penjualan',
    sumber: 'manual',
    pribadi: false,
    item: i === 0 ? 'Roti kelapa' : 'Teh',
    jumlah: 1,
    hargaSatuan: 5000,
    total: 5000,
  }));
  await db.transaksi.bulkAdd(catatan);
  renderDiRute(<Riwayat />);
  const cari = await screen.findByLabelText('Cari barang');
  expect(screen.getAllByRole('listitem')).toHaveLength(40);
  expect(screen.queryByRole('button', { name: 'Edit Roti kelapa' })).toBeNull();
  await userEvent.type(cari, 'kelapa');
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Edit Roti kelapa' })).toBeVisible();
  await userEvent.clear(cari);
  await userEvent.click(screen.getByRole('button', { name: 'Tampilkan lagi' }));
  expect(screen.getAllByRole('listitem')).toHaveLength(41);
  expect(await db.transaksi.count()).toBe(41);
});

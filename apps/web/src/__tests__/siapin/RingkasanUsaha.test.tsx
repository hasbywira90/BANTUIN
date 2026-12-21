import { formatRupiah, type Transaksi } from '@bantuin/shared';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/db.js';
import { RingkasanUsaha } from '../../routes/siapin/RingkasanUsaha.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);
afterEach(() => vi.unstubAllGlobals());

const t = (tanggal: string, total: number, item = 'es teh'): Transaksi => ({
  id: crypto.randomUUID(),
  tanggal,
  tipe: 'masuk',
  item,
  jumlah: 1,
  hargaSatuan: null,
  total,
  kategori: 'penjualan',
  pribadi: false,
  sumber: 'manual',
  dibuatPada: `${tanggal}T10:00:00.000+07:00`,
});

describe('Ringkasan Usaha', () => {
  it('angka dari Catetin; permintaan narasi membawa angka yang sama', async () => {
    await db.transaksi.bulkAdd([t('2026-11-02', 2_000_000), t('2026-12-02', 1_000_000, 'keripik')]);
    await db.profil.put({
      id: 'utama',
      jenisUsaha: 'kuliner',
      kanalJual: ['wa'],
      dibuatPada: '2026-12-01T10:00:00.000+07:00',
    });
    const { f, panggilan } = fetchTiruan({ narasi: 'Narasi uji.' });
    vi.stubGlobal('fetch', f);
    renderDiRute(<RingkasanUsaha />);

    expect((await screen.findByTestId('rata-pemasukan')).textContent).toContain(
      formatRupiah(1_500_000),
    );
    expect(screen.getByTestId('bulan-tercatat')).toHaveTextContent('2');

    await userEvent.click(screen.getByRole('button', { name: 'Susun narasi' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Pilih jenis dan lama usaha dulu');
    await userEvent.click(screen.getByLabelText('6 bulan sampai 2 tahun'));
    await userEvent.click(screen.getByRole('button', { name: 'Susun narasi' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Narasi (boleh diedit)')).toHaveValue('Narasi uji.'),
    );
    expect(panggilan[0]?.body).toMatchObject({
      jenisUsaha: 'kuliner',
      lamaUsaha: '6bln-2thn',
      rataRataPemasukanBulanan: 1_500_000,
      jumlahBulanTercatat: 2,
      produkUtama: ['es teh', 'keripik'],
    });
    expect((await db.profil.get('utama'))?.lamaUsaha).toBe('6bln-2thn');
  });
});

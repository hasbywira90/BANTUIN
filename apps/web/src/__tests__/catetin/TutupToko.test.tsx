import type { Transaksi } from '@bantuin/shared';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/db.js';
import { sudahTutupToko } from '../../lib/jejak.js';
import { hariIni } from '../../lib/waktu.js';
import { TutupToko } from '../../routes/catetin/TutupToko.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(async () => {
  await kosongkanDb();
  localStorage.clear();
});
afterEach(() => vi.unstubAllGlobals());

const transaksi = (
  item: string,
  jumlah: number,
  total: number,
  ubah: Partial<Transaksi> = {},
): Transaksi => ({
  id: crypto.randomUUID(),
  tanggal: hariIni(),
  tipe: 'masuk',
  item,
  jumlah,
  hargaSatuan: total / jumlah,
  total,
  kategori: 'penjualan',
  pribadi: false,
  sumber: 'chat',
  dibuatPada: new Date().toISOString(),
  ...ubah,
});

async function isiHariIni() {
  await db.transaksi.bulkAdd([
    transaksi('es teh', 20, 100_000),
    transaksi('keripik', 2, 30_000),
    transaksi('gula', 1, 30_000, { tipe: 'keluar', kategori: 'bahan' }),
    transaksi('es teh', 50, 250_000, { tanggal: '2020-01-01' }),
  ]);
}

describe('Tutup Toko (CAT-12)', () => {
  it('rekap hari ini dari kode; andalan = paling laku bila belum ada HPP; promo WA tanpa diskon', async () => {
    await isiHariIni();
    const { f, panggilan } = fetchTiruan({
      wa: 'Besok es teh Rp5.000 ya Kak!',
      perluTinjau: false,
    });
    vi.stubGlobal('fetch', f);
    renderDiRute(<TutupToko />);

    // Masuk 130.000, keluar 30.000. Untung belum ditebak karena HPP belum ada.
    expect(await screen.findByTestId('sisa-uang')).toHaveTextContent(/100\.000/);
    expect(screen.getByTestId('perkiraan-untung')).toHaveTextContent('Belum ketahuan');
    expect(screen.getByTestId('produk-andalan')).toHaveTextContent(
      'Andalan hari ini: es teh. Paling banyak terjual hari ini: 20.',
    );
    expect(screen.getByRole('link', { name: 'Hitung HPP dulu' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Bikin teks promo WA' }));
    expect(await screen.findByLabelText(/Teks promo WhatsApp untuk besok/)).toHaveValue(
      'Besok es teh Rp5.000 ya Kak!',
    );
    expect(panggilan[0]?.body).toEqual({
      produk: { nama: 'es teh', hargaJual: 5_000, klaimDiberikanPengguna: [] },
      nada: 'santai',
      jenis: ['wa'],
    });
    expect(screen.getByRole('link', { name: 'Bikin konten lengkap di Ramein' })).toHaveAttribute(
      'href',
      '/app/ramein?produk=es+teh&harga=5000',
    );
  });

  it('dengan HPP: andalan = untung terbesar; diskon Promo Aman ikut terkirim', async () => {
    await isiHariIni();
    await db.produk.add({ id: 'p1', nama: 'Keripik', hargaJual: 15_000 });
    await db.hpp.add({
      id: 'h1',
      produkId: 'p1',
      hasilPerBatch: 1,
      bahan: [],
      tenagaKerja: 0,
      overhead: 0,
      kemasanPerUnit: 0,
      penyusutan: [],
      markup: 0.5,
      hppPerUnit: 5_000,
      hargaSaran: 7_500,
      dibuatPada: '2026-12-22T09:00:00.000+07:00',
    });
    const { f, panggilan } = fetchTiruan({ wa: 'Promo keripik', perluTinjau: false });
    vi.stubGlobal('fetch', f);
    renderDiRute(<TutupToko />);

    expect(await screen.findByTestId('produk-andalan')).toHaveTextContent(
      'Andalan hari ini: keripik. Untungnya paling besar hari ini:',
    );
    // 30.000 − 2 × 5.000; es teh belum ber-HPP jadi disebut belum termasuk.
    expect(screen.getByTestId('perkiraan-untung')).toHaveTextContent(/20\.000/);
    expect(screen.getByTestId('ringkas-untung')).toHaveTextContent('Belum termasuk es teh');
    await userEvent.click(screen.getByRole('button', { name: 'Diskon 10%' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bikin teks promo WA' }));
    await waitFor(() => expect(panggilan).toHaveLength(1));
    expect(panggilan[0]?.body).toMatchObject({
      produk: { nama: 'keripik', hargaJual: 15_000 },
      promo: { diskonPersen: 10, hargaPromo: 13_500 },
    });
  });

  it('tanpa penjualan hari ini: tidak ada promo; Selesai menandai toko tutup', async () => {
    renderDiRute(<TutupToko />);
    expect(
      await screen.findByText(/belum ada produk andalan buat promo besok/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bikin teks promo WA' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Selesai, tutup toko' }));
    expect(screen.getByText(/Toko sudah ditutup/)).toBeInTheDocument();
    expect(sudahTutupToko(hariIni())).toBe(true);
  });

  it('teks promo AI tidak tersimpan apa pun ke basis data', async () => {
    await isiHariIni();
    const { f } = fetchTiruan({ wa: 'Promo', perluTinjau: true });
    vi.stubGlobal('fetch', f);
    renderDiRute(<TutupToko />);
    await userEvent.click(await screen.findByRole('button', { name: 'Bikin teks promo WA' }));
    expect(await screen.findByText(/Ada angka yang perlu Kakak cek lagi/)).toBeInTheDocument();
    expect(await db.konten.count()).toBe(0);
    expect(await db.transaksi.count()).toBe(4);
  });
});

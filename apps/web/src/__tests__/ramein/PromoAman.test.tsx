import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/db.js';
import { Ramein } from '../../routes/ramein/Ramein.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);
afterEach(() => vi.unstubAllGlobals());

const RESPONS = {
  deskripsi: 'Keripik renyah.',
  caption: [
    { gaya: 'santai', teks: 'a' },
    { gaya: 'promo', teks: 'b' },
    { gaya: 'bercerita', teks: 'c' },
  ],
  wa: 'Halo Kak',
  kalender: Array.from({ length: 7 }, (_, i) => ({
    hari: i + 1,
    jenis: 'edukasi',
    ide: 'x',
    pembuka: 'y',
  })),
  perluTinjau: false,
};

async function simpanHpp(nama: string, hargaJual: number, hppPerUnit: number) {
  await db.produk.add({ id: 'p1', nama, hargaJual });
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
    hppPerUnit,
    hargaSaran: 15_000,
    dibuatPada: '2026-12-22T09:00:00.000+07:00',
  });
}

async function isiProduk(nama: string, harga: string) {
  await userEvent.type(screen.getByLabelText(/Nama produk/), nama);
  await userEvent.type(screen.getByLabelText(/Harga/), harga);
}

describe('Promo Aman di Ramein (RAM-09)', () => {
  it('tanpa HPP: ajakan hitung HPP, tidak ada pilihan diskon, promo tidak dikirim', async () => {
    const { f, panggilan } = fetchTiruan(RESPONS);
    vi.stubGlobal('fetch', f);
    renderDiRute(<Ramein />);
    await isiProduk('Keripik', '15000');
    expect(screen.getByRole('link', { name: 'Hitung HPP dulu' })).toHaveAttribute(
      'href',
      '/app/catetin/hpp',
    );
    expect(screen.queryByRole('button', { name: /^Diskon/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    await waitFor(() => expect(panggilan).toHaveLength(1));
    expect(panggilan[0]?.body).not.toHaveProperty('promo');
  });

  it('dengan HPP: batas diskon dari kode; diskon terpilih dikirim sebagai angka jadi', async () => {
    await simpanHpp('Keripik', 15_000, 10_000);
    const { f, panggilan } = fetchTiruan(RESPONS);
    vi.stubGlobal('fetch', f);
    renderDiRute(<Ramein />);
    await isiProduk('keripik', '15000');

    // HPP 10.000 → batas aman 11.500 → diskon maksimal 20% (Rp12.000).
    expect(await screen.findByTestId('batas-promo')).toHaveTextContent(/20%.*12\.000/);
    const chip = screen.getAllByRole('button', { name: /^Diskon \d+%$/ });
    expect(chip.map((c) => c.textContent)).toEqual([
      'Diskon 5%',
      'Diskon 10%',
      'Diskon 15%',
      'Diskon 20%',
    ]);

    await userEvent.click(screen.getByRole('button', { name: 'Diskon 10%' }));
    expect(within(screen.getByTestId('promo-aman')).getByRole('status')).toHaveTextContent(
      /13\.500.*3\.500/,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    await waitFor(() => expect(panggilan).toHaveLength(1));
    expect(panggilan[0]?.body).toMatchObject({ promo: { diskonPersen: 10, hargaPromo: 13_500 } });
  });

  it('harga diubah sampai diskon tidak aman lagi → promo tidak dikirim', async () => {
    await simpanHpp('Keripik', 15_000, 10_000);
    const { f, panggilan } = fetchTiruan(RESPONS);
    vi.stubGlobal('fetch', f);
    renderDiRute(<Ramein />);
    await isiProduk('Keripik', '15000');
    await userEvent.click(await screen.findByRole('button', { name: 'Diskon 20%' }));
    const harga = screen.getByLabelText(/Harga/);
    await userEvent.clear(harga);
    await userEvent.type(harga, '12000');
    expect(screen.getByText(/Belum ada ruang diskon yang aman/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    await waitFor(() => expect(panggilan).toHaveLength(1));
    expect(panggilan[0]?.body).not.toHaveProperty('promo');
  });

  it('isian dari tautan Tutup Toko', () => {
    renderDiRute(<Ramein />, '/app/ramein?produk=es%20teh&harga=5000');
    expect(screen.getByLabelText(/Nama produk/)).toHaveValue('es teh');
    expect(screen.getByLabelText(/Harga/)).toHaveValue('5.000');
  });
});

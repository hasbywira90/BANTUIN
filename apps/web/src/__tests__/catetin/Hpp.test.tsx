import { formatRupiah, hitungHPP, nilaiHarga } from '@bantuin/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  isianAwal,
  keMasukanHPP,
  periksaLangkah,
  type IsianHPP,
} from '../../components/catetin/hpp-form.js';
import { db } from '../../db/db.js';
import { Hpp } from '../../routes/catetin/Hpp.js';
import { kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);

const ketik = async (el: HTMLElement, teks: string) => {
  await userEvent.clear(el);
  await userEvent.type(el, teks);
};

describe('hpp-form', () => {
  it('menolak satuan yang tidak bisa dikonversi', () => {
    const s: IsianHPP = {
      ...isianAwal(),
      bahan: [
        {
          kunci: 'a',
          nama: 'telur',
          hargaBeli: 30_000,
          jumlahBeli: 1,
          satuanBeli: 'kg',
          jumlahPakai: 4,
          satuanPakai: 'butir',
        },
      ],
    };
    expect(periksaLangkah(2, s)['a.jumlahPakai']).toMatch(/tidak bisa diubah/);
    expect(keMasukanHPP(s)).toBeNull();
  });
});

describe('Kalkulator HPP (contoh SDD 7.3)', () => {
  it('4 langkah menghasilkan angka yang sama dengan hitungHPP, lalu tersimpan', async () => {
    renderDiRute(<Hpp />);

    // Langkah 1
    await ketik(screen.getByLabelText('Nama produk'), 'Es teh');
    await ketik(screen.getByLabelText('Hasil per batch (jumlah produk jadi)'), '20');
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));

    // Langkah 2: teh dan gula
    expect(screen.getByText(/Langkah 2 dari 4/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tambah bahan' }));
    const isiBahan = async (
      no: number,
      nama: string,
      harga: string,
      beli: string,
      satBeli: string,
      pakai: string,
    ) => {
      const f = screen.getByRole('group', { name: `Bahan ${no}` });
      await ketik(within(f).getByLabelText('Nama bahan'), nama);
      await ketik(within(f).getByLabelText('Harga beli'), harga);
      await ketik(within(f).getByLabelText('Jumlah beli'), beli);
      await userEvent.selectOptions(within(f).getByLabelText(`Satuan beli bahan ${no}`), satBeli);
      await ketik(within(f).getByLabelText('Jumlah dipakai per batch'), pakai);
      await userEvent.selectOptions(within(f).getByLabelText(`Satuan pakai bahan ${no}`), 'g');
    };
    await isiBahan(1, 'Teh', '25000', '250', 'g', '25');
    await isiBahan(2, 'Gula', '16000', '1', 'kg', '400');
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));

    // Langkah 3
    await ketik(screen.getByLabelText('Tenaga kerja per batch'), '20000');
    await ketik(screen.getByLabelText('Gas, listrik, dan lain-lain per batch'), '3000');
    await ketik(screen.getByLabelText('Kemasan per produk'), '300');
    await userEvent.click(screen.getByRole('button', { name: 'Tambah alat (opsional)' }));
    const alat = screen.getByRole('group', { name: 'Alat 1 (penyusutan)' });
    await ketik(within(alat).getByLabelText('Nama alat'), 'Dispenser');
    await ketik(within(alat).getByLabelText('Harga alat'), '600000');
    await ketik(within(alat).getByLabelText('Umur pakai (bulan)'), '24');
    await ketik(within(alat).getByLabelText('Batch per bulan'), '40');
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));

    // Langkah 4
    const harapan = hitungHPP({
      hasilPerBatch: 20,
      bahan: [
        {
          nama: 'Teh',
          hargaBeli: 25_000,
          jumlahBeli: 250,
          satuanBeli: 'g',
          jumlahPakai: 25,
          satuanPakai: 'g',
        },
        {
          nama: 'Gula',
          hargaBeli: 16_000,
          jumlahBeli: 1,
          satuanBeli: 'kg',
          jumlahPakai: 400,
          satuanPakai: 'g',
        },
      ],
      tenagaKerja: 20_000,
      overhead: 3_000,
      kemasanPerUnit: 300,
      penyusutan: [{ nama: 'Dispenser', hargaAlat: 600_000, umurBulan: 24, batchPerBulan: 40 }],
      markup: 0.5,
    });
    expect(harapan.hppTampil).toBe(1_926);
    expect(harapan.hargaSaran).toBe(3_000);
    expect(screen.getByTestId('hpp-per-unit').textContent).toContain(
      formatRupiah(harapan.hppTampil),
    );
    expect(screen.getByTestId('total-batch').textContent).toContain(
      formatRupiah(harapan.totalBiayaBatch),
    );
    expect(screen.getByTestId('harga-saran').textContent).toContain(
      formatRupiah(harapan.hargaSaran),
    );

    // Harga sekarang Rp2.000 → tipis (bukan rugi), sesuai DESIGN 8.5
    await ketik(screen.getByLabelText('Harga jual sekarang'), '2000');
    expect(nilaiHarga(2_000, harapan.hppPerUnit).status).toBe('tipis');
    expect(screen.getByText('Tipis')).toBeInTheDocument();
    expect(screen.getByText(/Untungnya tipis/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: `Pakai ${formatRupiah(3_000)}` }));
    expect(screen.getByLabelText('Harga jual sekarang')).toHaveValue('3.000');
    expect(screen.getByText('Cukup')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));
    await waitFor(async () => expect(await db.hpp.count()).toBe(1));
    const [hpp] = await db.hpp.toArray();
    expect(hpp?.hppPerUnit).toBeCloseTo(1_926.25, 10);
    expect((await db.produk.toArray())[0]).toMatchObject({ nama: 'Es teh', hargaJual: 3_000 });
  });

  it('isian langkah 1 kosong tidak bisa lanjut', async () => {
    renderDiRute(<Hpp />);
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));
    expect(screen.getByText('Nama produk belum diisi.')).toBeInTheDocument();
    expect(screen.getByText(/Langkah 1 dari 4/)).toBeInTheDocument();
  });
});

describe('HPP dari tautan ?produk=', () => {
  const rute = (nama: string) => `/app/catetin/hpp?${new URLSearchParams({ produk: nama })}`;

  it('produk yang pernah dihitung langsung terbuka di hasil, bahan tidak diketik ulang', async () => {
    await db.produk.add({ id: 'p1', nama: 'Es teh', hargaJual: 1_500 });
    await db.hpp.add({
      id: 'h1',
      produkId: 'p1',
      hasilPerBatch: 20,
      bahan: [
        {
          nama: 'Gula',
          hargaBeli: 16_000,
          jumlahBeli: 1,
          satuanBeli: 'kg',
          jumlahPakai: 2,
          satuanPakai: 'kg',
        },
      ],
      tenagaKerja: 8_000,
      overhead: 0,
      kemasanPerUnit: 0,
      penyusutan: [],
      markup: 0.5,
      hppPerUnit: 2_000,
      hargaSaran: 3_000,
      dibuatPada: '2026-12-22T09:00:00.000+07:00',
    });
    renderDiRute(<Hpp />, rute('es teh'), '/app/catetin/hpp');
    expect(await screen.findByText(/Langkah 4 dari 4/)).toBeInTheDocument();
    expect(screen.getByText(/Harga jual Kakak di bawah modal per produk/)).toBeInTheDocument();
  });

  it('produk baru: nama sudah terisi di langkah 1', async () => {
    renderDiRute(<Hpp />, rute('keripik'), '/app/catetin/hpp');
    expect(await screen.findByLabelText('Nama produk')).toHaveValue('keripik');
    expect(screen.getByText(/Langkah 1 dari 4/)).toBeInTheDocument();
  });
});

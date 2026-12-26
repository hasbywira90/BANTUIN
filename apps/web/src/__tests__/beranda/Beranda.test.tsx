import { rentangPeriode, tambahHari, type Transaksi } from '@bantuin/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BukuWarung } from '../../components/beranda/BukuWarung.js';
import { db } from '../../db/db.js';
import { buatId, hariIni, waktuIso } from '../../lib/waktu.js';
import { Beranda, KUNCI_SAPAAN } from '../../routes/beranda/Beranda.js';
import { muatRingkasan } from '../../routes/beranda/ringkasan.js';
import { susunHasilCekin } from '../../routes/cekin/Cekin.js';
import { kosongkanDb, renderDiRute } from '../bantu.js';

const transaksi = (ubah: Partial<Transaksi> = {}): Transaksi => ({
  id: buatId(),
  tanggal: hariIni(),
  dibuatPada: waktuIso(),
  tipe: 'masuk',
  kategori: 'penjualan',
  sumber: 'manual',
  item: 'Roti',
  jumlah: 1,
  hargaSatuan: null,
  pribadi: false,
  total: 12500,
  ...ubah,
});

async function simpanHpp(nama: string, hargaJual: number, hppPerUnit: number) {
  const produkId = buatId();
  await db.produk.add({ id: produkId, nama, hargaJual });
  await db.hpp.add({
    id: buatId(),
    produkId,
    hasilPerBatch: 1,
    bahan: [],
    tenagaKerja: 0,
    overhead: 0,
    kemasanPerUnit: 0,
    penyusutan: [],
    markup: 0.5,
    hppPerUnit,
    hargaSaran: hppPerUnit * 2,
    dibuatPada: waktuIso(),
  });
}

beforeEach(async () => {
  await kosongkanDb();
  localStorage.setItem(KUNCI_SAPAAN, '1');
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});
afterEach(() => vi.unstubAllGlobals());

it('tombol sapaan pertama langsung pindah halaman tanpa menampilkan ringkasan dulu', async () => {
  localStorage.removeItem(KUNCI_SAPAAN);
  renderDiRute(<Beranda />, '/app');
  const judul = await screen.findByRole('heading', { level: 1, name: /aku Cilin/ });
  const tombol = screen.getByRole('link', { name: 'Langsung coba Catetin' });
  tombol.addEventListener('click', (e) => e.preventDefault());
  await userEvent.click(tombol);
  expect(localStorage.getItem(KUNCI_SAPAAN)).toBe('1');
  expect(judul).toBeVisible();
});

describe('Buku Warung', () => {
  it('saran awal hanya siap bila kedua tabel kosong, termasuk catatan di luar minggu ini', async () => {
    expect((await muatRingkasan())?.kosong).toBe(true);
    await db.transaksi.add(transaksi({ tanggal: tambahHari(hariIni(), -10) }));
    expect((await muatRingkasan())?.kosong).toBe(false);
    await db.transaksi.clear();
    await db.transaksi.add(transaksi({ pribadi: true }));
    expect((await muatRingkasan())?.kosong).toBe(false);
    await db.transaksi.clear();
    await db.cekin.add(
      susunHasilCekin({
        jenisUsaha: 'kuliner',
        kanalJual: ['wa'],
        rutinPromosi: 2,
        pencatatan: 2,
        tahuUntung: 1,
        nib: 1,
        nyamanPonsel: 0,
      }),
    );
    expect((await muatRingkasan())?.kosong).toBe(false);
  });

  it('saat menunggu data tidak menampilkan nol atau menyimpulkan catatan kosong', () => {
    renderDiRute(<BukuWarung keuangan={undefined} />);
    expect(screen.getByText('Memuat catatan minggu ini…')).toBeInTheDocument();
    expect(screen.queryByText(/Belum ada|Rp/)).not.toBeInTheDocument();
  });

  it('menghitung Senin sampai Minggu dan mengikuti perubahan data tanpa memuat ulang', async () => {
    const { mulai, selesai } = rentangPeriode('mingguan', hariIni());
    const penjualan = transaksi({ tanggal: mulai });
    await db.transaksi.bulkAdd([
      penjualan,
      transaksi({ tanggal: selesai, tipe: 'keluar', total: 15000 }),
      transaksi({ pribadi: true }),
      transaksi({ tanggal: tambahHari(mulai, -1) }),
      transaksi({ tanggal: tambahHari(selesai, 1) }),
    ]);
    renderDiRute(<Beranda />, '/app');
    const laba = await screen.findByTestId('untung-minggu');
    expect(laba).toHaveTextContent('2.500');
    expect(screen.getByRole('heading', { name: 'Lebih banyak keluar minggu ini' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Lihat laporan' }).closest('dl')).toBeNull();
    await db.transaksi.update(penjualan.id, { total: 40000 });
    await waitFor(() => expect(laba).toHaveTextContent('25.000'));
    expect(screen.getByRole('heading', { name: 'Sisa uang minggu ini' })).toBeVisible();
    await db.transaksi.clear();
    expect(await screen.findByText('Belum ada catatan usaha.')).toBeVisible();
    expect(screen.queryByTestId('untung-minggu')).not.toBeInTheDocument();
  });

  it('dengan HPP menampilkan perkiraan untung, dan harga rugi menjadi saran pertama', async () => {
    await simpanHpp('Roti', 2_000, 2_500);
    await db.transaksi.bulkAdd([
      transaksi({ jumlah: 10, total: 20_000 }),
      transaksi({ item: 'Donat', total: 5_000 }),
    ]);
    renderDiRute(<Beranda />, '/app');
    expect(await screen.findByRole('heading', { name: 'Perkiraan rugi minggu ini' })).toBeVisible();
    expect(screen.getByTestId('untung-minggu')).toHaveTextContent('5.000');
    expect(screen.getByText('Belum termasuk 1 produk tanpa HPP')).toBeVisible();
    const saran = await screen.findByTestId('saran-cilin');
    expect(saran).toHaveTextContent('Tiap laku malah rugi');
    expect(within(saran).getByRole('link')).toHaveAttribute('href', '/app/catetin/hpp?produk=Roti');
  });

  it('pengingat cadangan tetap memakai tanggal pencatatan pertama di luar minggu ini', async () => {
    const lama = new Date(Date.now() - 10 * 86400000);
    await db.transaksi.add(transaksi({ tanggal: hariIni(lama), dibuatPada: waktuIso(lama) }));
    renderDiRute(<Beranda />, '/app');
    const pesan = await screen.findByRole('note');
    expect(screen.getByText('Belum ada catatan usaha.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Cek kondisi usahaku' })).toHaveAttribute(
      'href',
      '/app/cekin',
    );
    await userEvent.click(within(pesan).getByRole('button', { name: 'Nanti saja' }));
    expect(pesan).not.toBeInTheDocument();
    expect(await db.transaksi.count()).toBe(1);
  });

  it('saran dan progres mengikuti langkah manual dan transaksi otomatis dari seluruh riwayat', async () => {
    const cekin = susunHasilCekin({
      jenisUsaha: 'kuliner',
      kanalJual: ['wa'],
      rutinPromosi: 2,
      pencatatan: 2,
      tahuUntung: 1,
      nib: 1,
      nyamanPonsel: 0,
    });
    await db.cekin.add(cekin);
    // Enam hari penjualan lama; hari ketujuh dicatat hari ini dan menyelesaikan "catat 7 hari".
    await db.transaksi.bulkAdd(
      [15, 16, 17, 18, 19, 20].map((n) => transaksi({ tanggal: tambahHari(hariIni(), -n) })),
    );
    renderDiRute(<Beranda />, '/app');
    const saran = await screen.findByTestId('saran-cilin');
    expect(saran).toHaveTextContent('kenalkan produk');
    expect(within(saran).getByRole('link')).toHaveAttribute('href', '/app/ramein');
    await db.transaksi.add(transaksi());
    await waitFor(() => expect(saran).toHaveTextContent('untungnya belum ketahuan'));
    await simpanHpp('Roti', 12_500, 5_000);
    await waitFor(() => expect(saran).toHaveTextContent('promosikan jualan'));
    const ringkasan = screen.getByText('Rencana minggu ini').closest('summary')!;
    expect(ringkasan).toHaveTextContent('1 dari 3');
    await userEvent.click(ringkasan);
    expect(screen.getByRole('checkbox', { name: /Catat semua/ })).toBeDisabled();
    await userEvent.click(screen.getByRole('checkbox', { name: /Buat deskripsi/ }));
    await waitFor(() => expect(ringkasan).toHaveTextContent('2 dari 3'));
    expect(within(saran).getByRole('link')).toHaveAttribute('href', '/app/siapin');
    const tersimpan = await db.cekin.get(cekin.id);
    expect(tersimpan?.rencana.filter((l) => l.selesai).map((l) => l.aksiId)).toEqual(['RAM-A1']);
  });
});

import { nilaiCekin } from '@bantuin/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/db.js';
import { Cekin } from '../../routes/cekin/Cekin.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);
afterEach(() => vi.unstubAllGlobals());

const JAWABAN = [
  'Kuliner (makanan dan minuman)',
  'WhatsApp',
  'Hampir tidak pernah',
  'Tidak mencatat',
  'Kira-kira saja',
  'Belum, tapi tahu caranya',
  'Nyaman',
];

describe('Cekin', () => {
  it('7 pertanyaan satu per layar; Lanjut aktif setelah dijawab; hasil dihitung kode dan tersimpan', async () => {
    // AI rencana gagal → alasan bawaan katalog tetap tampil.
    const { f } = fetchTiruan(
      { error: { code: 'ai_unavailable', message: 'x', retryable: true } },
      { status: 503 },
    );
    vi.stubGlobal('fetch', f);
    renderDiRute(<Cekin />);

    await userEvent.click(await screen.findByRole('button', { name: 'Mulai pertanyaan' }));
    for (const [i, jawab] of JAWABAN.entries()) {
      expect(screen.getByText(`Pertanyaan ${i + 1} dari 7`)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
      const lanjut = screen.getByRole('button', { name: i === 6 ? 'Lihat hasil' : 'Lanjut' });
      expect(lanjut).toBeDisabled();
      await userEvent.click(screen.getByLabelText(jawab));
      expect(lanjut).toBeEnabled();
      await userEvent.click(lanjut);
    }

    expect(await screen.findByRole('heading', { name: 'Kondisi usaha Kakak' })).toHaveFocus();
    const harapan = nilaiCekin({
      jenisUsaha: 'kuliner',
      kanalJual: ['wa'],
      rutinPromosi: 2,
      pencatatan: 2,
      tahuUntung: 1,
      nib: 1,
      nyamanPonsel: 0,
    }).status;
    expect(harapan).toEqual({
      pemasaran: 'prioritas',
      keuangan: 'prioritas',
      legalitas: 'perlu_perhatian',
      digital: 'aman',
    });
    expect(within(screen.getByTestId('area-pemasaran')).getByText('Prioritas')).toBeInTheDocument();
    expect(
      within(screen.getByTestId('area-legalitas')).getByText('Perlu perhatian'),
    ).toBeInTheDocument();
    expect(within(screen.getByTestId('area-digital')).getByText('Aman')).toBeInTheDocument();

    const [hasil] = await db.cekin.toArray();
    expect(hasil?.status).toEqual(harapan);
    expect(hasil?.rencana).toHaveLength(12);
    expect(await db.profil.get('utama')).toMatchObject({
      jenisUsaha: 'kuliner',
      kanalJual: ['wa'],
    });

    // Rencana: 12 tombol Buka, masing-masing ke rute katalog.
    const buka = screen.getAllByRole('link', { name: /^Buka: / });
    expect(buka).toHaveLength(12);
    expect(
      screen.getByRole('link', { name: 'Buka: Catat semua penjualan selama 7 hari' }),
    ).toHaveAttribute('href', '/app/catetin');
    await waitFor(() => expect(screen.queryByText(/aku pikirkan dulu/)).not.toBeInTheDocument());
  });

  it('Kembali kembali ke pertanyaan sebelumnya dengan jawaban tetap terpilih', async () => {
    renderDiRute(<Cekin />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mulai pertanyaan' }));
    await userEvent.click(screen.getByLabelText('Fashion'));
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut' }));
    expect(screen.getByText('Pertanyaan 2 dari 7')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Kembali' }));
    expect(screen.getByText('Pertanyaan 1 dari 7')).toBeInTheDocument();
    expect(screen.getByLabelText('Fashion')).toBeChecked();
  });

  it('cerita bebas ditafsirkan lalu dikonfirmasi; hanya pertanyaan kosong yang ditanyakan', async () => {
    const { f } = fetchTiruan({
      jawaban: {
        jenisUsaha: 'kuliner',
        kanalJual: ['wa'],
        rutinPromosi: null,
        pencatatan: 2,
        tahuUntung: null,
        nib: null,
        nyamanPonsel: null,
      },
    });
    vi.stubGlobal('fetch', f);
    renderDiRute(<Cekin />);
    await userEvent.type(
      await screen.findByLabelText('Ceritakan usaha Kakak (boleh dilewati)'),
      'jual keripik lewat WA, belum pernah nyatat',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Isi dari ceritaku' }));
    expect(
      await screen.findByRole('heading', { name: 'Aku tangkap begini, benar Kak?' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Tidak mencatat')).toBeInTheDocument();
    expect(screen.getByText('Tinggal 4 pertanyaan lagi.')).toBeInTheDocument();
    expect(await db.cekin.count()).toBe(0);

    await userEvent.click(screen.getByRole('button', { name: 'Benar, lanjut' }));
    expect(screen.getByText('Pertanyaan 3 dari 7')).toBeInTheDocument();
    expect(screen.getByText('Termasuk ini, tinggal 4 pertanyaan.')).toBeVisible();
  });

  it('menawarkan hasil di pertanyaan terakhir yang belum dijawab dari cerita', async () => {
    vi.stubGlobal(
      'fetch',
      fetchTiruan({
        jawaban: {
          jenisUsaha: 'kuliner',
          kanalJual: ['wa'],
          rutinPromosi: null,
          pencatatan: 2,
          tahuUntung: 1,
          nib: 1,
          nyamanPonsel: 0,
        },
      }).f,
    );
    renderDiRute(<Cekin />);
    await userEvent.type(await screen.findByLabelText(/Ceritakan usaha/), 'jualan keripik');
    await userEvent.click(screen.getByRole('button', { name: 'Isi dari ceritaku' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Benar, lanjut' }));
    expect(screen.getByText('Ini pertanyaan terakhir, Kak.')).toBeVisible();
    const tombol = screen.getByRole('button', { name: 'Lihat hasil' });
    expect(tombol).toBeDisabled();
    await userEvent.click(screen.getByLabelText('Tiap minggu'));
    expect(tombol).toBeEnabled();
    expect(await db.cekin.count()).toBe(0);
  });
});

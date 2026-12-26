import { DEMO_PARSE } from '@bantuin/shared';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/db.js';
import { CatatChat } from '../../routes/catetin/CatatChat.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);
afterEach(() => vi.unstubAllGlobals());

const KALIMAT = DEMO_PARSE.masukan.teks;

async function kirim(teks: string) {
  await userEvent.type(screen.getByLabelText('Ketik transaksi'), teks);
  await userEvent.click(screen.getByRole('button', { name: 'Kirim' }));
}

describe('Catetin: catat lewat chat', () => {
  it('kalimat → sheet konfirmasi; data baru tersimpan setelah Simpan', async () => {
    const { f, panggilan } = fetchTiruan(DEMO_PARSE.respons, { demo: true });
    vi.stubGlobal('fetch', f);
    renderDiRute(<CatatChat />);

    await kirim(KALIMAT);
    expect(
      await screen.findByRole('dialog', { name: 'Aku catat begini, benar Kak?' }),
    ).toBeInTheDocument();
    expect(panggilan[0]?.body).toMatchObject({ teks: KALIMAT });
    expect(screen.getByText('Mode demo')).toBeInTheDocument();
    expect(await db.transaksi.count()).toBe(0);

    await userEvent.click(screen.getByRole('button', { name: 'Simpan 2 transaksi' }));
    await waitFor(async () => expect(await db.transaksi.count()).toBe(2));
    const semua = await db.transaksi.toArray();
    expect(semua.map((t) => t.total).sort((a, b) => a - b)).toEqual([30_000, 100_000]);
    expect(await screen.findAllByText(/Beres! Sudah kucatat\./)).not.toHaveLength(0);
    expect(document.querySelector('[data-ekspresi="berhasil"]')).not.toBeNull();
  });

  it('kalimat ambigu → pertanyaan balik dengan chip, tanpa sheet dan tanpa nilai karangan', async () => {
    const tanya = {
      transaksi: [],
      perluKlarifikasi: 'Jualnya berapa, Kak? Aku belum menemukan harganya.',
    };
    const { f, panggilan } = fetchTiruan(tanya);
    vi.stubGlobal('fetch', f);
    renderDiRute(<CatatChat />);

    await kirim('jual es teh');
    expect(await screen.findByText(tanya.perluKlarifikasi)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Jawaban cepat' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '5 ribu' }));
    await waitFor(() => expect(panggilan).toHaveLength(2));
    expect(panggilan[1]?.body).toMatchObject({ teks: 'jual es teh. 5 ribu' });
    expect(await db.transaksi.count()).toBe(0);
  });

  it('galat AI → Cilin ragu dengan Coba lagi', async () => {
    const { f } = fetchTiruan(
      { error: { code: 'ai_unavailable', message: 'x', retryable: true } },
      { status: 503 },
    );
    vi.stubGlobal('fetch', f);
    renderDiRute(<CatatChat />);
    await kirim('jual 5 es teh');
    expect(await screen.findByRole('button', { name: 'Coba lagi' })).toBeInTheDocument();
    expect(document.querySelector('[data-ekspresi="ragu"]')).not.toBeNull();
  });

  it('teks berisi nomor panjang ditahan sebelum dikirim', async () => {
    const { f, panggilan } = fetchTiruan(DEMO_PARSE.respons);
    vi.stubGlobal('fetch', f);
    renderDiRute(<CatatChat />);
    await userEvent.type(
      screen.getByLabelText('Ketik transaksi'),
      'transfer ke rekening 1234567890',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('jangan tulis nomor rekening');
    expect(screen.getByRole('button', { name: 'Kirim' })).toBeDisabled();
    expect(panggilan).toHaveLength(0);
  });
});

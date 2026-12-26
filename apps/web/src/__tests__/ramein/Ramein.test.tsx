import { DEMO_CONTENT } from '@bantuin/shared';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/db.js';
import { Ramein } from '../../routes/ramein/Ramein.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);
afterEach(() => vi.unstubAllGlobals());

describe('Ramein', () => {
  it('bisa mengulang setelah galat dan mempertahankan draf bila pembuatan ulang gagal', async () => {
    const gagal = fetchTiruan({}, { status: 503 }).f;
    const sukses = fetchTiruan(DEMO_CONTENT.respons).f;
    vi.stubGlobal(
      'fetch',
      vi
        .fn(sukses)
        .mockImplementationOnce(gagal)
        .mockImplementationOnce(sukses)
        .mockImplementationOnce(gagal),
    );
    renderDiRute(<Ramein />);
    await userEvent.click(screen.getByRole('button', { name: 'Pakai contoh' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Coba lagi' }));
    expect(await screen.findByRole('tabpanel')).toHaveTextContent(DEMO_CONTENT.respons.deskripsi!);
    await userEvent.click(screen.getByRole('button', { name: 'Bikin ulang' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Draf sebelumnya masih bisa dipakai.',
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent(DEMO_CONTENT.respons.deskripsi!);
    expect(await db.konten.count()).toBe(0);
  });

  it('hanya nama dan harga yang wajib; tidak ada kolom prompt', async () => {
    const { f, panggilan } = fetchTiruan(DEMO_CONTENT.respons);
    vi.stubGlobal('fetch', f);
    renderDiRute(<Ramein />);

    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    expect(screen.getByText('Nama produk belum diisi.')).toBeInTheDocument();
    expect(screen.getByText('Harga belum diisi.')).toBeInTheDocument();
    expect(panggilan).toHaveLength(0);
    expect(screen.queryByLabelText(/prompt/i)).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/Nama produk/), 'Keripik');
    await userEvent.type(screen.getByLabelText(/Harga/), '15000');
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    await waitFor(() => expect(panggilan).toHaveLength(1));
    expect(panggilan[0]?.body).toMatchObject({
      produk: { nama: 'Keripik', hargaJual: 15_000, klaimDiberikanPengguna: [] },
      jenis: ['deskripsi', 'caption', 'wa', 'kalender'],
    });
  });

  it('hasil bertab: 3 caption, WA, 7 hari kalender; panah kanan pindah tab; Simpan menulis riwayat', async () => {
    const { f } = fetchTiruan(DEMO_CONTENT.respons, { demo: true });
    vi.stubGlobal('fetch', f);
    renderDiRute(<Ramein />);
    await userEvent.click(screen.getByRole('button', { name: 'Pakai contoh' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));

    const tabDeskripsi = await screen.findByRole('tab', { name: 'Deskripsi' });
    expect(tabDeskripsi).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent(DEMO_CONTENT.respons.deskripsi!);

    tabDeskripsi.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Caption' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Caption' })).toHaveFocus();
    for (const judul of ['Caption santai', 'Caption promo', 'Caption bercerita']) {
      expect(screen.getByRole('heading', { name: judul })).toBeInTheDocument();
    }

    await userEvent.click(screen.getByRole('tab', { name: 'Kalender' }));
    expect(screen.getAllByRole('heading', { name: /^Hari \d$/ })).toHaveLength(7);
    expect(screen.getByText('Mode demo')).toBeInTheDocument();

    expect(await db.konten.count()).toBe(0);
    await userEvent.click(screen.getByRole('button', { name: 'Simpan ke riwayat' }));
    await waitFor(async () => expect(await db.konten.count()).toBe(4));
    expect((await db.produk.toArray())[0]).toMatchObject({
      nama: DEMO_CONTENT.masukan.produk.nama,
      hargaJual: 15_000,
    });
  });

  it('edit caption mengubah teks yang disimpan', async () => {
    const { f } = fetchTiruan(DEMO_CONTENT.respons);
    vi.stubGlobal('fetch', f);
    renderDiRute(<Ramein />);
    await userEvent.click(screen.getByRole('button', { name: 'Pakai contoh' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bikin konten' }));
    await userEvent.click(await screen.findByRole('tab', { name: 'WhatsApp' }));
    await userEvent.click(screen.getByRole('button', { name: 'Edit teks promo whatsapp' }));
    const kolom = screen.getByRole('textbox', { name: 'Teks promo WhatsApp' });
    await userEvent.clear(kolom);
    await userEvent.type(kolom, 'Teks baru');
    await userEvent.click(screen.getByRole('button', { name: 'Simpan ke riwayat' }));
    await waitFor(async () => expect(await db.konten.count()).toBe(4));
    expect((await db.konten.where('jenis').equals('wa').first())?.isi).toBe('Teks baru');
  });
});

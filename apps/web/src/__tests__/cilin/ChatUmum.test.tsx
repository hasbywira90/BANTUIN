import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatUmum } from '../../components/cilin/ChatUmum.js';
import { db } from '../../db/db.js';
import { fetchTiruan, kosongkanDb, renderDiRute } from '../bantu.js';

beforeEach(kosongkanDb);
afterEach(() => vi.unstubAllGlobals());

describe('Chat umum Cilin', () => {
  it('niat dari AI hanya menjadi tombol navigasi', async () => {
    const { f, panggilan } = fetchTiruan({
      balasan: 'Boleh, Kak. Yuk bikin konten di Ramein.',
      niat: 'buat_konten',
      ekspresi: 'senang',
    });
    vi.stubGlobal('fetch', f);
    renderDiRute(<ChatUmum />);
    await userEvent.type(screen.getByLabelText('Tulis pesan untuk Cilin'), 'bantu bikin caption');
    await userEvent.click(screen.getByRole('button', { name: 'Kirim' }));

    const aksi = await screen.findByRole('link', { name: 'Bikin konten' });
    expect(aksi).toHaveAttribute('href', '/app/ramein');
    expect(panggilan[0]?.body).toMatchObject({
      modul: 'umum',
      pesan: [{ peran: 'pengguna', isi: 'bantu bikin caption' }],
    });
    await waitFor(async () => expect(await db.chat.where('modul').equals('umum').count()).toBe(2));
  });

  it('niat umum: tanpa tombol aksi', async () => {
    const { f } = fetchTiruan({ balasan: 'Halo juga, Kak!', niat: 'umum', ekspresi: 'senang' });
    vi.stubGlobal('fetch', f);
    renderDiRute(<ChatUmum />);
    await userEvent.type(screen.getByLabelText('Tulis pesan untuk Cilin'), 'halo');
    await userEvent.click(screen.getByRole('button', { name: 'Kirim' }));
    expect(await screen.findByText('Halo juga, Kak!')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Buka|Bikin|Cek|Lihat/ })).not.toBeInTheDocument();
  });
});

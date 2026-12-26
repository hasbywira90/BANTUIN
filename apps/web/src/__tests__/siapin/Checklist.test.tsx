import { muatKb, type EntriKb } from '@bantuin/shared';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { panduanPerTujuan } from '../../components/siapin/kb.js';
import { db } from '../../db/db.js';
import { Checklist } from '../../routes/siapin/Checklist.js';
import { kosongkanDb, renderDiRute } from '../bantu.js';

/** Bawaan memakai KB asli; uji tertentu menggantinya agar tidak bergantung pada isi KB. */
vi.mock('@bantuin/shared', async (impor) => {
  const asli = await impor<typeof import('@bantuin/shared')>();
  return { ...asli, muatKb: vi.fn(asli.muatKb) };
});

beforeEach(async () => {
  vi.mocked(muatKb).mockReset();
  await kosongkanDb();
});

const terverifikasi: EntriKb = {
  id: 'nib-uji',
  tujuan: 'nib',
  judul: 'Mengurus NIB',
  ringkasan: 'Ringkasan.',
  langkah: ['Satu.'],
  dokumen: [
    { id: 'ktp', nama: 'KTP' },
    { id: 'npwp', nama: 'NPWP' },
  ],
  sumber: [{ judul: 'OSS', url: 'https://oss.go.id', diverifikasiPada: '2026-12-20' }],
};

const belumDiisi: EntriKb = { ...terverifikasi, id: 'kur-uji', tujuan: 'kur', ringkasan: '[ISI]' };

/** Draf lengkap yang tanggal verifikasinya belum diisi tim. */
const draf: EntriKb = {
  ...terverifikasi,
  id: 'nib-draf',
  sumber: [{ ...terverifikasi.sumber[0]!, diverifikasiPada: '2026-12-DD' }],
};

describe('KB Siapin di klien', () => {
  it('produksi: entri berpenanda tidak tampil, tujuan tanpa entri tidak tampil', () => {
    expect(panduanPerTujuan(false, [belumDiisi, draf])).toEqual([]);
    const p = panduanPerTujuan(false, [terverifikasi, belumDiisi]);
    expect(p.map((x) => x.tujuan)).toEqual(['nib']);
    expect(p[0]?.contoh).toBe(false);
  });

  it('pengembangan: entri contoh tampil dengan penanda contoh', () => {
    const p = panduanPerTujuan(true, [draf, belumDiisi]);
    expect(p.map((x) => x.tujuan)).toEqual(['nib', 'kur']);
    expect(p.every((x) => x.contoh)).toBe(true);
    expect(panduanPerTujuan(true).some((x) => x.tujuan === 'halal')).toBe(false);
  });
});

describe('Checklist Siapin', () => {
  it('status dokumen tersimpan dan persentase kesiapan berubah', async () => {
    vi.mocked(muatKb).mockReturnValue([draf]);
    renderDiRute(<Checklist />, '/app/siapin/nib', '/app/siapin/:tujuan');
    expect(screen.getByRole('heading', { name: 'NIB' })).toBeInTheDocument();
    expect(screen.getByText('Contoh, belum diverifikasi')).toBeInTheDocument();
    expect(screen.getByTestId('persen-kesiapan')).toHaveTextContent('Kesiapan 0%');
    const target = screen.getByRole('link', { name: /Lanjut ke/ }).getAttribute('href')!;
    expect(document.getElementById(target.slice(1))).toBeInTheDocument();

    const siap = screen.getAllByRole('button', { name: 'Siap' })[0]!;
    await userEvent.click(siap);
    await waitFor(() =>
      expect(screen.getByTestId('persen-kesiapan')).not.toHaveTextContent('Kesiapan 0%'),
    );
    expect(siap).toHaveAttribute('aria-pressed', 'true');
    for (const tombol of screen.getAllByRole('button', { name: 'Siap' }).slice(1)) {
      await userEvent.click(tombol);
    }
    expect(await screen.findByRole('link', { name: 'Buka Ringkasan Usaha' })).toHaveAttribute(
      'href',
      '/app/siapin/ringkasan',
    );
    expect(screen.getByTestId('persen-kesiapan')).toHaveTextContent('Kesiapan 100%');
    const [item] = await db.checklist.toArray();
    expect(item).toMatchObject({ tujuan: 'nib', status: 'siap' });
  });

  it('tujuan tidak dikenal menampilkan pesan, bukan halaman kosong', () => {
    renderDiRute(<Checklist />, '/app/siapin/halal', '/app/siapin/:tujuan');
    expect(screen.getByText('Panduan untuk tujuan ini belum tersedia, Kak.')).toBeInTheDocument();
  });

  it('tidak ada skor kelayakan kredit atau janji pinjaman', () => {
    renderDiRute(<Checklist />, '/app/siapin/kur', '/app/siapin/:tujuan');
    expect(document.body.textContent).not.toMatch(/skor kelayakan|pasti cair|dijamin/i);
  });
});

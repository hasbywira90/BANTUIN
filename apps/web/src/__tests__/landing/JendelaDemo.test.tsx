import { DEMO_PARSE, formatRupiah, ParseRes } from '@bantuin/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTOH_CATETIN, kabarSisa } from '../../components/landing/demo/data.js';
import JendelaDemo from '../../components/landing/demo/JendelaDemo.js';
import type { ModulId } from '../../ilustrasi/ikon-modul.js';
import { renderDiRute } from '../bantu.js';

function Dibungkus() {
  const [tab, setTab] = useState<ModulId>('catetin');
  return <JendelaDemo tab={tab} onTab={setTab} />;
}

afterEach(() => vi.unstubAllGlobals());

const teks = (el: HTMLElement) => (el.textContent ?? '').replace(/\s/g, ' ');

describe('JendelaDemo (LAN-06, ADR-015)', () => {
  it('Catetin: chip → Simpan → panel Hasil sama dengan fungsi shared, tanpa jaringan', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const user = userEvent.setup();
    renderDiRute(<Dibungkus />);

    expect(screen.getByText(/Mode demo · tanpa AI/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: DEMO_PARSE.masukan.teks }));
    const konfirmasi = await screen.findByRole(
      'region',
      { name: 'Konfirmasi catatan' },
      { timeout: 3000 },
    );
    expect(konfirmasi).toHaveFocus();
    await user.click(within(konfirmasi).getByRole('button', { name: 'Simpan 2 transaksi' }));
    expect(teks(screen.getByText(/Sisa uang hari ini/))).toContain(
      'Sisa uang hari ini Rp 70.000, Kak.',
    );

    await waitFor(() =>
      expect(teks(screen.getByTestId('demo-masuk'))).toBe(
        formatRupiah(100_000).replace(/\s/g, ' '),
      ),
    );
    expect(teks(screen.getByTestId('demo-keluar'))).toBe(formatRupiah(30_000).replace(/\s/g, ' '));
    expect(teks(screen.getByTestId('demo-sisa'))).toBe(formatRupiah(70_000).replace(/\s/g, ' '));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('contoh Catetin lolos skema respons AI (zod hanya di uji, tidak dikirim ke landing)', () => {
    for (const c of CONTOH_CATETIN) expect(ParseRes.safeParse(c.hasil).success).toBe(true);
  });

  it('kabar sisa uang jujur saat minus dan diam saat hari ini belum ada catatan', () => {
    expect(kabarSisa(-50_000).replace(/\s/g, ' ')).toBe('Hari ini masih minus Rp 50.000, Kak.');
    expect(kabarSisa(0)).toBe('');
  });

  it('catatan kemarin memindahkan panel Hasil ke hari kemarin, tidak berhenti di Rp 0', async () => {
    const user = userEvent.setup();
    renderDiRute(<Dibungkus />);
    expect(screen.getByText(/^Hari ini · /)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'kemarin laku 12 brownies @35rb' }));
    await user.click(
      await screen.findByRole('button', { name: 'Simpan 1 transaksi' }, { timeout: 3000 }),
    );
    expect(teks(screen.getByText(/Sisa uang kemarin/))).toContain(
      'Sisa uang kemarin Rp 420.000, Kak.',
    );
    expect(screen.getByText(/^Kemarin · /)).toBeInTheDocument();
    expect(screen.getByTestId('demo-sisa').dataset.nilai).toBe('420000');
  });

  it('Batal tidak mengubah angka', async () => {
    const user = userEvent.setup();
    renderDiRute(<Dibungkus />);
    await user.click(screen.getByRole('button', { name: 'beli tepung 50rb' }));
    const konfirmasi = await screen.findByRole(
      'region',
      { name: 'Konfirmasi catatan' },
      { timeout: 3000 },
    );
    await user.click(within(konfirmasi).getByRole('button', { name: 'Batal' }));
    expect(screen.queryByRole('region', { name: 'Konfirmasi catatan' })).not.toBeInTheDocument();
    expect(screen.getByTestId('demo-keluar').dataset.nilai).toBe('0');
  });

  it('tab dapat dipakai dengan keyboard dan Cekin memakai mesin aturan asli', async () => {
    const user = userEvent.setup();
    renderDiRute(<Dibungkus />);
    const tabCatetin = screen.getByRole('tab', { name: /Catetin/ });
    tabCatetin.focus();
    await user.keyboard('{ArrowRight}');
    const tabCekin = screen.getByRole('tab', { name: /Cekin/ });
    expect(tabCekin).toHaveAttribute('aria-selected', 'true');
    expect(tabCekin).toHaveFocus();

    const panel = screen.getByRole('tabpanel', { name: /Cekin/ });
    await user.click(await within(panel).findByRole('button', { name: 'Langsung saja' }));
    await user.click(within(panel).getByRole('button', { name: 'Tidak mencatat' }));
    await user.click(within(panel).getByRole('button', { name: 'Belum tahu caranya' }));
    const daftar = await within(panel).findByRole('list', { name: 'Kondisi usaha per area' });
    expect(within(daftar).getAllByRole('listitem')).toHaveLength(4);
    expect(within(daftar).getByText('Pemasaran').closest('li')).toHaveTextContent('Prioritas');
  });

  it('Siapin: persentase kesiapan dari persenKesiapan dan dokumen berlabel contoh', async () => {
    const user = userEvent.setup();
    renderDiRute(<Dibungkus />);
    await user.click(screen.getByRole('tab', { name: /Siapin/ }));
    const panel = screen.getByRole('tabpanel', { name: /Siapin/ });
    await user.click(await within(panel).findByRole('button', { name: 'NIB' }));
    await user.click(within(panel).getByRole('checkbox', { name: 'Dokumen contoh 1' }));
    await user.click(within(panel).getByRole('checkbox', { name: 'Dokumen contoh 2' }));
    // Pindah tab lalu kembali: isian tetap ada.
    await user.click(screen.getByRole('tab', { name: /Catetin/ }));
    await user.click(screen.getByRole('tab', { name: /Siapin/ }));
    expect(within(panel).getByTestId('demo-persen')).toHaveTextContent('40%');
    expect(within(panel).getByText(/Syarat bisa berubah/)).toBeInTheDocument();
    expect(within(panel).getByText(/bukan persyaratan resmi/)).toBeInTheDocument();
  });

  it('Ramein menampilkan 3 caption dari fixture dengan penanda AI', async () => {
    const user = userEvent.setup();
    renderDiRute(<Dibungkus />);
    await user.click(screen.getByRole('tab', { name: /Ramein/ }));
    const panel = screen.getByRole('tabpanel', { name: /Ramein/ });
    await user.click(await within(panel).findByRole('button', { name: 'Keripik singkong' }));
    expect(within(panel).getAllByRole('button', { name: 'Salin' })).toHaveLength(3);
    expect(within(panel).getByText(/Dibuat dengan bantuan AI/)).toBeInTheDocument();
  });
});

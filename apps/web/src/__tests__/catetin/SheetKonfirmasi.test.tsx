import { DEMO_PARSE } from '@bantuin/shared';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SheetKonfirmasi } from '../../components/catetin/SheetKonfirmasi.js';
import { drafDariTerurai, type DrafTransaksi } from '../../components/catetin/draf.js';

const drafContoh = () => DEMO_PARSE.respons.transaksi.map(drafDariTerurai);

function tampil(draf: DrafTransaksi[] = drafContoh()) {
  const onSimpan = vi.fn();
  const onBatal = vi.fn();
  render(<SheetKonfirmasi buka drafAwal={draf} onSimpan={onSimpan} onBatal={onBatal} />);
  return { onSimpan, onBatal };
}

describe('SheetKonfirmasi', () => {
  it('menampilkan baris dengan total dari fungsi shared dan ringkasan', () => {
    tampil();
    expect(
      screen.getByRole('dialog', { name: 'Aku catat begini, benar Kak?' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Rp 100.000').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rp 30.000').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Simpan 2 transaksi' })).toBeEnabled();
    expect(screen.getByText(/Dibuat dengan bantuan AI/)).toBeInTheDocument();
  });

  it('tidak menyimpan apa pun sebelum Simpan ditekan', async () => {
    const { onSimpan, onBatal } = tampil();
    await userEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onBatal).toHaveBeenCalled();
    expect(onSimpan).not.toHaveBeenCalled();
  });

  it('hapus baris lalu simpan hanya baris tersisa', async () => {
    const { onSimpan } = tampil();
    await userEvent.click(screen.getByRole('button', { name: 'Hapus gula' }));
    await userEvent.click(screen.getByRole('button', { name: 'Simpan 1 transaksi' }));
    expect(onSimpan).toHaveBeenCalledTimes(1);
    const disimpan = onSimpan.mock.calls[0]![0] as DrafTransaksi[];
    expect(disimpan.map((d) => d.item)).toEqual(['es teh']);
  });

  it('edit harga mengubah total dan ikut tersimpan', async () => {
    const { onSimpan } = tampil();
    await userEvent.click(screen.getByRole('button', { name: 'Edit es teh' }));
    const harga = screen.getByLabelText('Harga satuan');
    await userEvent.clear(harga);
    await userEvent.type(harga, '6000');
    await userEvent.click(screen.getByRole('button', { name: 'Selesai edit' }));
    expect(screen.getAllByText('Rp 120.000').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: 'Simpan 2 transaksi' }));
    const disimpan = onSimpan.mock.calls[0]![0] as DrafTransaksi[];
    expect(disimpan[0]).toMatchObject({ item: 'es teh', hargaSatuan: 6_000 });
  });

  it('baris ragu berlabel "Cek dulu ya" dan Simpan nonaktif sampai lengkap', async () => {
    const [esTeh] = DEMO_PARSE.respons.transaksi;
    const ragu = drafDariTerurai({
      ...esTeh!,
      hargaSatuanTeks: null,
      totalTeks: null,
      yakin: false,
    });
    tampil([ragu]);
    expect(screen.getByText('Cek dulu ya')).toBeInTheDocument();
    const simpan = screen.getByRole('button', { name: 'Simpan 1 transaksi' });
    expect(simpan).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Edit es teh' }));
    await userEvent.type(screen.getByLabelText('Total'), '90000');
    await userEvent.click(screen.getByRole('button', { name: 'Selesai edit' }));
    expect(screen.queryByText('Cek dulu ya')).not.toBeInTheDocument();
    expect(simpan).toBeEnabled();
  });

  it('tanda uang pribadi per baris', async () => {
    const { onSimpan } = tampil();
    const dialog = screen.getByRole('dialog');
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Uang pribadi (gula)' }));
    await userEvent.click(screen.getByRole('button', { name: 'Simpan 2 transaksi' }));
    const disimpan = onSimpan.mock.calls[0]![0] as DrafTransaksi[];
    expect(disimpan.find((d) => d.item === 'gula')?.pribadi).toBe(true);
  });

  it('Esc (cancel) menutup sheet lewat onBatal', () => {
    const { onBatal } = tampil();
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onBatal).toHaveBeenCalled();
  });
});

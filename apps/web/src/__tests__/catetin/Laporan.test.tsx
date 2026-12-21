import { formatRupiah, susunLaporan, type Transaksi } from '@bantuin/shared';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IsiLaporan } from '../../routes/catetin/Laporan.js';
import { PenyediaToast } from '../../components/umum/Toast.js';

const t = (sebagian: Partial<Transaksi>): Transaksi => ({
  id: crypto.randomUUID(),
  tanggal: '2026-12-21',
  tipe: 'masuk',
  item: 'es teh',
  jumlah: 1,
  hargaSatuan: null,
  total: 0,
  kategori: 'penjualan',
  pribadi: false,
  sumber: 'manual',
  dibuatPada: '2026-12-21T10:00:00.000+07:00',
  ...sebagian,
});

const transaksi = [
  t({ tipe: 'masuk', total: 1_250_000, tanggal: '2026-12-21' }),
  t({ tipe: 'keluar', item: 'Tepung', total: 400_000, kategori: 'bahan', tanggal: '2026-12-22' }),
  t({ tipe: 'keluar', item: 'telur', total: 250_000, kategori: 'bahan', tanggal: '2026-12-24' }),
  t({ tipe: 'keluar', item: 'tepung ', total: 100_000, kategori: 'bahan', tanggal: '2026-12-26' }),
  t({ tipe: 'keluar', item: 'makan siang', total: 50_000, pribadi: true, tanggal: '2026-12-27' }),
  t({ tipe: 'masuk', total: 999_000, tanggal: '2026-12-20' }), // minggu lalu
];

describe('Laporan', () => {
  it('angka di layar sama dengan susunLaporan (pribadi tidak dihitung)', () => {
    const laporan = susunLaporan(transaksi, 'mingguan', '2026-12-27');
    render(
      <PenyediaToast>
        <IsiLaporan laporan={laporan} />
      </PenyediaToast>,
    );
    expect(screen.getByTestId('untung-bersih').textContent).toContain(
      formatRupiah(laporan.labaBersih),
    );
    expect(screen.getByTestId('total-masuk').textContent).toContain(
      formatRupiah(laporan.pemasukan),
    );
    expect(screen.getByTestId('total-keluar').textContent).toContain(
      formatRupiah(laporan.pengeluaran),
    );
    expect(laporan.labaBersih).toBe(500_000);
    expect(screen.getByText('Uang pribadi tidak dihitung.')).toBeInTheDocument();

    const terbesar = screen.getByRole('heading', { name: 'Pengeluaran terbesar' }).parentElement!;
    const baris = within(terbesar)
      .getAllByRole('listitem')
      .map((li) => li.textContent);
    expect(baris[0]).toContain('tepung');
    expect(baris[0]).toContain(formatRupiah(500_000));
  });

  it('grafik punya tabel alternatif dengan satu baris per hari', () => {
    const laporan = susunLaporan(transaksi, 'mingguan', '2026-12-27');
    render(
      <PenyediaToast>
        <IsiLaporan laporan={laporan} />
      </PenyediaToast>,
    );
    expect(screen.getByRole('img', { name: /Grafik batang/ })).toBeInTheDocument();
    const tabel = screen.getByRole('table', { hidden: true });
    expect(within(tabel).getAllByRole('row', { hidden: true })).toHaveLength(1 + 7);
  });

  it('rugi ditampilkan sebagai Rugi bersih', () => {
    const laporan = susunLaporan(
      [t({ tipe: 'keluar', item: 'gula', total: 30_000, kategori: 'bahan' })],
      'harian',
      '2026-12-21',
    );
    render(
      <PenyediaToast>
        <IsiLaporan laporan={laporan} />
      </PenyediaToast>,
    );
    expect(screen.getByText('Rugi bersih')).toBeInTheDocument();
    expect(screen.getByTestId('untung-bersih').textContent).toContain(formatRupiah(30_000));
  });
});

import {
  formatRupiah,
  perkiraanUntung,
  rekapPenjualan,
  susunLaporan,
  type Laporan,
  type Transaksi,
} from '@bantuin/shared';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IsiLaporan } from '../../routes/catetin/Laporan.js';
import { renderDiRute } from '../bantu.js';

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

function tampilkan(laporan: Laporan, daftar = transaksi, hpp = new Map<string, number>()) {
  const untung = perkiraanUntung(rekapPenjualan(daftar, laporan, hpp));
  renderDiRute(<IsiLaporan laporan={laporan} untung={untung} />);
}

describe('Laporan', () => {
  it('angka di layar sama dengan susunLaporan (pribadi tidak dihitung)', () => {
    const laporan = susunLaporan(transaksi, 'mingguan', '2026-12-27');
    tampilkan(laporan);
    expect(screen.getByTestId('sisa-uang').textContent).toContain(formatRupiah(laporan.selisihKas));
    expect(screen.getByTestId('total-masuk').textContent).toContain(
      formatRupiah(laporan.pemasukan),
    );
    expect(screen.getByTestId('total-keluar').textContent).toContain(
      formatRupiah(laporan.pengeluaran),
    );
    expect(laporan.selisihKas).toBe(500_000);
    expect(screen.getByText(/Uang pribadi tidak dihitung\./)).toBeInTheDocument();

    const terbesar = screen.getByRole('heading', { name: 'Pengeluaran terbesar' }).parentElement!;
    const baris = within(terbesar)
      .getAllByRole('listitem')
      .map((li) => li.textContent);
    expect(baris[0]).toContain('tepung');
    expect(baris[0]).toContain(formatRupiah(500_000));
  });

  it('grafik punya tabel alternatif dengan satu baris per hari', () => {
    const laporan = susunLaporan(transaksi, 'mingguan', '2026-12-27');
    tampilkan(laporan);
    expect(screen.getByRole('img', { name: /Grafik batang/ })).toBeInTheDocument();
    const tabel = screen.getByRole('table', { hidden: true });
    expect(within(tabel).getAllByRole('row', { hidden: true })).toHaveLength(1 + 7);
  });

  it('belanja stok tidak disebut rugi: kas minus, untung tetap dari HPP', () => {
    const daftar = [
      t({ item: 'es teh', jumlah: 20, total: 100_000 }),
      t({ tipe: 'keluar', item: 'gula 10 kg', total: 160_000, kategori: 'bahan' }),
    ];
    const laporan = susunLaporan(daftar, 'harian', '2026-12-21');
    tampilkan(laporan, daftar, new Map([['es teh', 2_000]]));
    expect(screen.getByText('Lebih banyak keluar')).toBeInTheDocument();
    expect(screen.getByTestId('sisa-uang').textContent).toContain(formatRupiah(60_000));
    expect(screen.getByText('Perkiraan untung jualan')).toBeInTheDocument();
    expect(screen.getByTestId('perkiraan-untung').textContent).toBe(formatRupiah(60_000));
    expect(screen.queryByText(/[Rr]ugi/)).not.toBeInTheDocument();
  });

  it('tanpa HPP untung tidak ditebak, ada ajakan menghitung modal', () => {
    tampilkan(susunLaporan(transaksi, 'mingguan', '2026-12-27'));
    expect(screen.getByTestId('perkiraan-untung')).toHaveTextContent('Belum ketahuan');
    expect(screen.getByRole('link', { name: 'Hitung modal es teh' })).toHaveAttribute(
      'href',
      '/app/catetin/hpp?produk=es+teh',
    );
  });

  it('harga di bawah modal ditampilkan sebagai perkiraan rugi', () => {
    const daftar = [t({ item: 'es teh', jumlah: 10, total: 20_000 })];
    tampilkan(susunLaporan(daftar, 'harian', '2026-12-21'), daftar, new Map([['es teh', 2_500]]));
    expect(screen.getByText('Perkiraan rugi jualan')).toBeInTheDocument();
    expect(screen.getByTestId('perkiraan-untung').textContent).toBe(formatRupiah(5_000));
  });
});

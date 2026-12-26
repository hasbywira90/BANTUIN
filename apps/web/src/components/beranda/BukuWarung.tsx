import { ArrowDownLeftIcon as ArrowDownLeft } from '@phosphor-icons/react/dist/csr/ArrowDownLeft';
import { ArrowUpRightIcon as ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight';
import { CaretRightIcon as CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { NotePencilIcon as NotePencil } from '@phosphor-icons/react/dist/csr/NotePencil';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import type { Laporan } from '@bantuin/shared';
import { Link } from 'react-router';
import { rupiah } from '../../lib/format.js';

export function BukuWarung({ laporan }: { laporan: Laporan | undefined }) {
  const terisi = laporan && laporan.jumlahTransaksi > 0;
  const rugi = laporan && laporan.labaBersih < 0;
  return (
    <section className="sampul-buku statistik-minggu" aria-labelledby="judul-buku">
      <div className="baris-buku">
        <h2 id="judul-buku">
          {terisi ? (rugi ? 'Rugi bersih' : 'Untung bersih') : 'Catatan'} minggu ini
        </h2>
        <Link to="/app/catetin/laporan" aria-label="Lihat laporan">
          Laporan <CaretRight size={16} weight="bold" aria-hidden />
        </Link>
      </div>
      {!laporan ? (
        <div className="buku-memuat" role="status">
          <span className="sr-only">Memuat catatan minggu ini…</span>
        </div>
      ) : terisi ? (
        <>
          <p className="nominal-buku" data-testid="untung-minggu">
            {rupiah(Math.abs(laporan.labaBersih))}
            {!rugi && laporan.labaBersih > 0 && <span aria-hidden />}
          </p>
          <dl>
            <div>
              <dt>
                <ArrowDownLeft size={16} weight="bold" aria-hidden /> Masuk
              </dt>
              <dd>{rupiah(laporan.pemasukan)}</dd>
            </div>
            <div>
              <dt>
                <ArrowUpRight size={16} weight="bold" aria-hidden /> Keluar
              </dt>
              <dd>{rupiah(laporan.pengeluaran)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="buku-kosong">
          <p>Belum ada catatan usaha.</p>
          <p>Ceritakan satu penjualan ke Cilin.</p>
        </div>
      )}
    </section>
  );
}

export function Pintasan({ sudah }: { sudah: boolean }) {
  return (
    <div className="pintasan-buku" data-testid="kartu-tutup-toko">
      <Link className="tombol tombol-utama" to="/app/catetin">
        <NotePencil size={20} aria-hidden /> Catat transaksi
      </Link>
      <Link
        className="tombol tombol-garis"
        to="/app/catetin/tutup"
        aria-label={sudah ? undefined : 'Mulai tutup toko'}
      >
        <Storefront size={20} aria-hidden /> {sudah ? 'Lihat rekap' : 'Tutup toko'}
      </Link>
      {sudah && (
        <p>
          <CheckCircle size={20} weight="fill" aria-hidden /> Toko sudah ditutup hari ini
        </p>
      )}
    </div>
  );
}

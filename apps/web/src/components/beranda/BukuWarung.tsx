import { ArrowDownLeftIcon as ArrowDownLeft } from '@phosphor-icons/react/dist/csr/ArrowDownLeft';
import { ArrowUpRightIcon as ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight';
import { CaretRightIcon as CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { NotePencilIcon as NotePencil } from '@phosphor-icons/react/dist/csr/NotePencil';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import { Link } from 'react-router';
import type { Keuangan } from '../../db/keuangan.js';
import { rupiah } from '../../lib/format.js';
import { labelSelisih } from '../catetin/RingkasUang.js';

/** Untung hanya ditulis bila modalnya diketahui; selain itu sisa uang, dengan label jujur. */
function angkaMinggu({ laporan, untung }: Keuangan) {
  if (untung.untung === null)
    return { label: labelSelisih(laporan.selisihKas), nilai: laporan.selisihKas, tanpaHpp: 0 };
  const nilai = Math.round(untung.untung);
  // Lebih pendek dari label di laporan supaya sebaris dengan tautannya di HP.
  const label = nilai < 0 ? 'Perkiraan rugi' : 'Perkiraan untung';
  return { label, nilai, tanpaHpp: untung.tanpaHpp.length };
}

export function BukuWarung({ keuangan }: { keuangan: Keuangan | undefined }) {
  const laporan = keuangan?.laporan;
  const angka = keuangan && laporan!.jumlahTransaksi > 0 ? angkaMinggu(keuangan) : null;
  return (
    <section className="sampul-buku statistik-minggu" aria-labelledby="judul-buku">
      <div className="baris-buku">
        <h2 id="judul-buku">{angka?.label ?? 'Catatan'} minggu ini</h2>
        <Link to="/app/catetin/laporan" aria-label="Lihat laporan">
          Laporan <CaretRight size={16} weight="bold" aria-hidden />
        </Link>
      </div>
      {!laporan ? (
        <div className="buku-memuat" role="status">
          <span className="sr-only">Memuat catatan minggu ini…</span>
        </div>
      ) : angka ? (
        <>
          <p className="nominal-buku" data-testid="untung-minggu">
            {rupiah(Math.abs(angka.nilai))}
            {angka.nilai > 0 && <span aria-hidden />}
          </p>
          {angka.tanpaHpp > 0 && (
            <p className="teks-kecil">Belum termasuk {angka.tanpaHpp} produk tanpa HPP</p>
          )}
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

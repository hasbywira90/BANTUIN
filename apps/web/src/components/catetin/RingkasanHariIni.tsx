import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { susunLaporan } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { db } from '../../db/db.js';
import { rupiah } from '../../lib/format.js';
import { hariIni } from '../../lib/waktu.js';
import { Kartu } from '../umum/Kartu.js';

/**
 * Kolom samping halaman Catat di layar lebar: angka hari ini dari `susunLaporan` (bukan AI),
 * diperbarui langsung setiap transaksi tersimpan.
 */
export function RingkasanHariIni() {
  const laporan = useLiveQuery(async () => {
    const hari = hariIni();
    return susunLaporan(await db.transaksi.where('tanggal').equals(hari).toArray(), 'harian', hari);
  }, []);
  if (!laporan) return null;
  const rugi = laporan.labaBersih < 0;
  return (
    <Kartu className="tumpuk ringkasan-hari-ini">
      <p className="label-mono">HARI INI</p>
      <div className="tumpuk-rapat">
        <span className="teks-kecil teks-muted">{rugi ? 'Rugi bersih' : 'Untung bersih'}</span>
        <strong className={rugi ? 'angka-besar angka-rugi' : 'angka-besar'}>
          {rupiah(Math.abs(laporan.labaBersih))}
        </strong>
      </div>
      <dl className="ringkasan-hari-baris">
        <div>
          <dt>Masuk</dt>
          <dd className="uang">{rupiah(laporan.pemasukan)}</dd>
        </div>
        <div>
          <dt>Keluar</dt>
          <dd className="uang">{rupiah(laporan.pengeluaran)}</dd>
        </div>
        <div>
          <dt>Transaksi</dt>
          <dd>{laporan.jumlahTransaksi}</dd>
        </div>
      </dl>
      <div className="tumpuk-rapat">
        <Link className="tautan-panah" to="/app/catetin/laporan">
          Lihat laporan
          <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </Link>
        <Link className="tautan-panah" to="/app/catetin/tutup">
          Tutup toko hari ini
          <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </Link>
      </div>
    </Kartu>
  );
}

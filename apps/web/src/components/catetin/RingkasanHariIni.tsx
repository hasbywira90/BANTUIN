import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { muatKeuangan } from '../../db/keuangan.js';
import { hariIni } from '../../lib/waktu.js';
import { Kartu } from '../umum/Kartu.js';
import { RingkasKas, RingkasUntung } from './RingkasUang.js';

/**
 * Kolom samping halaman Catat di layar lebar: angka hari ini dari `muatKeuangan` (bukan AI),
 * diperbarui langsung setiap transaksi tersimpan.
 */
export function RingkasanHariIni() {
  const data = useLiveQuery(() => muatKeuangan('harian', hariIni()), []);
  if (!data) return null;
  return (
    <Kartu className="tumpuk ringkasan-hari-ini">
      <p className="label-mono">HARI INI</p>
      <RingkasUntung untung={data.untung} />
      <RingkasKas laporan={data.laporan} />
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

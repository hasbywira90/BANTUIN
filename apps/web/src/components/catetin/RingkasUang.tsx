/** Dua angka yang sengaja dipisah: perkiraan untung (dari HPP) dan uang masuk-keluar (kas). */
import type { Laporan, PerkiraanUntung } from '@bantuin/shared';
import { Link } from 'react-router';
import { rupiah } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';

export const labelSelisih = (selisihKas: number) =>
  selisihKas < 0 ? 'Lebih banyak keluar' : 'Sisa uang';

export const labelUntung = (untung: number) =>
  untung < 0 ? 'Perkiraan rugi jualan' : 'Perkiraan untung jualan';

/** "keripik", "keripik dan es teh", "keripik, es teh, dan 3 lainnya". */
export function daftarItem(item: readonly string[]): string {
  if (item.length <= 2) return item.join(' dan ');
  return `${item[0]}, ${item[1]}, dan ${item.length - 2} lainnya`;
}

export const tautanHpp = (item: string) =>
  `/app/catetin/hpp?${new URLSearchParams({ produk: item })}`;

export function RingkasUntung({ untung: u }: { untung: PerkiraanUntung }) {
  const rugi = u.untung !== null && u.untung < 0;
  return (
    <div className="tumpuk-rapat" data-testid="ringkas-untung">
      <p className="label">{labelUntung(u.untung ?? 0)}</p>
      <p
        className={['angka-besar', rugi && 'angka-rugi'].filter(Boolean).join(' ')}
        data-testid="perkiraan-untung"
      >
        {u.untung === null ? 'Belum ketahuan' : rupiah(Math.round(Math.abs(u.untung)))}
      </p>
      {u.untung !== null && (
        <p className="teks-kecil teks-muted">
          Hasil jual dikurangi modal (HPP) {daftarItem(u.dihitung)}.
        </p>
      )}
      {u.tanpaHpp.length > 0 ? (
        <p className="teks-kecil teks-muted">
          Belum termasuk {daftarItem(u.tanpaHpp)} karena modalnya belum dihitung.{' '}
          <Link to={tautanHpp(u.tanpaHpp[0]!)}>Hitung modal {u.tanpaHpp[0]}</Link>
        </p>
      ) : (
        u.untung === null && (
          <p className="teks-kecil teks-muted">Belum ada penjualan di periode ini.</p>
        )
      )}
    </div>
  );
}

export function RingkasKas({ laporan }: { laporan: Laporan }) {
  return (
    <div className="tumpuk-rapat">
      <dl className="ringkas-hari">
        <div>
          <dt>Masuk</dt>
          <dd className="uang" data-testid="total-masuk">
            {rupiah(laporan.pemasukan)}
          </dd>
        </div>
        <div>
          <dt>Keluar</dt>
          <dd className="uang" data-testid="total-keluar">
            {rupiah(laporan.pengeluaran)}
          </dd>
        </div>
        <div>
          <dt>{labelSelisih(laporan.selisihKas)}</dt>
          <dd className="uang" data-testid="sisa-uang">
            {rupiah(Math.abs(laporan.selisihKas))}
          </dd>
        </div>
      </dl>
      <p className="teks-kecil teks-muted">
        {TEKS.kasBukanUntung} {TEKS.pribadiTidakDihitung}
      </p>
    </div>
  );
}

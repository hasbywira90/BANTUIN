import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { Link } from 'react-router';
import { IkonModul } from '../../ilustrasi/ikon-modul.js';
import type { InfoModul } from './data.js';

/** Ubin modul bernomor: satu tautan ke modul di aplikasi, garis atas 3 px warna modul. */
export function UbinModul({ modul }: { modul: InfoModul }) {
  return (
    <Link
      to={`/app/${modul.id}`}
      className="ubin-modul"
      style={{ '--warna-modul': `var(--m-${modul.id})` } as React.CSSProperties}
    >
      <IkonModul modul={modul.id} />
      <span className="ubin-nomor">{modul.nomor} / 04</span>
      <span className="ubin-nama">{modul.nama}</span>
      <span className="ubin-isi">{modul.manfaat}</span>
      <span className="ubin-panah" aria-hidden="true">
        <ArrowRight size={18} weight="bold" />
      </span>
    </Link>
  );
}

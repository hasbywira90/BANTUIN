import { ArrowUpRightIcon as ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { IkonModul } from '../../ilustrasi/ikon-modul.js';
import { MODUL } from './data.js';

/** Empat modul sebagai daftar baris lebar: ikon, nama, manfaat, dan panah. Satu tautan per modul. */
export function PanelModul() {
  return (
    <ul className="panel-modul" data-muncul-daftar>
      {MODUL.map((m) => (
        <li key={m.id} style={{ '--warna-modul': `var(--m-${m.id})` } as CSSProperties}>
          <Link to={`/app/${m.id}`} className="pm-baris">
            <span className="pm-ikon">
              <IkonModul modul={m.id} ukuran={40} />
            </span>
            <span className="pm-judul">
              <span className="pm-nomor">{m.nomor} / 04</span>
              <span className="pm-nama">{m.nama}</span>
            </span>
            <span className="pm-isi">{m.manfaat}</span>
            <span className="pm-panah" aria-hidden="true">
              <ArrowUpRight size={20} weight="bold" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

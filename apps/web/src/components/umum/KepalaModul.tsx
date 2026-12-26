import type { ReactNode } from 'react';
import { IkonModul, type ModulId } from '../../ilustrasi/ikon-modul.js';
import { Eyebrow } from './Eyebrow.js';

/**
 * Kepala halaman aplikasi bergaya landing (design-brief 7.1): eyebrow mono, judul dua warna,
 * kalimat pengantar, dan ikon modul line-art. Warna modul mengalir lewat kelas `warna-<modul>`.
 * `tekan` dirender sebagai `<em>` hijau; nama aksesibel judul tetap kalimat utuh.
 */
export function KepalaModul({
  modul,
  ikon,
  eyebrow,
  judul,
  tekan,
  lede,
  aksi,
  ringkas = false,
}: {
  modul?: ModulId;
  /** Ikon pengganti bila halaman bukan modul (mis. Pengaturan). */
  ikon?: ReactNode;
  eyebrow?: ReactNode;
  judul: ReactNode;
  tekan?: ReactNode;
  lede?: ReactNode;
  aksi?: ReactNode;
  /** Versi pendek untuk halaman yang ruang vertikalnya berharga (chat Catetin). */
  ringkas?: boolean;
}) {
  const kelas = ['kepala-modul', modul && `warna-${modul}`, ringkas && 'kepala-modul-ringkas']
    .filter(Boolean)
    .join(' ');
  return (
    <header className={kelas}>
      <div className="kepala-modul-teks">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="kepala-modul-judul">
          {judul}
          {tekan && (
            <>
              {' '}
              <em>{tekan}</em>
            </>
          )}
        </h1>
        {lede && <p className="kepala-modul-lede">{lede}</p>}
        {aksi && <div className="kepala-modul-aksi">{aksi}</div>}
      </div>
      {(modul || ikon) && (
        <span className="kepala-modul-ikon" aria-hidden="true">
          {modul ? <IkonModul modul={modul} ukuran={40} /> : ikon}
        </span>
      )}
    </header>
  );
}

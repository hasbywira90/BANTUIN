import type { ReactNode } from 'react';
import { Cilin } from '../cilin/Cilin.js';

/** Keadaan kosong yang tersusun: Cilin, judul, satu kalimat, dan langkah berikutnya. */
export function KeadaanKosong({
  judul,
  teks,
  aksi,
}: {
  judul?: string;
  teks: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="kosong">
      <Cilin ekspresi="senang" ukuran="kosong" />
      {judul && <h3 className="kosong-judul">{judul}</h3>}
      <p className="kosong-teks">{teks}</p>
      {aksi && <div className="kosong-aksi">{aksi}</div>}
    </div>
  );
}

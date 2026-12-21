import { Link } from 'react-router';
import { KeadaanKosong } from '../../components/umum/KeadaanKosong.js';

/** Penanda modul yang dibangun di PR berikutnya. */
export function Segera({ judul }: { judul: string }) {
  return (
    <>
      <h1>{judul}</h1>
      <KeadaanKosong
        teks={`${judul} lagi kusiapkan, Kak. Sementara itu, coba catat jualan di Catetin dulu ya.`}
        aksi={
          <Link className="tombol tombol-utama" to="/app/catetin">
            Buka Catetin
          </Link>
        }
      />
    </>
  );
}

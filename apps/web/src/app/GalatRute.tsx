import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { Cilin } from '../components/cilin/Cilin.js';
import { TEKS } from '../lib/teks.js';

/** ErrorBoundary per rute: satu galat tidak merusak seluruh aplikasi (SDD 5.4). */
export function GalatRute() {
  const galat = useRouteError();
  const tidakAda = isRouteErrorResponse(galat) && galat.status === 404;
  return (
    <div className="kosong" role="alert">
      <Cilin ekspresi="ragu" ukuran="kosong" />
      <p>{tidakAda ? 'Halaman ini tidak ada, Kak.' : TEKS.galatUmum}</p>
      <div className="baris">
        {!tidakAda && (
          <button
            type="button"
            className="tombol tombol-garis"
            onClick={() => window.location.reload()}
          >
            Muat ulang
          </button>
        )}
        <Link className="tombol tombol-utama" to="/app">
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}

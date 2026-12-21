import { Link } from 'react-router';
import { Cilin } from '../../components/cilin/Cilin.js';

/** Halaman depan sementara; landing lengkap dibangun di PR-005. */
export function Landing() {
  return (
    <main className="landing">
      <p className="logotype">BANTUIN</p>
      <Cilin ekspresi="senang" ukuran="kosong" />
      <h1>Teman cerdik untuk usaha kecilmu.</h1>
      <Link className="tombol tombol-utama" to="/app">
        Coba BANTUIN
      </Link>
    </main>
  );
}

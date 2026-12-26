import { Link } from 'react-router';
import { MegaphoneIcon } from '@phosphor-icons/react/dist/csr/Megaphone';
import { Salam, Saldo, Rencana, Pintasan, Modul } from './bagian.js';
import { Lapak } from '../umum/Lapak.js';
import { aksi } from './contoh.js';
import './b.css';

export function Beranda() {
  return (
    <div className="c1-rumah lapak">
      <Salam />
      <div className="c1-bagian">
        <section className="c1-ajakan">
          <div>
            <p className="c1-kata">Saran Cilin</p>
            <h2>Yuk, bikin promo es teh!</h2>
            <Link to={aksi.rute} className="tombol tombol-utama">
              <MegaphoneIcon size={20} aria-hidden /> Buat 3 caption
            </Link>
          </div>
          <Lapak cilin />
        </section>
        <Rencana />
      </div>
      <div className="c1-bagian">
        <Saldo />
        <Pintasan />
      </div>
      <Modul />
    </div>
  );
}

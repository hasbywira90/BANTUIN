import { Link } from 'react-router';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import senang from '../../../apps/web/src/aset/cilin/cilin-senang.svg';
import { Salam, Saldo, Rencana, Pintasan, Modul } from './bagian.js';
import { aksi } from './contoh.js';
import './a.css';

export function Beranda() {
  return (
    <div className="c1-rumah buku">
      <Salam />
      <div className="c1-bagian">
        <Saldo />
        <Pintasan />
      </div>
      <div className="c1-bagian">
        <Rencana />
        <aside className="c1-saran">
          <img src={senang} alt="Cilin" width="72" height="72" />
          <div>
            <p>Es teh sudah tercatat. Yuk, bikin promo!</p>
            <Link to={aksi.rute}>
              Buat 3 caption <ArrowRightIcon aria-hidden weight="bold" />
            </Link>
          </div>
        </aside>
      </div>
      <Modul />
    </div>
  );
}

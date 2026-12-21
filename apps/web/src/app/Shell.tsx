import { Outlet } from 'react-router';
import { BannerLuring } from '../components/umum/BannerLuring.js';
import { NavUtama } from '../components/umum/NavUtama.js';

/** Kerangka /app: banner luring, konten tengah, navigasi bawah atau rel kiri (DESIGN 11). */
export function Shell() {
  return (
    <div className="shell">
      <a className="lewati" href="#konten">
        Lewati ke konten
      </a>
      <NavUtama />
      <div className="shell-utama">
        <BannerLuring />
        <main id="konten" className="konten" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

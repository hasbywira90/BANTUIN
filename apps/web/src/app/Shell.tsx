import { lazy, Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { BannerLuring } from '../components/umum/BannerLuring.js';
import { NavUtama } from '../components/umum/NavUtama.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';

const PanelCilin = lazy(async () => ({
  default: (await import('../components/cilin/PanelCilin.js')).PanelCilin,
}));

export const KUNCI_PANEL_CIUT = 'bantuin:panelCilinCiut';

/**
 * Kerangka /app: banner luring, konten tengah, navigasi bawah atau rel kiri, dan panel chat Cilin
 * di kanan untuk layar ≥ 1024 px (DESIGN 11). Panel tidak tampil di /app/cilin.
 */
export function Shell() {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const { pathname } = useLocation();
  const [ciut, setCiut] = useState(() => localStorage.getItem(KUNCI_PANEL_CIUT) === '1');
  const tampilPanel = desktop && !pathname.startsWith('/app/cilin');
  const beranda = pathname === '/app' || pathname === '/app/';
  // Kuesioner Cekin tetap satu kolom sempit agar mudah dibaca.
  const sempit = pathname.startsWith('/app/cekin');
  // Chat Cilin memenuhi seluruh area konten (tanpa panel kanan).
  const penuh = pathname.startsWith('/app/cilin');

  const ubahCiut = (nilai: boolean) => {
    localStorage.setItem(KUNCI_PANEL_CIUT, nilai ? '1' : '0');
    setCiut(nilai);
  };

  return (
    <div className={tampilPanel && !ciut ? 'shell shell-dengan-panel' : 'shell'}>
      <a className="lewati" href="#konten">
        Lewati ke konten
      </a>
      <NavUtama />
      <div className="shell-utama">
        <BannerLuring />
        <main
          id="konten"
          className={
            beranda
              ? 'konten konten-lebar'
              : penuh
                ? 'konten konten-penuh'
                : sempit
                  ? 'konten'
                  : 'konten konten-modul'
          }
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
      {tampilPanel && (
        <Suspense fallback={null}>
          <PanelCilin ciut={ciut} onUbah={ubahCiut} />
        </Suspense>
      )}
    </div>
  );
}

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { NavigationType, Outlet, useLocation, useNavigationType } from 'react-router';
import { BannerLuring } from '../components/umum/BannerLuring.js';
import { NavUtama } from '../components/umum/NavUtama.js';
import { useFokusLayar } from '../hooks/useFokusLayar.js';
import { useJudulHalaman } from '../hooks/useJudulHalaman.js';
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
  const kerangka = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const judul = useJudulHalaman();
  useFokusLayar(pathname, useNavigationType() !== NavigationType.Pop);
  const [ciut, setCiut] = useState(() => localStorage.getItem(KUNCI_PANEL_CIUT) === '1');
  const tampilPanel = desktop && !pathname.startsWith('/app/cilin');
  const beranda = pathname === '/app' || pathname === '/app/';
  // Kuesioner Cekin tetap satu kolom sempit agar mudah dibaca.
  const sempit = pathname.startsWith('/app/cekin');
  // Chat Cilin memenuhi seluruh area konten (tanpa panel kanan).
  const penuh = pathname.startsWith('/app/cilin');

  // Sebagian browser hanya memperkecil visual viewport saat papan ketik terbuka.
  // Pakai satu inset untuk tab dan input. Abaikan pembesaran dengan dua jari.
  useEffect(() => {
    const layar = window.visualViewport;
    const el = kerangka.current;
    if (desktop || !layar || !el) return;
    const nav = el.querySelector('.nav-utama');
    let bingkai = 0;
    let terakhir = 0;
    const ukur = () => {
      const selisih = window.innerHeight - layar.height - layar.offsetTop;
      const tinggi = layar.scale === 1 ? Math.max(0, Math.round(selisih)) : 0;
      if (tinggi === terakhir) return;
      terakhir = tinggi;
      el.style.setProperty('--papan-ketik', `${tinggi}px`);
    };
    // Pada layar pendek, bilah sticky tertahan batas atas ruang chat.
    // Koreksi hanya saat ukuran berubah agar pengguna tetap bebas menggulir.
    const jagaFokus = () => {
      const input = document.activeElement?.closest('.halaman-chat .bilah-input');
      if (!input || !nav || layar.scale !== 1) return;
      const tertutup = input.getBoundingClientRect().bottom - nav.getBoundingClientRect().top;
      if (tertutup > 1) window.scrollBy(0, Math.ceil(tertutup));
    };
    const saatUkuranBerubah = () => {
      ukur();
      cancelAnimationFrame(bingkai);
      bingkai = requestAnimationFrame(jagaFokus);
    };
    // Baca ukuran awal sesudah layout pertama agar tidak memaksa reflow saat membuka /app.
    // Pengamat juga menangkap pertambahan baris label saat ukuran teks diperbesar.
    const pengamat =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(saatUkuranBerubah) : undefined;
    if (nav) pengamat?.observe(nav);
    layar.addEventListener('resize', saatUkuranBerubah);
    layar.addEventListener('scroll', ukur);
    return () => {
      cancelAnimationFrame(bingkai);
      pengamat?.disconnect();
      layar.removeEventListener('resize', saatUkuranBerubah);
      layar.removeEventListener('scroll', ukur);
      el.style.removeProperty('--papan-ketik');
    };
  }, [desktop]);

  const ubahCiut = (nilai: boolean) => {
    localStorage.setItem(KUNCI_PANEL_CIUT, nilai ? '1' : '0');
    setCiut(nilai);
  };

  return (
    <div ref={kerangka} className={tampilPanel && !ciut ? 'shell shell-dengan-panel' : 'shell'}>
      <title>{`${judul} | BANTUIN`}</title>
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

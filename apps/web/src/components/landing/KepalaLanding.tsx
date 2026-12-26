import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { ListIcon as List } from '@phosphor-icons/react/dist/csr/List';
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Link } from 'react-router';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { NAV } from './data.js';

/**
 * Kepala halaman melayang berbentuk pil: mengecil saat digulir, penanda bagian aktif meluncur
 * mengikuti gulir dan sorotan kursor, garis progres gulir di dasar, dan menu lipat di ponsel.
 * Tautan jangkar lewat Lenis.
 */
export function KepalaLanding() {
  const gulirKe = useGulirKe();
  const kepala = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [aktif, setAktif] = useState<string | null>(null);
  const [sorot, setSorot] = useState<string | null>(null);
  const [buka, setBuka] = useState(false);
  const [penanda, setPenanda] = useState<{ x: number; w: number } | null>(null);
  const tampilId = sorot ?? aktif;

  // Atribut saja (tanpa state) agar menggulir tidak merender ulang.
  useEffect(() => {
    const tandai = () => {
      if (window.scrollY > 8) kepala.current?.setAttribute('data-gulir', '');
      else kepala.current?.removeAttribute('data-gulir');
    };
    tandai();
    window.addEventListener('scroll', tandai, { passive: true });
    return () => window.removeEventListener('scroll', tandai);
  }, []);

  // Bagian yang sedang melewati tengah layar menjadi bagian aktif.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entri) => {
        for (const e of entri) {
          if (e.isIntersecting) setAktif(e.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    // Di bagian paling atas (hero, demo) tidak ada yang aktif.
    const atas = () => {
      if (window.scrollY < 200) setAktif(null);
    };
    window.addEventListener('scroll', atas, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', atas);
    };
  }, []);

  const ukur = useCallback(() => {
    const el = tampilId ? nav.current?.querySelector<HTMLElement>(`[data-id="${tampilId}"]`) : null;
    setPenanda(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  }, [tampilId]);
  useLayoutEffect(ukur, [ukur]);
  useEffect(() => {
    window.addEventListener('resize', ukur);
    return () => window.removeEventListener('resize', ukur);
  }, [ukur]);

  // Menu ponsel: Escape menutup; tetap tertutup saat layar melebar.
  useEffect(() => {
    if (!buka) return;
    const tutup = (e: KeyboardEvent) => e.key === 'Escape' && setBuka(false);
    document.addEventListener('keydown', tutup);
    return () => document.removeEventListener('keydown', tutup);
  }, [buka]);

  const ke = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setBuka(false);
    gulirKe(id);
  };

  return (
    <header className="kepala-landing" ref={kepala} data-buka={buka || undefined}>
      <div className="kepala-pil">
        <div className="kepala-isi">
          <a
            href="#utama"
            className="logotype"
            aria-label="BANTUIN, ke atas halaman"
            onClick={ke('utama')}
          >
            <span className="logotype-titik" aria-hidden="true" />
            BANTUIN
          </a>
          <nav
            aria-label="Navigasi halaman"
            className="kepala-nav"
            ref={nav}
            onMouseLeave={() => setSorot(null)}
          >
            <span
              className="kepala-penanda"
              aria-hidden="true"
              data-ada={penanda ? '' : undefined}
              style={
                penanda
                  ? ({ '--x': `${penanda.x}px`, '--w': `${penanda.w}px` } as CSSProperties)
                  : undefined
              }
            />
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                data-id={n.id}
                aria-current={aktif === n.id ? 'location' : undefined}
                onClick={ke(n.id)}
                onMouseEnter={() => setSorot(n.id)}
                onFocus={() => setSorot(n.id)}
                onBlur={() => setSorot(null)}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <Link className="tombol tombol-utama tombol-sm kepala-cta" to="/app">
            Coba BANTUIN
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="kepala-tombol-menu"
            aria-expanded={buka}
            aria-controls="menu-ponsel"
            aria-label={buka ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setBuka((b) => !b)}
          >
            {buka ? (
              <X size={22} weight="bold" aria-hidden="true" />
            ) : (
              <List size={22} weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>
        <div className="kepala-menu" id="menu-ponsel" inert={!buka}>
          <div className="kepala-menu-isi">
            {NAV.map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                style={{ '--i': i } as CSSProperties}
                onClick={ke(n.id)}
              >
                {n.label}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            ))}
            <Link
              className="tombol tombol-utama"
              style={{ '--i': NAV.length } as CSSProperties}
              to="/app"
            >
              Coba BANTUIN
            </Link>
          </div>
        </div>
        <span className="kepala-progres" aria-hidden="true" />
      </div>
    </header>
  );
}

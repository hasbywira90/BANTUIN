import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { NAV } from './data.js';

/** Kepala halaman yang menempel dan buram (design-brief 3.2). Tautan jangkar lewat Lenis. */
export function KepalaLanding() {
  const gulirKe = useGulirKe();
  const ref = useRef<HTMLElement>(null);
  // Bayangan halus muncul setelah halaman digulir; hanya atribut, tanpa state React.
  useEffect(() => {
    const tandai = () => {
      if (window.scrollY > 8) ref.current?.setAttribute('data-gulir', '');
      else ref.current?.removeAttribute('data-gulir');
    };
    tandai();
    window.addEventListener('scroll', tandai, { passive: true });
    return () => window.removeEventListener('scroll', tandai);
  }, []);
  return (
    <header className="kepala-landing" ref={ref}>
      <div className="kontainer kepala-isi">
        <Link to="/" className="logotype" aria-label="BANTUIN, ke atas halaman">
          BANTUIN
        </Link>
        <nav aria-label="Navigasi halaman" className="kepala-nav">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => {
                e.preventDefault();
                gulirKe(n.id);
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <Link className="tombol tombol-utama tombol-sm" to="/app">
          Coba BANTUIN
        </Link>
      </div>
    </header>
  );
}

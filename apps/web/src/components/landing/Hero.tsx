import { ArrowDownIcon as ArrowDown } from '@phosphor-icons/react/dist/csr/ArrowDown';
import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { LockKeyIcon as LockKey } from '@phosphor-icons/react/dist/csr/LockKey';
import { Link } from 'react-router';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { Eyebrow } from '../umum/Eyebrow.js';
import { TokoHero } from './TokoHero.js';

/** Hero (design-brief 5.1): pesan utama BANTUIN lebih dulu, warung Bu Rina di bawah atau di sampingnya. */
export function Hero() {
  const gulirKe = useGulirKe();
  return (
    <section className="hero" aria-labelledby="judul-hero">
      <div className="kontainer hero-isi">
        <div className="hero-teks">
          <Eyebrow>Untuk UMKM mikro di Indonesia</Eyebrow>
          <h1 id="judul-hero" className="judul-hero" tabIndex={-1}>
            Teman cerdik{' '}
            <span className="judul-hero-tekan">
              untuk usaha{' '}
              <em>
                kecilmu.
                <Coretan />
              </em>
            </span>
          </h1>
          <p className="hero-kalimat">
            Ceritakan usahamu ke Cilin. Cilin bantu catat <span>untung-rugi</span>, bikin konten
            promosi, dan siapkan berkas.
          </p>
          <div className="hero-aksi">
            <Link className="tombol tombol-utama" to="/app">
              Coba BANTUIN
              <ArrowRight weight="bold" aria-hidden="true" />
            </Link>
            <a
              className="tombol tombol-garis"
              href="#cara-kerja"
              onClick={(e) => {
                // Klik untuk membuka tab atau jendela baru dibiarkan ke browser.
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                gulirKe('cara-kerja');
              }}
            >
              Lihat cara kerja
              <ArrowDown weight="bold" aria-hidden="true" />
            </a>
          </div>
          <p className="hero-catatan teks-kecil">
            <LockKey weight="bold" aria-hidden="true" />
            Tanpa daftar akun. Data tersimpan di HP-mu.
          </p>
        </div>
        <TokoHero />
      </div>
    </section>
  );
}

/** Coretan spidol oranye di bawah "kecilmu.": menegaskan untuk siapa BANTUIN dibuat. */
function Coretan() {
  return (
    <svg className="coretan" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 14Q109-5 234 6Q241 10 231 11Q124 5 4 18Z" fill="var(--orange-500)" />
      <path
        d="M48 17Q127 6 208 13"
        fill="none"
        stroke="var(--orange-500)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

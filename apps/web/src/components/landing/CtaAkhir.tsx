import { YoutubeLogoIcon as YoutubeLogo } from '@phosphor-icons/react/dist/csr/YoutubeLogo';
import { Link } from 'react-router';
import { IDENTITAS, adaTautan } from './identitas.js';

/** CTA akhir (design-brief 5.9), di atas panorama. Tombol video nonaktif sampai URL diisi di identitas.ts. */
export function CtaAkhir() {
  return (
    <section className="cta-akhir" aria-labelledby="judul-cta">
      <div className="kontainer cta-isi" data-muncul-daftar>
        <h2 id="judul-cta" tabIndex={-1} className="judul-bagian judul-tengah">
          Mulai dari satu catatan. <em>Cilin bantu sisanya.</em>
        </h2>
        <p>Coba catat penjualan hari ini. Cukup satu kalimat.</p>
        <div className="hero-aksi">
          <Link className="tombol tombol-utama" to="/app">
            Coba BANTUIN
          </Link>
          {adaTautan(IDENTITAS.video) ? (
            <a
              className="tombol tombol-garis"
              href={IDENTITAS.video}
              target="_blank"
              rel="noopener noreferrer"
            >
              <YoutubeLogo size={20} weight="fill" aria-hidden="true" />
              Tonton demo
            </a>
          ) : (
            <button type="button" className="tombol tombol-garis" disabled>
              <YoutubeLogo size={20} weight="fill" aria-hidden="true" />
              Tonton demo (segera hadir)
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

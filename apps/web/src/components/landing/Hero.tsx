import { Link } from 'react-router';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { Eyebrow } from '../umum/Eyebrow.js';
import { Kata } from './Kata.js';

/** Hero (design-brief 5.1). Judul adalah elemen LCP; latar ilustrasi dimuat setelahnya di wadah bertinggi tetap. */
export function Hero({ latar }: { latar?: React.ReactNode }) {
  const gulirKe = useGulirKe();
  return (
    <section className="hero" aria-labelledby="judul-hero">
      <div className="hero-latar" aria-hidden="true">
        {latar}
      </div>
      <div className="kontainer hero-isi">
        <Eyebrow>Untuk UMKM mikro di Indonesia</Eyebrow>
        <h1 id="judul-hero" className="judul-hero" tabIndex={-1}>
          <Kata teks="Teman cerdik" />{' '}
          <span className="judul-hero-tekan">
            <Kata teks="untuk usaha kecilmu." mulai={2} />
          </span>
        </h1>
        <p className="hero-kalimat">
          Ceritakan usahamu ke Cilin. Cilin bantu catat untung-rugi, bikin konten promosi, dan
          siapkan berkas.
        </p>
        <div className="hero-aksi">
          <Link className="tombol tombol-utama" to="/app">
            Coba BANTUIN
          </Link>
          <a
            className="tombol tombol-garis"
            href="#cara-kerja"
            onClick={(e) => {
              e.preventDefault();
              gulirKe('cara-kerja');
            }}
          >
            Lihat cara kerja
          </a>
        </div>
        <p className="hero-catatan teks-kecil">Tanpa daftar akun. Data tersimpan di HP-mu.</p>
      </div>
    </section>
  );
}

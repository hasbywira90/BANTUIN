import { Link } from 'react-router';
import { useGulirKe } from '../../hooks/useGulirLanding.js';
import { MODUL, PENAFIAN, PENJELASAN_AI } from './data.js';
import { IDENTITAS, adaTautan } from './identitas.js';

/** Footer (design-brief 5.10): identitas tim, modul, tentang, karya, penjelasan AI, penafian. */
export function FooterLanding() {
  const gulirKe = useGulirKe();
  const jangkar = (id: string, label: string) => (
    <a
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault();
        gulirKe(id);
      }}
    >
      {label}
    </a>
  );
  return (
    <footer className="footer-landing">
      <div className="kontainer footer-grid">
        <div className="tumpuk-rapat footer-merek">
          <p className="logotype">BANTUIN</p>
          <p>Teman cerdik untuk usaha kecilmu.</p>
          <p className="teks-kecil">
            Tim {IDENTITAS.tim} · {IDENTITAS.sekolah}
          </p>
        </div>
        <nav aria-label="Modul">
          <h2 className="footer-judul">Modul</h2>
          <ul>
            {MODUL.map((m) => (
              <li key={m.id}>
                <Link to={`/app/${m.id}`}>{m.nama}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Tentang">
          <h2 className="footer-judul">Tentang</h2>
          <ul>
            <li>{jangkar('cara-kerja', 'Cara kerja')}</li>
            <li>{jangkar('janji', 'Janji Cilin')}</li>
            <li>{jangkar('tanya-jawab', 'Tanya jawab')}</li>
            <li>{jangkar('sumber', 'Sumber data')}</li>
          </ul>
        </nav>
        <nav aria-label="Karya">
          <h2 className="footer-judul">Karya</h2>
          <ul>
            <li>
              {adaTautan(IDENTITAS.github) ? (
                <a href={IDENTITAS.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              ) : (
                <span>GitHub {IDENTITAS.github}</span>
              )}
            </li>
            <li>
              {adaTautan(IDENTITAS.video) ? (
                <a href={IDENTITAS.video} target="_blank" rel="noopener noreferrer">
                  Video demo
                </a>
              ) : (
                <span>Video demo (segera hadir)</span>
              )}
            </li>
            <li>VibeIT 2026</li>
          </ul>
        </nav>
      </div>
      <div className="kontainer footer-bawah teks-kecil">
        <p>{PENJELASAN_AI}</p>
        <p>{PENAFIAN}</p>
        <p>© 2026 Tim BANTUIN · Informatics Expo UII 2026</p>
        <p>
          Gaya tampilan terinspirasi dari lokerin.site sebagai acuan suasana. Semua ilustrasi, ikon,
          dan teks dibuat sendiri oleh tim.
        </p>
      </div>
    </footer>
  );
}

/**
 * Bagian "Cara kerja": alur empat langkah yang tersambung garis. Garis terisi dan langkah muncul
 * berurutan saat bagian terlihat. Dengan gerak dikurangi semuanya langsung tampil.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BARIS_BUKU } from '../components/landing/data.js';
import { Eyebrow } from '../components/landing/Eyebrow.js';
import { JudulBagian } from '../components/landing/JudulBagian.js';
import { Cilin } from '../components/cilin/Cilin.js';
import { IkonModul } from './ikon-modul.js';
import { useGerakDikurangi } from '../hooks/useMediaQuery.js';

export default function AlurCara() {
  const kurangiGerak = useGerakDikurangi();
  const ref = useRef<HTMLElement>(null);
  const [terlihat, setTerlihat] = useState(typeof IntersectionObserver === 'undefined');
  const tampil = terlihat || kurangiGerak;

  useEffect(() => {
    const el = ref.current;
    if (!el || tampil) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setTerlihat(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [tampil]);

  return (
    <section
      ref={ref}
      className="alur-bagian"
      data-tampil={tampil || undefined}
      aria-labelledby="judul-alur"
    >
      <div className="kontainer tumpuk">
        <Eyebrow>Cara kerja</Eyebrow>
        <JudulBagian id="judul-alur" awal="Satu obrolan," tekan="empat urusan beres." />
        <ol className="alur-daftar">
          {BARIS_BUKU.map((b, i) => (
            <li
              key={b.nomor}
              style={{ '--i': i, '--warna-modul': `var(--m-${b.modul})` } as CSSProperties}
            >
              <span className="alur-simpul">{b.nomor}</span>
              <div className="alur-kartu">
                <span className="alur-ikon" aria-hidden="true">
                  <IkonModul modul={b.modul} ukuran={32} />
                </span>
                <p className="alur-judul">{b.judul}</p>
                <p className="alur-catatan">{b.catatan}</p>
                <p className="alur-modul">
                  <span className="alur-titik" aria-hidden="true" />
                  {b.modul[0]!.toUpperCase() + b.modul.slice(1)}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="alur-cilin" aria-hidden="true">
          <Cilin ekspresi="berhasil" ukuran="kosong" dekoratif />
        </div>
      </div>
    </section>
  );
}

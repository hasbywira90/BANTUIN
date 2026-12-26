import { StrictMode, useState, useSyncExternalStore, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Chip } from '@web/components/umum/Chip.js';
import { PilihSumber, useGerak } from '../inti/HalamanToko.js';
import { DeretObjek, Panel } from '../inti/Kendali.js';
import { Panggung, type PropsAdegan } from '../inti/Panggung.js';
import { useToko } from '../inti/useToko.js';
import { Adegan3d } from '../toko3d/Adegan3d.js';
import { Adegan25d } from '../warung25d/Adegan25d.js';
import './galeri.css';
import { HASIL } from './hasil.js';

const PROTOTIPE: { judul: string; ke: string; Adegan: ComponentType<PropsAdegan> }[] = [
  { judul: 'Warung 2.5D', ke: './warung-25d.html', Adegan: Adegan25d },
  { judul: 'Toko 3D', ke: './toko-3d.html', Adegan: Adegan3d },
];

const CUKUP_LEBAR = matchMedia('(min-width: 760px)');
const pantau = (ubah: () => void) => {
  CUKUP_LEBAR.addEventListener('change', ubah);
  return () => CUKUP_LEBAR.removeEventListener('change', ubah);
};

/** Dua prototype, satu data. Di HP tampil bergantian, jadi 3D baru diunduh saat dipilih. */
function Galeri() {
  const toko = useToko();
  const [gerak, tombolGerak] = useGerak();
  const berdampingan = useSyncExternalStore(pantau, () => CUKUP_LEBAR.matches);
  const [satu, setSatu] = useState(PROTOTIPE[0]!);
  return (
    <div className="halaman galeri">
      <header className="kepala">
        <h1>Perbandingan toko</h1>
        <PilihSumber toko={toko} />
      </header>
      <main>
        <p className="galeri-ket">
          Dua tampilan dengan data yang sama. Ketuk benda di toko mana pun
          {berdampingan ? ', keduanya ikut berubah.' : ', lalu ganti tampilannya.'}
        </p>
        {!berdampingan && (
          <div className="galeri-pilih" role="group" aria-label="Pilih prototype">
            {PROTOTIPE.map((p) => (
              <Chip key={p.judul} aktif={p === satu} onClick={() => setSatu(p)}>
                {p.judul}
              </Chip>
            ))}
          </div>
        )}
        <div className="galeri-isi">
          {(berdampingan ? PROTOTIPE : [satu]).map((p) => (
            <article key={p.judul}>
              <div className="galeri-judul">
                <h2>{p.judul}</h2>
                <a className="tombol tombol-garis tombol-sm" href={p.ke}>
                  Buka {p.judul}
                </a>
              </div>
              <Panggung toko={toko} Adegan={p.Adegan} gerak={gerak} judul={p.judul} />
            </article>
          ))}
          <div className="galeri-deret">
            <DeretObjek toko={toko} />
          </div>
          <div className="isi-samping">
            <Panel toko={toko} />
            {tombolGerak}
          </div>
        </div>
        <section className="galeri-hasil">
          <h2 id="hasil">Hasil ukur</h2>
          <p className="galeri-ket">
            Diukur di laptop yang meniru layar dan kecepatan HP, belum di HP sungguhan.
          </p>
          {/* Tabel lebar digulir di wadahnya sendiri, dan wadahnya bisa difokus keyboard. */}
          <div className="galeri-tabel" role="region" aria-labelledby="hasil" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Kriteria</th>
                  <th scope="col">Warung 2.5D</th>
                  <th scope="col">Toko 3D</th>
                </tr>
              </thead>
              <tbody>
                {HASIL.map(([kriteria, a, b]) => (
                  <tr key={kriteria}>
                    <th scope="row">{kriteria}</th>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Galeri />
  </StrictMode>,
);

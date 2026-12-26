import { ArrowLeftIcon as Kembali } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import { PauseIcon as Jeda } from '@phosphor-icons/react/dist/csr/Pause';
import { PlayIcon as Putar } from '@phosphor-icons/react/dist/csr/Play';
import { useState, type ComponentType } from 'react';
import { Chip } from '@web/components/umum/Chip.js';
import '@web/styles/base.css';
import '@web/components/umum/umum.css';
import '@web/components/cilin/cilin.css';
import { DeretObjek, Panel } from './Kendali.js';
import { Panggung, type PropsAdegan } from './Panggung.js';
import './toko.css';
import { useToko, type Toko } from './useToko.js';

const GERAK_DIKURANGI = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useGerak() {
  const [gerak, setGerak] = useState(!GERAK_DIKURANGI);
  const tombol = GERAK_DIKURANGI ? null : (
    <button type="button" className="tombol-gerak" onClick={() => setGerak(!gerak)}>
      {gerak ? <Jeda aria-hidden="true" /> : <Putar aria-hidden="true" />}
      {gerak ? 'Hentikan gerak' : 'Nyalakan gerak'}
    </button>
  );
  return [gerak, tombol] as const;
}

export function PilihSumber({ toko }: { toko: Toko }) {
  return (
    <div className="sumber" role="group" aria-label="Sumber data">
      <Chip aktif={toko.sumber === 'contoh'} onClick={() => toko.gantiSumber('contoh')}>
        Contoh
      </Chip>
      <Chip aktif={toko.sumber === 'perangkat'} onClick={() => toko.gantiSumber('perangkat')}>
        Data perangkat ini
      </Chip>
    </div>
  );
}

/** Halaman satu prototype. Kedua prototype memakai halaman ini, hanya adegannya yang beda. */
export function HalamanToko({
  judul,
  Adegan,
}: {
  judul: string;
  Adegan: ComponentType<PropsAdegan>;
}) {
  const toko = useToko();
  const [gerak, tombolGerak] = useGerak();
  return (
    <div className="halaman">
      <header className="kepala">
        <a className="tombol-ikon" href="./index.html" aria-label="Kembali ke galeri">
          <Kembali size={24} aria-hidden="true" />
        </a>
        <h1>{judul}</h1>
        <PilihSumber toko={toko} />
      </header>
      <main className="isi">
        <div className="isi-toko">
          <Panggung toko={toko} Adegan={Adegan} gerak={gerak} judul={judul} />
          <DeretObjek toko={toko} />
        </div>
        <div className="isi-samping">
          <Panel toko={toko} />
          {tombolGerak}
        </div>
      </main>
    </div>
  );
}

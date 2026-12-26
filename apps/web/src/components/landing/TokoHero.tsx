import { PauseIcon as Pause } from '@phosphor-icons/react/dist/csr/Pause';
import { PlayIcon as Play } from '@phosphor-icons/react/dist/csr/Play';
import { useEffect, useRef, useState } from 'react';
import besar from '../../aset/toko/toko-1440.webp';
import kecil from '../../aset/toko/toko-800.webp';
import { useGerakDikurangi } from '../../hooks/useMediaQuery.js';
import { useSetelahMuat } from '../../hooks/useSetelahMuat.js';
import { pasangToko, sanggup3D } from './toko/pasang.js';

/**
 * Warung Bu Rina (design-brief 5.1, ADR-022): poster 2.5D lebih dulu, lalu adegan 3D yang sama
 * menggantikannya bila perangkatnya sanggup. Dengan gerak dikurangi, posternya tetap.
 */
export function TokoHero() {
  const poster = useRef<HTMLImageElement>(null);
  const toko = useRef<ReturnType<typeof pasangToko>>(null);
  const [hidup, setHidup] = useState(false);
  const [jeda, setJeda] = useState(false);
  const kurangiGerak = useGerakDikurangi();
  const siap = useSetelahMuat();

  useEffect(() => {
    if (!siap || kurangiGerak || !sanggup3D()) return;
    const t = (toko.current = pasangToko(poster.current!, setHidup));
    return () => {
      t.lepas();
      setHidup(false);
      setJeda(false);
    };
  }, [siap, kurangiGerak]);

  return (
    <div className="toko">
      <img
        ref={poster}
        className="toko-poster"
        src={kecil}
        srcSet={`${kecil} 800w, ${besar} 1440w`}
        // Lebih kecil dari lebar tampil: dua piksel per piksel CSS cukup, juga di layar tiga kali lipat.
        sizes="(min-width: 900px) 50vw, 64vw"
        width={1440}
        height={1200}
        fetchPriority="high"
        alt="Warung Bu Rina di Jalan Cilin. Cilin berjaga di meja kasir, di antara etalase es teh, papan kondisi usaha, dan rak berkas."
      />
      {hidup && (
        <button
          type="button"
          className="tombol-ikon tombol-ikon-kartu toko-jeda"
          aria-label={jeda ? 'Jalankan gerakan warung' : 'Hentikan gerakan warung'}
          onClick={() => {
            toko.current?.jeda(!jeda);
            setJeda(!jeda);
          }}
        >
          {jeda ? (
            <Play weight="fill" aria-hidden="true" />
          ) : (
            <Pause weight="fill" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}

import { useId, useState } from 'react';
import { Cilin } from '../cilin/Cilin.js';
import { GelembungChat } from '../cilin/GelembungChat.js';
import { LencanaStatus } from '../umum/LencanaStatus.js';
import { Eyebrow } from '../umum/Eyebrow.js';
import { JudulBagian } from './JudulBagian.js';
import { AREA_CONTOH } from './data.js';
import { PASANGAN_NGOBROL } from './ngobrol.js';

/**
 * Ngobrol jadi hasil (design-brief 5.5): tiga pasangan tetap percakapan → hasil.
 * Angka dan status pada pasangan ini dicocokkan dengan fungsi shared di uji (ngobrol.test.ts).
 */
export function NgobrolJadiHasil() {
  const [aktif, setAktif] = useState(0);
  const idTab = useId();
  const pasangan = PASANGAN_NGOBROL[aktif]!;
  return (
    <section
      id="ngobrol"
      data-muncul-bagian
      className="bagian bagian-krem"
      aria-labelledby="judul-ngobrol"
    >
      <div className="kontainer tumpuk" data-muncul-daftar>
        <Eyebrow>Ngobrol jadi hasil</Eyebrow>
        <JudulBagian id="judul-ngobrol" awal="Cukup cerita." tekan="Cilin yang merapikan." />
        <div role="tablist" aria-label="Contoh hasil" className="tab-pil">
          {PASANGAN_NGOBROL.map((p, i) => (
            <button
              key={p.kunci}
              role="tab"
              type="button"
              id={`${idTab}-t${i}`}
              aria-selected={i === aktif}
              aria-controls={`${idTab}-p`}
              tabIndex={i === aktif ? 0 : -1}
              className={['chip', i === aktif && 'chip-aktif'].filter(Boolean).join(' ')}
              onClick={() => setAktif(i)}
              onKeyDown={(e) => {
                const n = PASANGAN_NGOBROL.length;
                if (e.key === 'ArrowRight') setAktif((aktif + 1) % n);
                else if (e.key === 'ArrowLeft') setAktif((aktif + n - 1) % n);
                else return;
                e.preventDefault();
                document
                  .getElementById(`${idTab}-t${(aktif + (e.key === 'ArrowRight' ? 1 : n - 1)) % n}`)
                  ?.focus();
              }}
            >
              {p.tab}
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id={`${idTab}-p`}
          aria-labelledby={`${idTab}-t${aktif}`}
          className="ngobrol-grid"
          key={pasangan.kunci}
        >
          <div className="jendela-mini">
            <div className="jendela-mini-kepala">
              <Cilin ekspresi="senang" dekoratif />
              <span>Ngobrol dengan Cilin</span>
            </div>
            <div className="daftar-pesan ngobrol-pesan">
              {pasangan.chat.map(([peran, teks], i) => (
                <div key={i} className="muncul" style={{ '--i': i } as React.CSSProperties}>
                  <GelembungChat peran={peran}>{teks}</GelembungChat>
                </div>
              ))}
            </div>
          </div>
          <div className="kartu hasil-mini" aria-label="Hasil">
            <p className="label-mono">{pasangan.judulHasil}</p>
            {pasangan.kunci === 'kartu' && (
              <>
                <p className="hasil-nama">Kedai Kopi Pak Dedi</p>
                <ul className="tumpuk-rapat">
                  {AREA_CONTOH.map((a) => (
                    <li key={a.area} className="baris hasil-baris">
                      <span>{a.area}</span>
                      <LencanaStatus nada={a.nada}>{a.status}</LencanaStatus>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {pasangan.kunci !== 'kartu' && (
              <ul className="tumpuk-rapat">
                {pasangan.hasil.map(([k, v]) => (
                  <li key={k} className="baris hasil-baris">
                    <span>{k}</span>
                    <span className="uang hasil-nilai">{v}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="teks-kecil teks-muted">{pasangan.catatan}</p>
          </div>
        </div>
        <p className="teks-kecil teks-muted">
          Hasil AI ditandai dan selalu bisa diedit. Status di Kartu Kondisi dihitung aturan, bukan
          ditebak AI.
        </p>
      </div>
    </section>
  );
}

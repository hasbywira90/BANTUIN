import { CheckIcon as Check } from '@phosphor-icons/react/dist/csr/Check';
import { Cilin } from '../cilin/Cilin.js';
import { Eyebrow } from '../umum/Eyebrow.js';
import { JudulBagian } from './JudulBagian.js';
import { JANJI, PENAFIAN } from './data.js';

/** Janji Cilin (design-brief 5.6): 4 poin, papan klip, dan penafian. */
export function JanjiCilin() {
  return (
    <section
      id="janji"
      data-muncul-bagian
      className="bagian bagian-putih"
      aria-labelledby="judul-janji"
    >
      <div className="kontainer bagian-kolom">
        <div className="tumpuk" data-muncul-daftar>
          <Eyebrow>Bisa dipercaya</Eyebrow>
          <JudulBagian id="judul-janji" awal="Cilin jujur," tekan="dan datamu tetap milikmu." />
          <ul className="kisi-janji" data-muncul-daftar>
            {JANJI.map((j) => (
              <li key={j.judul}>
                <span className="janji-cek" aria-hidden="true">
                  <Check size={16} weight="bold" />
                </span>
                <h3>{j.judul}</h3>
                <p className="teks-muted">{j.isi}</p>
              </li>
            ))}
          </ul>
          <p className="teks-kecil teks-muted">{PENAFIAN}</p>
        </div>
        <div className="papan-wadah" aria-hidden="true" data-muncul="gambar">
          <div className="papan">
            <span className="papan-klip" />
            <span className="papan-label">Draf, boleh diedit</span>
            <ul>
              {['Tanya dulu sebelum menyimpan', 'Angka dihitung kode', 'Data tetap di HP-mu'].map(
                (t) => (
                  <li key={t}>
                    <Check size={18} weight="bold" />
                    {t}
                  </li>
                ),
              )}
            </ul>
            <span className="papan-stempel">JANJI CILIN</span>
            <span className="papan-cilin">
              <Cilin ekspresi="berhasil" dekoratif />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

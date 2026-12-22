import { PlusIcon as Plus } from '@phosphor-icons/react/dist/csr/Plus';
import { Eyebrow } from '../umum/Eyebrow.js';
import { JudulBagian } from './JudulBagian.js';
import { TANYA_JAWAB } from './data.js';

/** Tanya jawab dalam akordeon `<details>` (design-brief 5.8). */
export function TanyaJawab() {
  return (
    <section id="tanya-jawab" className="bagian bagian-putih" aria-labelledby="judul-tanya">
      <div className="kontainer bagian-kolom bagian-kolom-sempit">
        <div className="tumpuk" data-muncul-daftar>
          <Eyebrow>Tanya jawab</Eyebrow>
          <JudulBagian id="judul-tanya" awal="Yang sering" tekan="ditanyakan." />
          <p className="teks-muted">Belum ketemu? Tanyakan ke Cilin di aplikasi.</p>
        </div>
        <div className="akordeon" data-muncul-daftar>
          {TANYA_JAWAB.map((q) => (
            <details key={q.t}>
              <summary>
                <span>{q.t}</span>
                <Plus size={20} weight="bold" aria-hidden="true" className="akordeon-ikon" />
              </summary>
              <p>{q.j}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

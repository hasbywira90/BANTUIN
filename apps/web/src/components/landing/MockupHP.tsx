import { LencanaStatus } from '../umum/LencanaStatus.js';
import { AREA_CONTOH } from './data.js';

/** Bingkai HP CSS berisi Kartu Kondisi Usaha contoh. Disembunyikan di ponsel (design-brief 7.1). */
export function MockupHP() {
  return (
    <div className="mockup-hp" aria-hidden="true">
      <div className="mockup-layar">
        <p className="mockup-judul">Kondisi usaha</p>
        {AREA_CONTOH.map((a) => (
          <div key={a.area} className="mockup-area">
            <span>{a.area}</span>
            <LencanaStatus nada={a.nada}>{a.status}</LencanaStatus>
          </div>
        ))}
      </div>
    </div>
  );
}

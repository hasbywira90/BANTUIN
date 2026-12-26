import type { ReactNode } from 'react';
import { Eyebrow } from '../../../apps/web/src/components/umum/Eyebrow.js';
import { Aksi, Coretan } from './bersama.js';
import { Teras } from './Teras.js';
import './a.css';

export function Hero({ latar }: { latar?: ReactNode }) {
  return (
    <section className="c1-hero c1-jalan" aria-labelledby="judul-hero">
      <div className="kontainer">
        <Eyebrow>Untuk UMKM mikro di Indonesia</Eyebrow>
        <h1 id="judul-hero" tabIndex={-1}>
          Teman cerdik{' '}
          <span>
            untuk usaha{' '}
            <em>
              kecilmu.
              <Coretan />
            </em>
          </span>
        </h1>
        <p className="c1-lede">
          Ceritakan jualanmu ke Cilin. Catat untung-rugi, bikin promo, dan siapkan berkas dari HP.
        </p>
        <Aksi />
      </div>
      <div className="c1-deret" aria-hidden="true">
        {latar}
        {latar && <Teras />}
      </div>
    </section>
  );
}

import type { ReactNode } from 'react';
import { Lapak } from '../umum/Lapak.js';
import { Aksi, Coretan } from './bersama.js';
import './b.css';

export function Hero({ latar }: { latar?: ReactNode }) {
  return (
    <section className="c1-hero c1-cerita" aria-labelledby="judul-hero">
      <div className="c1-panggung" aria-hidden="true">
        <div className="c1-deret">{latar}</div>
        <Lapak />
      </div>
      <div className="kontainer">
        <h1 id="judul-hero" tabIndex={-1}>
          Laku 20 es teh.{' '}
          <span>
            Untung{' '}
            <em>
              berapa?
              <Coretan />
            </em>
          </span>
        </h1>
        <p className="c1-lede">
          Bu Rina jual es teh Rp5.000 segelas dan beli gula Rp30.000. Yuk, cek untungnya bareng
          Cilin!
        </p>
        <Aksi contoh />
      </div>
    </section>
  );
}

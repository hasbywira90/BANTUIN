import { useState, type ReactNode } from 'react';
import type { ObjekId } from '../inti/keadaan.js';
import { Penanda, type PropsAdegan } from '../inti/Panggung.js';
import { WARNA } from '../inti/tata.js';
import './adegan25d.css';
import { Bangunan, Depan } from './Bangunan.js';
import {
  CilinDiAtap,
  Etalase,
  MejaKasir,
  PapanCekin,
  PapanNama,
  PapanPromosi,
  RakBerkas,
} from './Benda.js';
import { proyeksi } from './iso.js';

const KOTAK = { x: -400, y: -304, w: 806, h: 704 };

export function Adegan25d(p: PropsAdegan) {
  const { keadaan: k, terpilih, reaksi } = p;
  const [sorot, setSorot] = useState<ObjekId | null>(null);

  const benda = (id: ObjekId, isi: ReactNode) => (
    <g
      // Angka reaksi yang naik memasang ulang bendanya, sehingga geraknya berputar sekali.
      key={`${id}-${reaksi[id] ?? 0}`}
      className="benda"
      data-benda={id}
      data-aktif={terpilih === id || sorot === id || undefined}
      data-reaksi={reaksi[id] ? '' : undefined}
      onClick={() => p.onPilih(id)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setSorot(id)}
      onPointerLeave={() => setSorot(null)}
    >
      {isi}
    </g>
  );

  return (
    <div className="adegan25d" data-hidup={p.hidup || undefined} data-fokus={terpilih ?? undefined}>
      <svg
        viewBox={`${KOTAK.x} ${KOTAK.y} ${KOTAK.w} ${KOTAK.h}`}
        aria-hidden="true"
        focusable="false"
        stroke={WARNA.garis}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Bangunan />
        {benda('cekin', <PapanCekin k={k.cekin} />)}
        {benda('siapin', <RakBerkas k={k.siapin} />)}
        {benda(
          'cilin',
          <>
            <CilinDiAtap ekspresi={p.ekspresi} />
            <PapanNama nama={p.nama} />
          </>,
        )}
        {benda('catetin', <MejaKasir k={k.catetin} />)}
        {benda(
          'ramein',
          <>
            <Etalase k={k.ramein} />
            <PapanPromosi k={k.ramein} />
          </>,
        )}
        <Depan />
      </svg>
      <Penanda
        terpilih={terpilih}
        sorot={sorot}
        onPilih={p.onPilih}
        letak={(penanda) => {
          const [x, y] = proyeksi(penanda);
          return {
            left: `${((x - KOTAK.x) / KOTAK.w) * 100}%`,
            top: `${((y - KOTAK.y) / KOTAK.h) * 100}%`,
          };
        }}
      />
      {p.children}
    </div>
  );
}

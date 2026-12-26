/**
 * Primitif Jalan Cilin (design-brief 4.5): bangunan dan benda tampak depan, digambar sendiri.
 * Semua memakai garis `--art-line` lewat kelas `il-*` (landing.css). Garis tanah di y = TANAH.
 */
import './ilustrasi.css';
import type { ReactNode } from 'react';

export const TANAH = 330;

interface Posisi {
  x: number;
}

/** Kanopi bergaris oranye-putih. */
export function Kanopi({
  x,
  y,
  w,
  n = 6,
  aktif = false,
}: Posisi & { y: number; w: number; n?: number; aktif?: boolean }) {
  const lebar = w / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d={`M${x + i * lebar} ${y}h${lebar}l${(i - (n - 1) / 2) * 0.8 + 0} 18h${-lebar}z`}
          className={i % 2 === 0 && aktif ? 'il-g il-oranye' : 'il-g il-p'}
        />
      ))}
      <path
        d={`M${x} ${y + 18}q${w / 8} 8 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0`}
        className="il-g"
      />
    </g>
  );
}

export function Ruko({
  x,
  w = 170,
  h = 190,
  papan,
  aktif = false,
}: Posisi & { w?: number; h?: number; papan: string; aktif?: boolean }) {
  const atas = TANAH - h;
  /** Bangunan pendek tanpa lantai atas: kanopi langsung di bawah papan. */
  const kecil = h < 160;
  const yKanopi = kecil ? 52 : 112;
  const pintu = yKanopi + 26;
  return (
    <g>
      <rect x={x} y={atas} width={w} height={h} className="il-g il-p" />
      <rect x={x} y={atas} width={w} height="10" className="il-g il-b" />
      <rect x={x + 12} y={atas + 22} width={w - 24} height="20" rx="3" className="il-g il-b" />
      <text x={x + w / 2} y={atas + 37} textAnchor="middle" className="il-papan">
        {papan}
      </text>
      {(kecil ? [] : [0, 1]).map((i) => (
        <g key={i}>
          <rect
            x={x + 18 + i * ((w - 36) / 2)}
            y={atas + 56}
            width={(w - 36) / 2 - 12}
            height="46"
            className="il-g il-b"
          />
          <path
            d={`M${x + 18 + i * ((w - 36) / 2)} ${atas + 79}h${(w - 36) / 2 - 12}`}
            className="il-g"
          />
        </g>
      ))}
      <Kanopi x={x + 6} y={atas + yKanopi} w={w - 12} aktif={aktif} />
      <rect x={x + 14} y={atas + pintu} width={w - 28} height={h - pintu} className="il-g il-b" />
      {Array.from({ length: Math.floor((w - 28) / 14) }, (_, i) => (
        <path
          key={i}
          d={`M${x + 14 + i * 14} ${atas + pintu}v${h - pintu}`}
          className="il-g il-tipis"
        />
      ))}
    </g>
  );
}

export function Warung({
  x,
  w = 190,
  papan,
  aktif = false,
}: Posisi & { w?: number; papan: string; aktif?: boolean }) {
  const atas = TANAH - 120;
  return (
    <g>
      <path
        d={`M${x} ${atas + 20}L${x + 16} ${atas}H${x + w - 16}L${x + w} ${atas + 20}z`}
        className="il-g il-b"
      />
      <Kanopi x={x} y={atas + 20} w={w} n={8} aktif={aktif} />
      <rect x={x + 10} y={atas + 44} width={w - 20} height={76} className="il-g il-p" />
      <rect x={x + 24} y={atas + 54} width={w - 48} height="16" rx="3" className="il-g il-b" />
      <text x={x + w / 2} y={atas + 66} textAnchor="middle" className="il-papan">
        {papan}
      </text>
      <rect x={x + 18} y={atas + 86} width={w - 36} height="8" className="il-g il-b" />
      {/* meja, galon, kursi plastik */}
      <rect x={x + 26} y={atas + 70} width="14" height="18" rx="4" className="il-g il-p" />
      <path
        d={`M${x + w - 52} ${TANAH}v-20h18v20M${x + w - 56} ${TANAH - 20}h26`}
        className="il-g"
      />
      <path d={`M${x + w - 24} ${TANAH}v-16h-14`} className="il-g" />
    </g>
  );
}

export function Kios({ x, w = 110, papan }: Posisi & { w?: number; papan: string }) {
  const atas = TANAH - 110;
  return (
    <g>
      <rect x={x} y={atas} width={w} height="110" className="il-g il-p" />
      <rect x={x} y={atas} width={w} height="12" className="il-g il-b" />
      <text x={x + w / 2} y={atas + 30} textAnchor="middle" className="il-papan">
        {papan}
      </text>
      <rect x={x + 10} y={atas + 42} width={w - 20} height="40" className="il-g il-b" />
      <path
        d={`M${x + 10} ${atas + 62}h${w - 20}M${x + w / 2} ${atas + 42}v40`}
        className="il-g il-tipis"
      />
      <rect x={x + 10} y={atas + 88} width={w - 20} height="22" className="il-g il-p" />
    </g>
  );
}

export function Gerobak({ x, papan }: Posisi & { papan?: string }) {
  return (
    <g>
      <path d={`M${x} ${TANAH - 70}a46 30 0 0 1 92 0z`} className="il-g il-oranye" />
      <path d={`M${x + 46} ${TANAH - 70}v62`} className="il-g" />
      <rect x={x + 6} y={TANAH - 44} width="80" height="26" rx="3" className="il-g il-p" />
      {papan && (
        <text x={x + 46} y={TANAH - 27} textAnchor="middle" className="il-papan">
          {papan}
        </text>
      )}
      <circle cx={x + 22} cy={TANAH - 8} r="9" className="il-g il-p" />
      <circle cx={x + 70} cy={TANAH - 8} r="9" className="il-g il-p" />
      <path d={`M${x + 86} ${TANAH - 34}h14`} className="il-g" />
    </g>
  );
}

export function Pohon({ x, jenis = 'kelapa' }: Posisi & { jenis?: 'kelapa' | 'pisang' }) {
  return jenis === 'kelapa' ? (
    <g>
      <path d={`M${x} ${TANAH - 40}q8-70 4-130`} className="il-g" />
      <path
        d={`M${x + 4} ${TANAH - 170}q-28-6-44 14M${x + 4} ${TANAH - 170}q-20-22-46-12M${x + 4} ${TANAH - 170}q24-24 50-10M${x + 4} ${TANAH - 170}q30-4 42 16`}
        className="il-g"
      />
    </g>
  ) : (
    <g>
      <path d={`M${x} ${TANAH - 40}v-50`} className="il-g" />
      <path
        d={`M${x} ${TANAH - 90}q-34-8-40 22M${x} ${TANAH - 90}q34-8 40 22M${x} ${TANAH - 90}q-6-30-30-36M${x} ${TANAH - 90}q6-30 30-36`}
        className="il-g"
      />
    </g>
  );
}

export function TiangKabel({ x, atas = 110 }: Posisi & { atas?: number }) {
  return (
    <g>
      <path
        d={`M${x} ${TANAH}V${atas}M${x - 22} ${atas + 10}h44M${x - 16} ${atas + 30}h32`}
        className="il-g"
      />
    </g>
  );
}

export function Burung({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 7} ${y}q4-6 7 0q3-6 7 0`} className="il-g" />;
}

export function Awan({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d={`M${x} ${y}h${70 * s}q${14 * s} 0 ${14 * s}-${10 * s}t-${14 * s}-${10 * s}q-${6 * s}-${12 * s}-${22 * s}-${8 * s}q-${10 * s}-${10 * s}-${24 * s}-${2 * s}q-${16 * s}-${2 * s}-${18 * s}${12 * s}q-${12 * s} ${4 * s}-${6 * s} ${18 * s}z`}
      className="il-g il-p"
    />
  );
}

export function Layangan({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y - 28}l20 28l-20 34l-20-34z`} className="il-g il-oranye" />
      <path d={`M${x} ${y - 28}v62M${x - 20} ${y}h40`} className="il-g" />
      <path d={`M${x} ${y + 34}q-10 14 4 26q12 12 0 24`} className="il-g" />
      <path d={`M${x} ${y + 34}q18 60-60 130`} className="il-g il-tipis" />
    </g>
  );
}

/** Trotoar ubin kotak-kotak, selokan, dan pot tanaman. */
export function TrotoarUbin({ lebar = 1600 }: { lebar?: number }) {
  const ubin = Math.ceil(lebar / 40);
  return (
    <g>
      <path d={`M0 ${TANAH}H${lebar}`} className="il-g" />
      <rect x="0" y={TANAH} width={lebar} height="28" className="il-g il-b" />
      {Array.from({ length: ubin }, (_, i) => (
        <path key={i} d={`M${i * 40} ${TANAH}v28`} className="il-g il-tipis" />
      ))}
      <path d={`M0 ${TANAH + 14}H${lebar}`} className="il-g il-tipis" />
      <path d={`M0 ${TANAH + 36}H${lebar}`} className="il-g" />
      <path d={`M0 ${TANAH + 44}H${lebar}`} className="il-g il-tipis" />
    </g>
  );
}

export function Pot({ x }: Posisi) {
  return (
    <g>
      <path d={`M${x} ${TANAH}l3 -16h18l3 16z`} className="il-g il-p" />
      <path
        d={`M${x + 12} ${TANAH - 16}v-16M${x + 12} ${TANAH - 26}q-12-4-14-14M${x + 12} ${TANAH - 26}q12-4 14-14`}
        className="il-g"
      />
    </g>
  );
}

export function Pembeli({ x }: Posisi) {
  return (
    <g>
      <circle cx={x} cy={TANAH - 66} r="9" className="il-g il-p" />
      <path
        d={`M${x - 11} ${TANAH + 6}v-44q0-6 11-6t11 6v44M${x} ${TANAH - 32}v38`}
        className="il-g il-p"
      />
    </g>
  );
}

export const Lapisan = ({ nama, children }: { nama: string; children: ReactNode }) => (
  <g data-lapisan={nama}>{children}</g>
);

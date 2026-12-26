/**
 * Panorama "Jalan Cilin" (design-brief 4, ADR-012): jalan kampung tampak depan, SVG buatan sendiri.
 * Varian `latar` memakai lapisan 2–5 saja (samar di belakang hero); `panorama` memakai semua lapisan.
 * Gelembung chat (lapisan 7) adalah tombol HTML, lihat GelembungUsaha.tsx.
 */
import cilinSenang from '../aset/cilin/cilin-senang.svg';
import type { ModulId } from './ikon-modul.js';
import {
  Awan,
  Burung,
  Gerobak,
  Kios,
  Layangan,
  Pembeli,
  Pohon,
  Pot,
  Ruko,
  TANAH,
  TiangKabel,
  TrotoarUbin,
  Warung,
  Lapisan,
} from './primitif.js';

export const LEBAR = 1600;
export const TINGGI = 420;

export interface UsahaSorot {
  id: string;
  nama: string;
  modul: ModulId;
  label: string;
  /** Titik ekor gelembung dalam koordinat viewBox. */
  x: number;
  y: number;
  teks: string;
  balasan?: string;
}

/** Nama dan angka mengikuti persona PRD bagian 4 dan data contoh aplikasi (design-brief 4.2). */
export const USAHA: readonly UsahaSorot[] = [
  {
    id: 'kopi',
    nama: 'Kedai Kopi Pak Dedi',
    modul: 'cekin',
    label: 'Cekin',
    x: 200,
    y: 128,
    teks: 'Mulai benahin dari mana ya?',
  },
  {
    id: 'dimsum',
    nama: 'Warung Dimsum Bu Rina',
    modul: 'catetin',
    label: 'Catetin',
    x: 600,
    y: 200,
    teks: 'Laku 20 es teh 5 ribuan.',
    balasan: 'Sudah kucatat, Kak.',
  },
  {
    id: 'baju',
    nama: 'Lapak Baju Kak Sinta',
    modul: 'ramein',
    label: 'Ramein',
    x: 950,
    y: 142,
    teks: 'Caption buat besok sudah siap.',
  },
  {
    id: 'keripik',
    nama: 'Keripik Mbak Ani',
    modul: 'siapin',
    label: 'Siapin',
    x: 1370,
    y: 200,
    teks: 'Berkas PIRT: 2 dari 5 siap.',
  },
];

/** Burung di kabel: y mengikuti kurva y = a + 200·t(1−t) pada x = 70 + 1460t. */
const kabelY = (a: number, x: number) => {
  const t = (x - 70) / 1460;
  return a + 200 * t * (1 - t);
};

export function JalanCilin({ varian }: { varian: 'latar' | 'panorama' }) {
  const penuh = varian === 'panorama';
  return (
    <svg
      className={`jalan-cilin jalan-${varian}`}
      viewBox={`0 0 ${LEBAR} ${TINGGI}`}
      preserveAspectRatio={penuh ? 'xMidYMax meet' : 'xMidYMax slice'}
      aria-hidden="true"
      focusable="false"
    >
      {penuh && (
        <Lapisan nama="langit">
          <Awan x={170} y={86} />
          <Awan x={700} y={60} s={0.8} />
          <Awan x={1160} y={96} />
          <Layangan x={1350} y={64} />
        </Lapisan>
      )}
      <Lapisan nama="kabel">
        <TiangKabel x={70} atas={118} />
        <TiangKabel x={1530} atas={118} />
        <path d="M70 130Q800 230 1530 130" className="il-g" />
        <path d="M70 150Q800 250 1530 150" className="il-g" />
        {[435, 800, 1092].map((x) => (
          <Burung key={x} x={x} y={kabelY(130, x) - 4} />
        ))}
        {[300, 1320].map((x) => (
          <Burung key={x} x={x} y={kabelY(150, x) - 4} />
        ))}
      </Lapisan>
      <g className="il-belakang">
        <Lapisan nama="belakang">
          <path
            d="M20 250l40-30l40 30zM480 245l36-26l36 26zM1100 250l40-32l40 32zM1500 248l36-28l36 28z"
            className="il-g il-b"
          />
          <Pohon x={110} />
          <Pohon x={1500} jenis="pisang" />
          <Pohon x={760} jenis="pisang" />
        </Lapisan>
      </g>
      <Lapisan nama="usaha">
        <Ruko x={130} w={170} h={190} papan="Kopi Pak Dedi" aktif />
        <Kios x={312} papan="Pulsa" />
        <Gerobak x={436} papan="Es Teh" />
        <Warung x={545} papan="Dimsum Bu Rina" aktif />
        <Ruko x={748} w={130} h={150} papan="Kelontong" />
        <Ruko x={892} w={170} h={175} papan="Baju Kak Sinta" aktif />
        <Gerobak x={1080} />
        <Ruko x={1190} w={140} h={130} papan="Produksi" />
        <Warung x={1345} w={190} papan="Keripik Mbak Ani" aktif />
      </Lapisan>
      <Lapisan nama="trotoar">
        <TrotoarUbin />
        <Pot x={20} />
        <Pot x={1572} />
      </Lapisan>
      {penuh && (
        <Lapisan nama="tokoh">
          <Pembeli x={534} />
          <Pembeli x={1150} />
          <g>
            <image href={cilinSenang} x="690" y="276" width="96" height="96" />
            <rect x="748" y="330" width="22" height="26" rx="2" className="il-g il-p" />
            <path d="M752 336h14M752 342h14" className="il-g il-tipis" />
          </g>
        </Lapisan>
      )}
      <rect x="0" y={TANAH + 56} width={LEBAR} height="1" className="il-tanah" />
    </svg>
  );
}

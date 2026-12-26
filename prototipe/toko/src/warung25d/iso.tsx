/** Alat gambar isometrik. Satu satuan tata = 50 px tinggi di viewBox. */
import type { SVGProps } from 'react';
import type { Titik } from '../inti/tata.js';

export const SATUAN = 50;
const KX = SATUAN * Math.cos(Math.PI / 6);
const KY = SATUAN / 2;
const bulat = (n: number) => Math.round(n * 10) / 10;

export const proyeksi = ([x, y, z]: Titik) =>
  [bulat((x - y) * KX), bulat((x + y) * KY - z * SATUAN)] as const;

export const garis = (...titik: Titik[]) => `M${titik.map((t) => proyeksi(t).join(' ')).join('L')}`;
export const bidang = (...titik: Titik[]) => `${garis(...titik)}Z`;

const ARAH = {
  /** Dinding menghadap kiri depan; mendatar ke kanan = sumbu x. */
  kanan: '.866 .5 0 1',
  /** Dinding menghadap kanan depan; mendatar ke kanan = sumbu y mundur. */
  kiri: '.866 -.5 0 1',
  lantai: '.866 .5 -.866 .5',
};

/** Isinya digambar seperti gambar datar biasa (50 px per satuan), lalu direbahkan ke bidangnya. */
export function Datar({
  arah,
  di,
  ...sisa
}: { arah: keyof typeof ARAH; di: Titik } & Omit<SVGProps<SVGGElement>, 'transform'>) {
  return <g {...sisa} transform={`matrix(${ARAH[arah]} ${proyeksi(di).join(' ')})`} />;
}

/** Tiga sisi yang terlihat. `warna`: atas, sisi kiri (menghadap +y), sisi kanan (menghadap +x). */
export function Kotak({
  di: [x, y, z],
  ukuran: [w, d, h],
  warna: [atas, kiri, kanan],
}: {
  di: Titik;
  ukuran: Titik;
  warna: readonly [string, string, string];
}) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <>
      <path d={bidang([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])} fill={kiri} />
      <path d={bidang([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])} fill={kanan} />
      <path d={bidang([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={atas} />
    </>
  );
}

const RX = Math.SQRT2 * KX;
const RY = Math.SQRT2 * KY;

/** Tabung tegak; `rAtas` boleh berbeda untuk pot atau gelas. */
export function Tabung({
  di,
  r,
  rAtas = r,
  h,
  warna: [atas, sisi],
}: {
  di: Titik;
  r: number;
  rAtas?: number;
  h: number;
  warna: readonly [string, string];
}) {
  const [cx, bawah] = proyeksi(di);
  const cy = bulat(bawah - h * SATUAN);
  const [a, b, A, B] = [r * RX, r * RY, rAtas * RX, rAtas * RY].map(bulat) as [
    number,
    number,
    number,
    number,
  ];
  return (
    <>
      <path
        d={`M${cx - A} ${cy}L${cx - a} ${bawah}A${a} ${b} 0 0 0 ${cx + a} ${bawah}L${cx + A} ${cy}Z`}
        fill={sisi}
      />
      <ellipse cx={cx} cy={cy} rx={A} ry={B} fill={atas} />
    </>
  );
}

/** Lempeng bersudut bulat, untuk tanah. */
export function Lempeng({
  dari: [x, y],
  sampai: [X, Y],
  z,
  tebal,
  r,
  warna: [atas, sisi],
}: {
  dari: readonly [number, number];
  sampai: readonly [number, number];
  z: number;
  tebal: number;
  r: number;
  warna: readonly [string, string];
}) {
  const rebah = (di: Titik, fill: string) => (
    <Datar arah="lantai" di={di}>
      <rect width={(X - x) * SATUAN} height={(Y - y) * SATUAN} rx={r * SATUAN} fill={fill} />
    </Datar>
  );
  const [kiriX, kiriY] = proyeksi([x + r, Y - r, z]);
  const [kananX, kananY] = proyeksi([X - r, y + r, z]);
  const t = tebal * SATUAN;
  const [L, R] = [bulat(kiriX - r * RX), bulat(kananX + r * RX)];
  return (
    <>
      {rebah([x, y, z - tebal], sisi)}
      <path d={`M${L} ${kiriY + t}V${kiriY}H${R}V${kananY + t}Z`} fill={sisi} stroke="none" />
      <path d={`M${L} ${kiriY}v${t}M${R} ${kananY}v${t}`} />
      {rebah([x, y, z], atas)}
    </>
  );
}

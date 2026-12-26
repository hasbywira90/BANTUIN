/** Cilin tiga dimensi. Proporsi dan warnanya diambil dari gambar resmi (viewBox 140, DESIGN 2.2). */
import { ConeGeometry, Group, Matrix4, TorusGeometry } from 'three';
import type { Rakit } from './rakit.js';
import { WARNA as W, type Titik } from './tata.js';

/** Satu piksel gambar resmi dalam satuan tata. */
const P = 0.0174;
const BULU = '#c98a4b';
const BADAN = '#a56b33';
const TINTA = '#3a2616';
const TELINGA = '#f2b8a2';
const PERUT = '#fff1dc';
const PUTIH = '#ffffff';
const R = 38 * P;

/** Titik di kulit kepala dari koordinat gambar resmi (pusat kepala 70, 60). */
function diKepala(px: number, py: number, maju = 0): Titik {
  const [x, z] = [(px - 70) * P, (60 - py) * P];
  return [x, Math.sqrt(Math.max(0, R * R - x * x - z * z)) + maju, z];
}

const letak = ([x, y, z]: Titik, putarZ = 0, pipih = 1) =>
  new Matrix4()
    .makeTranslation(x, z, y)
    .multiply(new Matrix4().makeRotationZ(putarZ))
    .multiply(new Matrix4().makeScale(1, 1, pipih));

export function buatCilin(buat: () => Rakit) {
  const badan = buat()
    .bola([0, 0, 0.42], [35 * P, 30 * P, 0.62], BADAN)
    .bola([0, 0.26, 0.36], [17 * P, 0.29, 0.34], PERUT)
    .bola([0, 0.02, 0.82], [32 * P, 30 * P, 0.17], W.oranye)
    .kotak([0.26, 0.44, 0.34], [0.26, 0.1, 0.46], W.oranye, 0.045)
    .jadi();

  const k = buat().bola([0, 0, 0], [R, R, R], BULU);
  for (const s of [-1, 1]) {
    k.bentuk(
      new ConeGeometry(0.31, 0.9, 28),
      BULU,
      letak([s * 0.46, -0.02, 0.62], s * -0.36, 0.55),
    );
    k.bentuk(new ConeGeometry(0.2, 0.64, 24), TELINGA, letak([s * 0.46, 0.1, 0.6], s * -0.36, 0.5));
    k.bola(diKepala(70 + s * 25, 73, -0.02), [5 * P, 0.03, 5 * P], TELINGA, s * 0.9);
  }
  for (const [x, y] of [
    [60, 33],
    [70, 29],
    [80, 33],
    [70, 38],
  ] as const)
    k.bola(diKepala(x, y), [0.034, 0.034, 0.034], PUTIH);
  k.bola([0, 0.36, -17 * P], [25 * P, 0.36, 18 * P], PERUT);
  k.bola([0, 0.72, -12 * P], [5.4 * P, 0.06, 4 * P], TINTA);
  const [sx, sy, sz] = diKepala(70, 79, 0.1);
  k.bentuk(
    new TorusGeometry(9 * P, 1.6 * P, 8, 20, 2.1),
    TINTA,
    letak([sx, sy, sz], -(Math.PI + 2.1) / 2),
  );

  // Kedua mata satu mesh dengan titik asal setinggi pupil, supaya berkedip cukup dengan skala.
  const m = buat();
  for (const s of [-1, 1]) {
    const [x, y] = diKepala(70 + s * 14, 60);
    m.bola([x, y - 0.03, 0], [9.4 * P, 0.085, 9.4 * P], TINTA, s * 0.3);
    m.bola([x, y - 0.004, 0], [7.6 * P, 0.08, 7.6 * P], PUTIH, s * 0.3);
    m.bola([x, y + 0.055, 0], [4.6 * P, 0.035, 4.6 * P], TINTA, s * 0.3);
    m.bola([x + 0.028, y + 0.088, 0.03], [1.6 * P, 0.012, 1.6 * P], PUTIH);
  }
  const mata = m.jadi();
  const kepala = new Group();
  kepala.add(k.jadi(), mata);
  kepala.position.y = 1.36;
  // Kamera melihat dari atas, jadi wajahnya mendongak supaya tetap berhadapan.
  kepala.rotation.x = -0.24;
  const grup = new Group();
  grup.add(badan, kepala);
  return { grup, badan, kepala, mata };
}

/** Cilin tiga dimensi. Proporsi dan warnanya diambil dari SVG resmi (viewBox 140). */
import type { Ekspresi } from '@bantuin/shared';
import { ConeGeometry, Group, Matrix4, TorusGeometry } from 'three';
import { WARNA as W } from '../inti/tata.js';
import { Rakit } from './rakit.js';

/** Satu piksel gambar resmi dalam satuan tata. */
const P = 0.0174;
const BULU = '#c98a4b';
const TUA = '#3a2616';
const DALAM = '#f2b8a2';
const PERUT = '#fff1dc';
const R = 38 * P;

/** Titik di kulit kepala dari koordinat gambar resmi (pusat kepala 70, 60). */
function diKepala(px: number, py: number, maju = 0): [number, number, number] {
  const [x, z] = [(px - 70) * P, (60 - py) * P];
  return [x, Math.sqrt(Math.max(0, R * R - x * x - z * z)) + maju, z];
}
const letak = (
  x: number,
  y: number,
  z: number,
  putarZ = 0,
  skala: [number, number, number] = [1, 1, 1],
) =>
  new Matrix4()
    .makeTranslation(x, z, y)
    .multiply(new Matrix4().makeRotationZ(putarZ))
    .multiply(new Matrix4().makeScale(...skala));

function busur(
  r: Rakit,
  px: number,
  py: number,
  jari: number,
  lebar: number,
  atas: boolean,
  maju = 0.03,
) {
  const [x, y, z] = diKepala(px, py, maju);
  const geo = new TorusGeometry(jari * P, 1.5 * P, 6, 14, lebar);
  r.bentuk(geo, TUA, letak(x, y, z, atas ? (Math.PI - lebar) / 2 : -(Math.PI + lebar) / 2));
}

export function buatCilin() {
  const grup = new Group();
  const kepala = new Group();
  // Kamera melihat dari atas, jadi wajahnya mendongak sedikit supaya tetap berhadapan.
  kepala.rotation.x = -0.34;
  kepala.position.y = 1.36;

  const badan = new Rakit(TUA, 0.034)
    .bola([0, 0, 0.42], [35 * P, 30 * P, 0.62], '#a56b33')
    .bola([0, 0.24, 0.36], [17 * P, 0.29, 0.34], PERUT, 0, false)
    .bola([0, 0.02, 0.82], [32 * P, 30 * P, 0.17], W.oranye)
    .jadi();
  const ujung = new Rakit('#d46e10', 0.026)
    .kotak([0.3, 0.4, 0.34], [0.26, 0.09, 0.46], W.oranye)
    .jadi();
  ujung.rotation.z = 0.2;
  grup.add(badan, ujung, kepala);

  const r = new Rakit(TUA, 0.034).bola([0, 0, 0], [R, R, R], BULU);
  for (const s of [-1, 1]) {
    r.kerucut(
      new ConeGeometry(0.3, 0.86, 20),
      BULU,
      letak(s * 0.46, -0.02, 0.62, s * -0.36, [1, 1, 0.6]),
    );
    r.bentuk(
      new ConeGeometry(0.19, 0.6, 16),
      DALAM,
      letak(s * 0.46, 0.1, 0.6, s * -0.36, [1, 1, 0.5]),
    );
    r.bola(diKepala(70 + s * 25, 73, -0.02), [5 * P, 0.03, 5 * P], DALAM, s * 0.9, false);
  }
  for (const [x, y] of [
    [60, 33],
    [70, 29],
    [80, 33],
    [70, 38],
  ] as const)
    r.bola(diKepala(x, y), [0.032, 0.032, 0.032], W.putih, 0, false);
  r.bola([0, 0.36, -17 * P], [25 * P, 0.36, 18 * P], PERUT, 0, false);
  r.bola([0, 0.72, -12 * P], [5 * P, 0.05, 3.6 * P], TUA, 0, false);
  kepala.add(r.jadi());

  const wajah = (isi: (r: Rakit) => void) => {
    const w = new Rakit(TUA, 0.03);
    isi(w);
    const g = w.jadi();
    g.visible = false;
    kepala.add(g);
    return g;
  };
  const mataBuka = (w: Rakit) => {
    for (const px of [56, 84]) {
      w.bola(diKepala(px, 60, -0.045), [9 * P, 0.075, 9 * P], TUA, (px - 70) * 0.02, false);
      w.bola(diKepala(px, 60, -0.02), [7.5 * P, 0.07, 7.5 * P], W.putih, (px - 70) * 0.02, false);
      w.bola(diKepala(px, 60, 0.045), [4.2 * P, 0.03, 4.2 * P], TUA, (px - 70) * 0.02, false);
      w.bola(diKepala(px + 1.5, 58.4, 0.075), [1.5 * P, 0.012, 1.5 * P], W.putih, 0, false);
    }
  };
  const senyum = (w: Rakit) => busur(w, 70, 79, 9, 2.1, false, 0.1);
  const senang = wajah((w) => {
    mataBuka(w);
    senyum(w);
  });
  const berhasil = wajah((w) => {
    busur(w, 56, 63, 7.5, 2.5, true);
    busur(w, 84, 63, 7.5, 2.5, true);
    w.bola([0, 0.69, -25 * P], [9.5 * P, 0.05, 7 * P], '#9b2c20', 0);
  });
  const ragu = wajah((w) => {
    mataBuka(w);
    busur(w, 70, 88, 8, 1.7, true, 0.1);
    for (const s of [-1, 1]) {
      const [x, y, z] = diKepala(70 + s * 15, 50, 0.03);
      w.bentuk(new ConeGeometry(0.02, 0.3, 6), TUA, letak(x, y, z, s * 1.25));
    }
  });
  const semua: Record<Ekspresi, Group> = { senang, berpikir: ragu, berhasil, ragu };

  return {
    grup,
    ekspresi(e: Ekspresi) {
      for (const g of new Set(Object.values(semua))) g.visible = g === semua[e];
    },
  };
}

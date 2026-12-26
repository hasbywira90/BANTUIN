/** Benda yang bereaksi pada aktivitas. Dirakit ulang dari `Keadaan` setiap datanya berubah. */
import { BoxGeometry, Group, Mesh, type Object3D } from 'three';
import { rupiahRingkas, type Keadaan } from '../inti/keadaan.js';
import { MAKS_BARIS_BUKU, MAKS_DIURUS, MAKS_MAP, MAKS_POSTER, WARNA as W } from '../inti/tata.js';
import { BAHAN, Rakit } from './rakit.js';
import {
  judulPapan,
  kartuArea,
  layarKasir,
  papanNama,
  papanPromosi,
  poster,
  tulisanKasir,
} from './tekstur.js';

export interface Benda {
  grup: Group;
  /** Gerak saat ada aktivitas baru, `p` dari 0 ke 1. `undefined` bila tidak ada yang baru. */
  reaksi?: ((p: number) => void) | undefined;
}

const deret = (n: number) => Array.from({ length: n }, (_, i) => i);
const taruh = <T extends Object3D>(o: T, x: number, y: number, z: number, putar = 0): T => {
  o.position.set(x, z, y);
  o.rotation.y = putar;
  return o;
};
const HADAP_X = Math.PI / 2;
const halus = (p: number) => 1 - (1 - p) ** 3;

export function mejaKasir(k: Keadaan['catetin']): Benda {
  const r = new Rakit();
  r.kotak([1.9, 2.4, 0.15], [2.7, 0.95, 0.95], W.kayu);
  for (const x of [2.58, 3.26, 3.92]) r.garis([x, 3.355, 0.15], [x, 3.355, 0.92]);
  r.garis([1.9, 3.355, 0.92], [4.6, 3.355, 0.92]);
  // Buku kas
  r.kotak([2.08, 2.5, 1.1], [0.66, 0.78, 0.05], W.putih).kotak(
    [2.74, 2.5, 1.1],
    [0.66, 0.78, 0.05],
    W.putih,
  );
  // Mesin kasir
  r.kotak([3.62, 2.5, 1.1], [0.84, 0.66, 0.05], W.hijau);
  r.kotak([3.62, 2.5, 1.34], [0.84, 0.66, 0.32], W.hijauDaun);
  r.kotak([3.72, 2.56, 1.66], [0.64, 0.2, 0.44], W.kremTua);
  for (const i of deret(6))
    r.kotak(
      [3.72 + (i % 3) * 0.24, 2.84 + Math.floor(i / 3) * 0.14, 1.66],
      [0.14, 0.08, 0.03],
      W.krem,
    );
  const grup = r.jadi();
  const laci = new Rakit()
    .kotak([3.66, 2.52, 1.16], [0.76, 0.62, 0.16], W.hijauDaun)
    .tabung([3.86, 3, 1.32], 0.07, 0.03, W.oranye)
    .tabung([4.12, 3, 1.32], 0.07, 0.03, W.oranye)
    .jadi();
  grup.add(
    laci,
    taruh(tulisanKasir(), 3.24, 3.365, 0.56),
    taruh(
      layarKasir(k.laporan.jumlahTransaksi > 0 ? rupiahRingkas(k.laporan.labaBersih) : null),
      4.04,
      2.765,
      1.9,
    ),
  );
  let terbaru: Mesh | undefined;
  k.baris.slice(0, MAKS_BARIS_BUKU).forEach((t, i, semua) => {
    const urut = semua.length - 1 - i;
    const garis = new Mesh(
      new BoxGeometry(0.42, 0.02, 0.09).translate(0.21, 0, 0),
      t.tipe === 'masuk' ? BAHAN.masuk : BAHAN.keluar,
    );
    grup.add(taruh(garis, 2.2 + 0.66 * Math.floor(urut / 2), 2.76 + 0.24 * (urut % 2), 1.16));
    if (i === 0) terbaru = garis;
  });
  return {
    grup,
    reaksi: (p) => {
      laci.position.z = 0.4 * halus(Math.min(1, p * 4)) * (1 - halus(Math.max(0, p * 4 - 3)));
      terbaru?.scale.setX(Math.max(0.01, halus(Math.min(1, p * 2.4))));
    },
  };
}

export function papanCekin(k: Keadaan['cekin']): Benda {
  const grup = new Rakit()
    .kotak([0, 0.82, 0.92], [0.06, 2.6, 1.76], W.kayuTengah)
    .kotak([0.03, 0.91, 1.01], [0.06, 2.42, 1.58], W.hijau)
    .jadi();
  grup.add(taruh(judulPapan(), 0.1, 2.12, 2.4, HADAP_X));
  const kartu = deret(4).map((i) => {
    const m = kartuArea(k?.area[i]);
    grup.add(taruh(m, 0.11, 2.69 - 1.14 * (i % 2), 1.95 - 0.56 * Math.floor(i / 2), HADAP_X));
    return m;
  });
  return {
    grup,
    reaksi: (p) =>
      kartu.forEach((m, i) =>
        m.scale.setY(Math.max(0.02, halus(Math.min(1, Math.max(0, p * 3 - i * 0.45))))),
      ),
  };
}

export function etalase(k: Keadaan['ramein']): Benda {
  const r = new Rakit();
  r.kotak([0.5, 4.85, 0.15], [3.2, 0.9, 0.4], W.kayu);
  r.kotak([0.5, 4.85, 1.0], [3.2, 0.8, 0.04], W.kayuTengah);
  r.kotak([0.5, 4.85, 0.55], [3.2, 0.03, 1.02], W.putih);
  for (const i of deret(9))
    r.kotak(
      [0.68 + i * 0.33, 5.15, 1.04],
      [0.22, 0.22, i % 3 === 1 ? 0.28 : 0.2],
      [W.genteng, W.krem, W.hijauDaun][i % 3]!,
    );
  for (const i of deret(8))
    r.bola([0.8 + i * 0.37, 5.4, 0.66], [0.14, 0.14, 0.12], i % 2 ? W.genteng : W.kayu);
  r.kotak([0.42, 4.78, 1.57], [3.36, 1.04, 0.1], W.kayu);
  r.tabung([2.75, 5.2, 1.67], 0.25, 0.44, W.kaca).tabung([2.75, 5.2, 2.11], 0.27, 0.1, W.oranye);
  for (const y of [5.05, 5.45]) {
    r.tabung([3.32, y, 1.67], 0.1, 0.36, W.oranye, 0.14);
    r.garis([3.32, y, 2.02], [3.4, y - 0.02, 2.26]);
  }
  // Papan promosi lipat di trotoar
  r.prisma(
    [
      [6.72, 3.02, 0],
      [6.76, 3.02, 0],
      [7.14, 3.02, 1.38],
      [7.1, 3.02, 1.38],
    ],
    [0, 0.96, 0],
    W.kayuTua,
  );
  r.prisma(
    [
      [7.5, 3.02, 0],
      [7.54, 3.02, 0],
      [7.18, 3.02, 1.38],
      [7.14, 3.02, 1.38],
    ],
    [0, 0.96, 0],
    W.kayuTengah,
  );
  const grup = r.jadi();

  const kaca = new Mesh(new BoxGeometry(3.2, 1.02, 0.88), BAHAN.kaca);
  grup.add(taruh(kaca, 2.1, 5.31, 1.06));
  const promosi = taruh(papanPromosi(k.poster[0]), 7.372, 3.5, 0.76, HADAP_X);
  promosi.rotation.set(0, HADAP_X, 0);
  promosi.rotateX(-0.262);
  grup.add(promosi);
  const semua = k.poster.slice(0, MAKS_POSTER).map((p, i) => {
    const m = taruh(poster(p), 1.08 + i * 1.02, 5.775, 1.06);
    grup.add(m);
    return m;
  });
  return {
    grup,
    reaksi: (p) => {
      if (semua[0]) semua[0].position.y = 1.06 + 1.3 * (1 - halus(p));
    },
  };
}

export function rakBerkas(k: Keadaan['siapin']): Benda {
  const r = new Rakit();
  r.kotak([3.5, 0.05, 0.15], [2.45, 0.05, 2.3], W.kayuTua);
  r.kotak([3.5, 0.05, 0.15], [0.08, 0.6, 2.3], W.kayuTengah).kotak(
    [5.87, 0.05, 0.15],
    [0.08, 0.6, 2.3],
    W.kayuTengah,
  );
  for (const z of [0.15, 0.87, 1.61, 2.37]) r.kotak([3.5, 0.05, z], [2.45, 0.6, 0.08], W.kayu);
  const siap = Math.min(k.siap, MAKS_MAP);
  const map = (i: number) => {
    const x = 3.68 + (i % 5) * 0.42;
    const z = i < 5 ? 1.69 : 0.95;
    return new Rakit()
      .kotak([x, 0.16, z], [0.3, 0.42, 0.58], i % 2 ? '#9a82c0' : W.siapin)
      .kotak([x + 0.05, 0.58, z + 0.26], [0.2, 0.01, 0.18], W.krem)
      .jadi();
  };
  for (const i of deret(Math.min(k.diurus, MAKS_DIURUS)))
    r.kotak([3.72, 0.14, 0.23 + i * 0.12], [0.88, 0.46, 0.11], i % 2 ? W.krem : W.oranye);
  const grup = r.jadi();
  const isi = deret(siap).map(map);
  if (k.ringkasanUsaha)
    isi.unshift(
      new Rakit()
        .kotak([4.98, 0.18, 0.23], [0.64, 0.14, 0.52], W.hijau)
        .kotak([5.08, 0.32, 0.6], [0.44, 0.01, 0.05], W.krem)
        .kotak([5.08, 0.32, 0.48], [0.28, 0.01, 0.05], W.krem)
        .jadi(),
    );
  if (isi.length) grup.add(...isi);
  const baru = isi.at(-1);
  return {
    grup,
    reaksi: baru && ((p) => baru.position.set(0, 0.5 * (1 - halus(p)), 0.9 * (1 - halus(p)))),
  };
}

/** Papan nama di sudut depan atap, menghadap kamera awal. Cilin berdiri di atasnya. */
export function rangkaPapanNama(nama: string): Group {
  const grup = new Rakit()
    .kotak([-1.83, -0.08, 0], [3.66, 0.16, 1.12], W.oranye)
    .kotak([-1.73, 0.08, 0.11], [3.46, 0.02, 0.9], W.krem)
    .jadi();
  grup.add(taruh(papanNama(nama), 0, 0.11, 0.56));
  return taruh(grup, 1.6, 1.6, 3.68, Math.PI / 4);
}

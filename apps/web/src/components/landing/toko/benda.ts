/** Benda di toko, satu untuk tiap modul. Fungsi yang sama dipakai semua benda: merakit lalu menaruh. */
import { Group, Matrix4, Mesh, MeshLambertMaterial, BoxGeometry, TorusGeometry } from 'three';
import { gelas, geserWarna } from './bangunan.js';
import {
  labelBeras,
  layarKasir,
  papanCekin,
  papanGerobak,
  papanJalan,
  papanKasir,
  papanNama,
  papanPromosi,
  poster,
  taruh,
} from './papan.js';
import type { Rakit } from './rakit.js';
import { deret, WARNA as W } from './tata.js';

const HADAP_X = Math.PI / 2;

/** Catetin: meja kasir dengan buku kas terbuka. */
function mejaKasir(r: Rakit) {
  r.kotak([1.98, 2.46, 0.15], [2.54, 0.85, 0.12], W.kayuTua);
  r.kotak([1.92, 2.4, 0.25], [2.66, 0.94, 0.8], W.kayuTengah);
  for (const i of deret(6)) r.kotak([1.95 + i * 0.436, 3.3, 0.3], [0.42, 0.07, 0.7], W.kayu, 0.02);
  for (const i of deret(2)) r.kotak([4.55, 2.43 + i * 0.45, 0.3], [0.06, 0.43, 0.7], W.kayu, 0.02);
  r.kotak([1.82, 2.3, 1.03], [2.9, 1.16, 0.11], W.kayu, 0.045);
  // Buku kas: baris hijau uang masuk, oranye uang keluar
  r.kotak([2.02, 2.5, 1.14], [1.24, 0.8, 0.03], W.hijau, 0.01);
  for (const x of [2.06, 2.66]) {
    r.kotak([x, 2.54, 1.16], [0.56, 0.72, 0.05], W.putih, 0.02);
    for (const i of deret(4))
      r.kotak(
        [x + 0.07, 2.64 + i * 0.14, 1.205],
        [i === 3 ? 0.26 : 0.4, 0.045, 0.012],
        x > 2.5 && i % 2 ? W.oranye : W.hijauDaun,
        0.004,
      );
  }
  r.kotak([3.32, 2.62, 1.15], [0.04, 0.52, 0.04], W.oranye, 0.015);
  // Mesin kasir
  r.kotak([3.6, 2.46, 1.14], [0.92, 0.78, 0.2], W.hijau);
  r.kotak([3.68, 3.22, 1.18], [0.76, 0.04, 0.12], W.hijauAtap, 0.02);
  r.kotak([3.95, 3.25, 1.23], [0.22, 0.03, 0.03], W.krem, 0.01);
  r.kotak([3.64, 2.5, 1.34], [0.84, 0.66, 0.16], W.hijauAtap, 0.04);
  for (const i of deret(9))
    r.kotak(
      [3.76 + (i % 3) * 0.22, 2.78 + Math.floor(i / 3) * 0.12, 1.49],
      [0.16, 0.08, 0.04],
      i === 8 ? W.oranye : W.krem,
      0.015,
    );
  r.kotak([3.74, 2.5, 1.5], [0.64, 0.18, 0.4], W.krem, 0.04);
  return [taruh(papanKasir(), 3.25, 3.375, 0.66), taruh(layarKasir(), 4.06, 2.69, 1.74)];
}

/** Cekin: papan kondisi usaha di dinding kiri. */
function papanKondisi(r: Rakit) {
  r.kotak([0.05, 0.86, 1.16], [0.09, 2.6, 1.76], W.kayu);
  return [taruh(papanCekin(), 0.15, 2.16, 2.04, HADAP_X)];
}

/** Ramein: etalase dengan poster, dan papan promosi di trotoar. */
function etalase(r: Rakit) {
  r.kotak([0.5, 4.85, 0.15], [3.2, 0.92, 0.42], W.kayu);
  for (const x of [0.5, 3.62]) r.kotak([x, 4.85, 0.5], [0.08, 0.92, 1.1], W.kayu, 0.02);
  r.kotak([0.55, 4.85, 0.55], [3.1, 0.05, 1.02], W.putih, 0.01);
  r.kotak([0.55, 4.9, 1.02], [3.1, 0.7, 0.05], W.putih, 0.015);
  // Kue dan jajanan
  for (const i of deret(8)) {
    const x = 0.78 + i * 0.38;
    r.bola([x, 5.4, 0.68], [0.15, 0.15, 0.13], i % 2 ? W.oranyeTua : W.kayu);
    r.kotak(
      [x - 0.12, 5.16, 1.07],
      [0.25, 0.24, i % 3 === 1 ? 0.32 : 0.23],
      [W.oranye, W.krem, W.hijauDaun][i % 3]!,
      0.03,
    );
  }
  r.kotak([0.42, 4.76, 1.57], [3.38, 1.08, 0.1], W.kayu, 0.04);
  // Stoples kerupuk, stoples teh, dan dua gelas
  for (const [x, y, isi] of [
    [1.9, 5.16, W.kremTua],
    [2.55, 5.12, W.oranye],
  ] as const) {
    r.tabung([x, y, 1.67], 0.24, 0.42, isi);
    r.tabung([x, y, 2.08], 0.25, 0.1, W.hijau);
  }
  gelas(r, [3.12, 5.3, 1.67]);
  gelas(r, [3.44, 5.1, 1.67]);

  // Papan promosi lipat
  for (const [bawah, atas] of [
    [6.7, 7.06],
    [7.48, 7.12],
  ] as const)
    r.prisma(
      [
        [bawah, 3.02, 0.02],
        [bawah + 0.06, 3.02, 0.02],
        [atas + 0.06, 3.02, 1.42],
        [atas, 3.02, 1.42],
      ],
      [0, 0.98, 0],
      W.kayu,
    );
  const promosi = taruh(papanPromosi(), 7.37, 3.51, 0.74, HADAP_X);
  promosi.rotateX(-0.252);
  return [taruh(poster(), 1.06, 5.79, 1.05), promosi];
}

/** Siapin: rak berkas, dengan map ungu di dua tingkat teratas. */
function rakBerkas(r: Rakit) {
  r.kotak([3.5, 0.06, 0.15], [2.46, 0.06, 2.32], W.kayuTua);
  for (const x of [3.46, 5.9]) r.kotak([x, 0.06, 0.15], [0.09, 0.66, 2.4], W.kayuTengah);
  for (const z of [0.15, 0.9, 1.66]) r.kotak([3.5, 0.06, z], [2.46, 0.64, 0.08], W.kayu, 0.02);
  r.kotak([3.4, 0.04, 2.48], [2.66, 0.74, 0.1], W.kayu, 0.04);
  for (const i of deret(6)) {
    r.kotak([3.66 + i * 0.235, 0.18, 1.74], [0.2, 0.46, 0.6], i % 2 ? W.siapinMuda : W.siapin);
    r.kotak([3.7 + i * 0.235, 0.63, 2.0], [0.12, 0.02, 0.2], W.krem, 0.008);
  }
  r.kotak([5.18, 0.16, 1.74], [0.6, 0.48, 0.34], W.krem);
  r.kotak([5.36, 0.63, 1.88], [0.24, 0.02, 0.08], W.kayuTua, 0.008);
  for (const i of deret(3))
    r.kotak([5.2 + i * 0.2, 0.18, 0.98], [0.17, 0.46, 0.56], i % 2 ? W.siapin : W.siapinMuda);
  r.kotak([3.68, 0.16, 0.98], [0.66, 0.46, 0.36], W.oranye);
  r.kotak([3.9, 0.61, 1.12], [0.22, 0.02, 0.08], W.krem, 0.008);
  r.tabung([4.7, 0.38, 0.98], 0.2, 0.36, W.hijauMuda).tabung(
    [4.7, 0.38, 1.34],
    0.21,
    0.08,
    W.hijau,
  );
  r.kotak([3.68, 0.14, 0.23], [0.94, 0.5, 0.5], W.kayuTengah);
  r.kotak([4.76, 0.14, 0.23], [0.98, 0.5, 0.42], W.kremTua);
  // Tanaman kecil di atas rak
  r.tabung([5.55, 0.4, 2.58], 0.15, 0.24, W.putih, 0.18);
  for (const i of deret(6))
    r.daun([5.55, 0.4, 2.76], i * 1.05, i % 2 ? 0.75 : 0.3, 0.24, W.hijauDaun);
}

/** Barang khas warung: karung beras, tabung gas melon, galon, renceng saset, bangku, kalender. */
function barangWarung(r: Rakit) {
  r.kotak([0.24, 1.72, 0.15], [0.72, 0.98, 0.42], W.kremTua, 0.17);
  r.kotak([0.26, 1.78, 0.55], [0.68, 0.92, 0.38], W.krem, 0.17);
  // Tabung gas 3 kg
  r.bubut(
    [0.56, 1.24, 0.15],
    [
      [0, 0],
      [0.16, 0],
      [0.17, 0.05],
      [0.27, 0.1],
      [0.3, 0.24],
      [0.27, 0.42],
      [0.12, 0.5],
      [0.11, 0.52],
      [0.19, 0.53],
      [0.19, 0.68],
      [0.16, 0.68],
      [0.15, 0.56],
      [0, 0.56],
    ],
    W.hijauDaun,
  );
  // Galon air
  r.bubut(
    [2.98, 0.45, 0.15],
    [
      [0, 0],
      [0.27, 0],
      [0.29, 0.04],
      [0.29, 0.3],
      [0.27, 0.33],
      [0.29, 0.36],
      [0.29, 0.62],
      [0.12, 0.74],
      [0.1, 0.84],
      [0, 0.85],
    ],
    '#b7d8d3',
  );
  r.tabung([2.98, 0.45, 0.97], 0.11, 0.07, W.oranye);
  // Renceng saset di antara papan dan pintu
  r.kotak([0.08, 3.46, 2.62], [0.06, 0.42, 0.05], W.kayuTua, 0.015);
  for (const i of deret(3))
    for (const j of deret(6))
      r.kotak(
        [0.09, 3.48 + i * 0.135, 2.42 - j * 0.2],
        [0.05, 0.115, 0.18],
        [W.oranye, W.hijauDaun, W.krem][(i + (j > 2 ? 1 : 0)) % 3]!,
        0.012,
      );
  // Kalender dinding
  r.kotak([2.82, 0.03, 1.66], [0.5, 0.04, 0.66], W.krem, 0.01);
  r.kotak([2.82, 0.05, 2.16], [0.5, 0.04, 0.18], W.oranye, 0.01);
  for (const i of deret(12))
    r.kotak(
      [2.875 + (i % 4) * 0.105, 0.075, 2.02 - Math.floor(i / 4) * 0.13],
      [0.07, 0.01, 0.07],
      i === 6 ? W.oranye : W.hijauDaun,
      0.003,
    );
  // Bangku plastik
  for (const [x, y, warna] of [
    [5.62, 3.42, W.oranye],
    [5.3, 4.42, W.hijauDaun],
  ] as const) {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const)
      r.prisma(
        [
          [x + a * 0.2, y + b * 0.2, 0.68],
          [x + a * 0.11, y + b * 0.2, 0.68],
          [x + a * 0.11, y + b * 0.11, 0.68],
          [x + a * 0.2, y + b * 0.11, 0.68],
        ],
        [a * 0.09, b * 0.09, -0.53],
        geserWarna(warna, -0.08),
      );
    r.lempeng([x - 0.29, y - 0.29, 0.64], [0.58, 0.58, 0.11], warna, 0.12);
  }
}

/** Kucing tidur di atas keset. Ekornya terpisah supaya bisa bergerak. */
function kucing(buat: () => Rakit) {
  const garis = geserWarna(W.oranye, -0.22);
  const r = buat()
    .bubut(
      [0, 0, 0],
      [
        [0.62, 0],
        [0.64, 0.03],
        [0.6, 0.06],
        [0, 0.06],
      ],
      W.hijauMuda,
      30,
    )
    .bola([0.06, 0, 0.26], [0.44, 0.3, 0.23], W.oranye)
    .bola([-0.36, 0.13, 0.28], [0.22, 0.21, 0.19], W.oranye)
    .bola([-0.4, 0.3, 0.22], [0.1, 0.07, 0.07], W.krem)
    .bola([-0.18, 0.27, 0.12], [0.16, 0.08, 0.07], W.krem);
  for (const x of [0, 0.18, 0.34]) r.bola([x, 0, 0.29], [0.035, 0.27, 0.215], garis);
  for (const d of [-0.11, 0.11])
    r.prisma(
      [
        [-0.37 + d - 0.07, 0.1, 0.4],
        [-0.37 + d + 0.07, 0.1, 0.4],
        [-0.37 + d, 0.1, 0.56],
      ],
      [0, 0.05, 0],
      W.oranye,
    );
  const badan = r.jadi();
  const ekor = buat()
    .bentuk(
      new TorusGeometry(0.2, 0.06, 10, 18, Math.PI * 1.1),
      W.oranye,
      new Matrix4().makeRotationX(-HADAP_X),
    )
    .jadi();
  ekor.position.set(0.44, 0.15, 0.1);
  badan.add(ekor);
  return { badan, ekor };
}

/** Papan nama di sudut depan atap, menghadap kamera awal. */
function papanToko(buat: () => Rakit) {
  const grup = buat()
    .kotak([-1.9, -0.1, 0], [3.8, 0.2, 1.22], W.oranye, 0.06)
    .kotak([-1.8, 0.05, 0.1], [3.6, 0.07, 1.02], W.krem, 0.03)
    .jadi();
  grup.add(taruh(papanNama(), 0, 0.125, 0.61));
  return taruh(grup, 1.62, 1.62, 3.72, Math.PI / 4);
}

export function semuaBenda(r: Rakit, buat: () => Rakit) {
  const tulisan = [
    ...mejaKasir(r),
    ...papanKondisi(r),
    ...etalase(r),
    taruh(papanJalan(), 7.405, 1.2, 2.23, HADAP_X),
    taruh(papanGerobak(), -0.27, 7.045, 0.62),
    taruh(labelBeras(), 0.95, 2.24, 0.74, HADAP_X),
  ];
  rakBerkas(r);
  barangWarung(r);

  const kaca = new Mesh(
    new BoxGeometry(3.06, 1, 0.86),
    new MeshLambertMaterial({ color: W.kaca, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  const meong = kucing(buat);
  const grup = new Group();
  grup.add(
    ...tulisan,
    taruh(kaca, 2.1, 5.33, 1.06),
    papanToko(buat),
    taruh(meong.badan, 4.9, 5.35, 0.15, 0.5),
  );
  return { grup, ekor: meong.ekor };
}

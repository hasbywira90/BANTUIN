/** Bangunan, jalan, dan lingkungannya. Tidak bergerak, jadi semuanya satu mesh. */
import { Matrix4, TorusGeometry } from 'three';
import type { Rakit } from './rakit.js';
import { deret, WARNA as W, type Titik } from './tata.js';

/** Bilangan acak tetap, supaya gentengnya beragam tetapi sama setiap kali dibuka. */
const acak = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** Warna yang digeser ke terang (`k` > 0) atau gelap. */
export function geserWarna(warna: string, k: number) {
  const n = parseInt(warna.slice(1), 16);
  const jadi = [n >> 16, (n >> 8) & 255, n & 255].map((s) =>
    Math.round(Math.min(255, Math.max(0, s * (1 + k)))),
  );
  return `#${jadi.map((s) => s.toString(16).padStart(2, '0')).join('')}`;
}

const LEBAR_GENTENG = 0.36;
const BARIS_GENTENG = 6;

/**
 * Genteng lengkung satu lereng, baris demi baris. `di(u, s, naik)`: `u` sepanjang bubungan, `s` 0–1
 * ke bawah, `naik` tinggi di atas papan atap. Lembah atap memotong lereng di u = 1,75 s.
 */
function genteng(r: Rakit, panjang: number, di: (u: number, s: number, naik: number) => Titik) {
  const n = Math.round(panjang / LEBAR_GENTENG);
  const w = panjang / n;
  for (const b of deret(BARIS_GENTENG))
    for (const i of deret(n)) {
      const [s0, s1] = [b / BARIS_GENTENG, (b + 1.12) / BARIS_GENTENG];
      if ((i + 1) * w < 1.75 * s0) continue;
      const kolom = deret(7).map((k) => k / 6);
      const baris = (s: number, naik: number) =>
        kolom.map((k) =>
          di(
            Math.max((i + 0.03 + k * 0.94) * w, 1.75 * Math.min(s, 1)),
            s,
            naik + 0.075 * Math.sin(k * Math.PI),
          ),
        );
      const warna = geserWarna(W.hijauAtap, (acak(b * 41 + i * 7 + panjang) - 0.5) * 0.16);
      const ujung = baris(s1, 0.075);
      r.jala([baris(s0, 0.02), baris((s0 + s1) / 2, 0.05), ujung], warna, [0, 0, 1]);
      r.jala(
        [ujung, baris(s1, -0.02)],
        geserWarna(warna, -0.12),
        di(0, 1, 0).map((t, k) => t - di(0, 0, 0)[k]!) as unknown as Titik,
      );
    }
}

function pot(r: Rakit, x: number, y: number, s = 1, warna: string = W.oranye) {
  r.bubut(
    [x, y, 0.15],
    [
      [0, 0],
      [0.15, 0],
      [0.17, 0.02],
      [0.22, 0.32],
      [0.25, 0.33],
      [0.26, 0.42],
      [0.22, 0.43],
      [0.2, 0.38],
      [0, 0.38],
    ].map(([a, b]) => [a! * s, b! * s] as const),
    warna,
  );
  for (const i of deret(9)) {
    const dalam = i % 3 === 0;
    r.daun(
      [x, y, 0.15 + 0.38 * s],
      i * 0.72 + 0.3,
      dalam ? 0.25 : 0.85,
      (dalam ? 0.42 : 0.36) * s,
      dalam ? '#74b296' : W.hijauDaun,
    );
  }
}

function pohon(r: Rakit, x: number, y: number, s = 1) {
  r.bubut(
    [x, y, 0],
    [
      [0, 0],
      [0.2 * s, 0],
      [0.13 * s, 0.3 * s],
      [0.1 * s, 1.9 * s],
      [0, 1.95 * s],
    ],
    W.kayuTua,
    12,
  );
  for (const [dx, dy, z, j, k] of [
    [0, 0, 2.55, 0.74, 0],
    [0.5, -0.25, 2.2, 0.54, -0.05],
    [-0.42, 0.36, 2.15, 0.56, -0.07],
    [0.12, 0.44, 2.0, 0.44, -0.1],
    [0.2, -0.05, 3.05, 0.46, 0.08],
  ] as const)
    r.bola(
      [x + dx * s, y + dy * s, z * s],
      [j * s, j * s, j * 0.9 * s],
      geserWarna(W.hijauDaun, k),
    );
}

/** Kanopi bergaris: kain sedikit melengkung, ujungnya bergelombang. */
export function kanopi(r: Rakit, a: Titik, b: Titik, keluar: Titik, n: number, rumbai = 0.2) {
  const di = (t: number, s: number, turun = 0): Titik => [
    a[0] + (b[0] - a[0]) * t + keluar[0] * s,
    a[1] + (b[1] - a[1]) * t + keluar[1] * s,
    a[2] + keluar[2] * s - 0.05 * Math.sin(s * Math.PI) - turun,
  ];
  const hadap: Titik = [keluar[0], keluar[1], 1];
  const depan: Titik = [keluar[0], keluar[1], 0.1];
  for (const i of deret(n)) {
    const warna = i % 2 ? W.putih : W.oranye;
    r.jala(
      deret(4).map((k) => [di(i / n, k / 3), di((i + 1) / n, k / 3)]),
      warna,
      hadap,
    );
    // Rumbai setengah lingkaran di ujung tiap garis
    r.jala(
      deret(4).map((k) =>
        deret(9).map((j) => {
          const t = j / 8;
          const lebar = Math.sqrt(1 - (2 * t - 1) ** 2);
          return di((i + t) / n, 1, (k / 3) * rumbai * (0.45 + 0.55 * lebar));
        }),
      ),
      geserWarna(warna, -0.04),
      depan,
    );
  }
}

export function bangunan(r: Rakit) {
  // Tanah: alas tebal, trotoar, dan ubin jalan di dua sisi depan
  r.lempeng([-1.78, -1.78, -0.52], [9.56, 9.16, 0.32], W.batu, 0.98, 2);
  r.lempeng([-1.7, -1.7, -0.22], [9.4, 9, 0.2], W.pasir, 0.9, 1.9);
  const ubin = (x: number, y: number, i: number, dalam = 0.6) =>
    r.kotak(
      [x + 0.02, y + 0.02, -0.06],
      [0.6, dalam, 0.075],
      geserWarna(W.pasir, (acak(i + 3) - 0.5) * 0.07 + 0.02),
      0.025,
    );
  for (const i of deret(11)) {
    ubin(6.42, -1.0 + i * 0.64, i);
    ubin(7.04, -1.0 + i * 0.64, i + 20);
    ubin(-0.98 + i * 0.64, 6.24, i + 40, 0.46);
    ubin(-0.98 + i * 0.64, 6.74, i + 60, 0.46);
  }

  // Dua sayap bangunan yang bertemu di sudut
  r.prisma(
    [
      [6.4, -1.5, 0],
      [6.4, 0, 0],
      [6.4, 0, 3.35],
      [6.4, -1.5, 4.3],
    ],
    [-7.9, 0, 0],
    W.dinding,
  );
  r.prisma(
    [
      [-1.5, 6.2, 0],
      [0, 6.2, 0],
      [0, 6.2, 3.35],
      [-1.5, 6.2, 4.3],
    ],
    [0, -7.7, 0],
    W.dinding,
  );

  // Teras berubin
  r.kotak([-0.02, -0.02, 0], [6.48, 6.28, 0.12], W.batu, 0.03);
  for (const i of deret(8))
    for (const j of deret(8))
      r.kotak(
        [i * 0.8 + 0.012, j * 0.775 + 0.012, 0.08],
        [0.776, 0.751, 0.07],
        (i + j) % 2 ? W.kremTua : W.krem,
        0.02,
      );
  r.lempeng([0.2, 3.98, 0.15], [0.66, 1.4, 0.035], W.oranyeTua, 0.08);

  // Papan kayu hijau di kaki dinding
  for (const i of deret(16)) {
    r.kotak([i * 0.4 + 0.012, 0, 0.15], [0.376, 0.06, 0.9], W.hijauMuda, 0.02);
    if (i < 15) r.kotak([0, i * 0.413 + 0.012, 0.15], [0.06, 0.389, 0.9], W.hijauMuda, 0.02);
  }
  r.kotak([0, 0, 1.03], [6.4, 0.1, 0.08], W.putih, 0.025);
  r.kotak([0, 0, 1.03], [0.1, 6.2, 0.08], W.putih, 0.025);

  // Jendela dinding kanan, pintu dinding kiri, jendela samping
  r.kotak([0.56, 0, 1.2], [2.08, 0.1, 1.28], W.hijau);
  for (const x of [0.7, 1.64])
    r.kotak([x, 0.03, 1.33], [0.86, 0.09, 1.02], W.kaca, 0.02).kotak(
      [x + 0.4, 0.06, 1.33],
      [0.05, 0.09, 1.02],
      W.hijau,
      0.015,
    );
  r.kotak([0.46, 0, 1.08], [2.28, 0.26, 0.12], W.kayu);
  r.kotak([0, 4.06, 0.15], [0.1, 1.4, 2.28], W.kayuTengah);
  r.kotak([0.03, 4.2, 0.15], [0.1, 1.12, 2.1], W.hijau);
  r.kotak([0.08, 4.36, 1.25], [0.08, 0.8, 0.8], W.kaca, 0.02);
  r.kotak([0.08, 4.36, 0.35], [0.08, 0.8, 0.7], W.hijauAtap, 0.03);
  r.bola([0.2, 4.36, 1.12], [0.055, 0.055, 0.055], W.oranye);
  kanopi(r, [0.02, 5.64, 2.84], [0.02, 3.92, 2.84], [0.66, 0, -0.32], 6);
  r.kotak([6.38, -1.12, 1.8], [0.08, 0.76, 0.96], W.hijau);
  r.kotak([6.41, -1.04, 1.88], [0.08, 0.6, 0.8], W.kaca, 0.02);

  // Umbul-umbul di bawah atap
  const kain = [W.oranye, W.krem, W.hijauDaun];
  for (const i of deret(14)) {
    const u = 0.36 + i * 0.43;
    const z = 3.2 - 0.05 * Math.sin(((i % 7) / 6) * Math.PI);
    r.prisma(
      [
        [u, 0.1, z],
        [u + 0.3, 0.1, z],
        [u + 0.15, 0.1, z - 0.32],
      ],
      [0, 0.02, 0],
      kain[i % 3]!,
    );
    if (i < 13)
      r.prisma(
        [
          [0.1, u, z],
          [0.1, u + 0.3, z],
          [0.1, u + 0.15, z - 0.32],
        ],
        [0.02, 0, 0],
        kain[i % 3]!,
      );
  }

  // Atap dua lereng: papan, genteng, bubungan, dan lisplang
  const kanan = (u: number, s: number, naik: number): Titik => [
    -1.5 + u,
    -1.5 + 1.75 * s + naik * 0.5,
    4.42 - s + naik * 0.87,
  ];
  const kiri = (u: number, s: number, naik: number): Titik => {
    const [a, b, z] = kanan(u, s, naik);
    return [b, a, z];
  };
  for (const [di, u] of [
    [kanan, 8.14],
    [kiri, 7.94],
  ] as const) {
    r.prisma([di(0, 0, 0), di(u, 0, 0), di(u, 1, 0), di(1.75, 1, 0)], [0, 0, -0.12], W.hijau);
    genteng(r, u, di);
  }
  // Bubungan dari genteng kerpus yang berderet
  for (const i of deret(19)) {
    const [u, warna] = [-1.62 + i * 0.437, geserWarna(W.hijau, (i % 2) * 0.14)];
    r.kotak([u, -1.68, 4.34], [0.46, 0.34, 0.2], warna, 0.08);
    if (i > 0 && i < 19) r.kotak([-1.68, u, 4.34], [0.34, 0.46, 0.2], warna, 0.08);
  }
  r.kotak([-1.74, -1.74, 4.33], [0.58, 0.58, 0.24], W.hijau, 0.09); // penutup di pertemuannya
  r.kotak([0.2, 0.22, 3.2], [6.46, 0.08, 0.17], W.putih, 0.025);
  r.kotak([0.22, 0.2, 3.2], [0.08, 6.26, 0.17], W.putih, 0.025);
  // Balok penyangga papan nama
  for (const g of [-0.9, 0.9])
    r.prisma(
      [
        [0.1 + g * 0.7, 0.24 - g * 0.7, 3.5],
        [0.24 + g * 0.7, 0.1 - g * 0.7, 3.5],
        [1.58 + g * 0.7, 1.44 - g * 0.7, 4.0],
        [1.44 + g * 0.7, 1.58 - g * 0.7, 4.0],
      ],
      [0, 0, 0.14],
      W.kayuTua,
    );

  pohon(r, 7.0, -1.05, 1.05);
  pohon(r, -1.05, 6.72, 0.72);
  pot(r, 6.06, 2.05, 1.05);
  pot(r, 0.42, 3.62);
  pot(r, 4.2, 5.86, 0.95);

  // Tiang nama jalan
  r.tabung([7.32, 1.2, 0], 0.055, 2.5, W.hijau, 0.05, 12);
  r.bola([7.32, 1.2, 2.53], [0.08, 0.08, 0.08], W.oranye);
  r.kotak([7.35, 0.42, 1.98], [0.05, 1.56, 0.5], W.hijau, 0.02);
}

export function gerobak(r: Rakit) {
  r.kotak([-0.98, 6.4, 0.36], [1.42, 0.62, 0.5], W.krem);
  for (const i of deret(6))
    r.kotak([-0.95 + i * 0.228, 7.0, 0.4], [0.2, 0.04, 0.42], W.kremTua, 0.015);
  r.kotak([-1.06, 6.34, 0.84], [1.58, 0.74, 0.07], W.kayu, 0.025);
  for (const x of [-0.66, 0.12]) {
    const roda = new Matrix4().makeTranslation(x, 0.28, 7.08);
    r.bentuk(new TorusGeometry(0.23, 0.045, 10, 26), W.kayuTua, roda);
    r.bola([x, 7.08, 0.28], [0.06, 0.05, 0.06], W.oranye);
    for (const a of deret(4))
      r.bentuk(
        new TorusGeometry(0.115, 0.012, 5, 4),
        W.kayuTengah,
        roda.clone().multiply(new Matrix4().makeRotationZ((a * Math.PI) / 8)),
      );
  }
  for (const [x, y] of [
    [-0.98, 6.42],
    [0.38, 6.42],
    [-0.98, 6.98],
    [0.38, 6.98],
  ] as const)
    r.kotak([x, y, 0.9], [0.06, 0.06, 1.06], W.kayuTengah, 0.02);
  kanopi(r, [-1.16, 6.3, 2.06], [0.6, 6.3, 2.06], [0, 0.86, -0.26], 7, 0.18);
  // Stoples teh dan dua gelas
  r.tabung([-0.62, 6.66, 0.91], 0.15, 0.34, W.oranye).tabung(
    [-0.62, 6.66, 1.25],
    0.17,
    0.08,
    W.krem,
  );
  gelas(r, [-0.2, 6.72, 0.91]);
  gelas(r, [0.08, 6.66, 0.91]);
}

/** Es teh: gelas bening yang isinya oranye, dengan sedotan. */
export function gelas(r: Rakit, [x, y, z]: Titik) {
  r.tabung([x, y, z], 0.08, 0.24, W.oranye, 0.11, 16);
  r.bubut(
    [x, y, z + 0.235],
    [
      [0.105, 0],
      [0.118, 0.05],
      [0.1, 0.055],
      [0.095, 0.01],
      [0, 0.01],
    ],
    W.krem,
    16,
  );
  r.prisma(
    [
      [x, y, z + 0.2],
      [x + 0.03, y, z + 0.2],
      [x + 0.1, y - 0.03, z + 0.48],
      [x + 0.07, y - 0.03, z + 0.48],
    ],
    [0, 0.03, 0],
    W.hijau,
  );
}

/** Bagian toko yang tidak berubah: tanah, bangunan, dan lingkungannya. Ukurannya sama dengan 2.5D. */
import { Group, Matrix4, TorusGeometry } from 'three';
import { WARNA as W, type Titik } from '../inti/tata.js';
import { Rakit } from './rakit.js';

const deret = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Sudut lempeng tanah yang dibulatkan. */
function alasBulat(x: number, y: number, X: number, Y: number, r: number): Titik[] {
  const pusat = [
    [X - r, Y - r, 0],
    [x + r, Y - r, 1],
    [x + r, y + r, 2],
    [X - r, y + r, 3],
  ] as const;
  return pusat.flatMap(([cx, cy, k]) =>
    deret(7).map((i): Titik => {
      const a = ((k + i / 6) * Math.PI) / 2;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), 0];
    }),
  );
}

/** Garis lengkung genteng di atas satu lereng. `di(u, s)`: u sepanjang bubungan, s 0–1 ke bawah. */
function genteng(r: Rakit, panjang: number, di: (u: number, s: number) => Titik, awal: number) {
  const n = Math.round(panjang * 3);
  for (const b of deret(5)) {
    const s = (b + 1) / 5;
    const mulai = awal * s;
    const titik: Titik[] = [];
    for (let i = 0; i <= n * 4; i++) {
      const u = (i / (n * 4)) * panjang;
      if (u < mulai) continue;
      titik.push(di(u, Math.min(1, s - 0.035 + 0.035 * Math.abs(Math.sin((i / 4) * Math.PI)))));
    }
    r.garis(...titik);
  }
}

function pot(r: Rakit, x: number, y: number, s = 1) {
  r.tabung([x, y, 0.15], 0.17 * s, 0.42 * s, W.oranye, 0.24 * s);
  for (const i of deret(7)) {
    const rebah = i % 2 ? 0.95 : 0.4;
    const panjang = (i % 2 ? 0.34 : 0.4) * s;
    r.daun([x, y, 0.15 + 0.4 * s], i * 0.9 + 0.3, rebah, panjang, i % 2 ? W.hijauDaun : '#6aa88c');
  }
}

function pohon(r: Rakit, x: number, y: number, s = 1) {
  r.tabung([x, y, 0], 0.13, 1.9, W.kayuTua, 0.08);
  for (const [dx, dy, z, j] of [
    [0, 0, 2.5, 0.72],
    [0.42, -0.2, 2.15, 0.52],
    [-0.35, 0.35, 2.2, 0.55],
  ] as const)
    r.bola([x + dx * s, y + dy * s, z], [j * s, j * s, j * 0.92 * s], W.hijauDaun);
}

/** Lembar kanopi bergaris dari tepi dinding `a`→`b`, menjorok `keluar`. */
function kanopi(r: Rakit, a: Titik, b: Titik, keluar: Titik, n: number) {
  const di = (t: number): Titik => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]];
  for (const i of deret(n)) {
    const [p, q] = [di(i / n), di((i + 1) / n)];
    const tepi = (t: Titik): Titik => [t[0] + keluar[0], t[1] + keluar[1], t[2] + keluar[2]];
    r.prisma([p, q, tepi(q), tepi(p)], [0, 0, -0.05], i % 2 ? W.putih : W.oranye);
    const [u, w] = [tepi(q), tepi(p)];
    r.prisma(
      [w, u, [u[0], u[1], u[2] - 0.2], [w[0], w[1], w[2] - 0.2]],
      [0.02, 0.02, 0],
      i % 2 ? W.putih : W.oranye,
    );
  }
}

export function bangunan(): Group {
  const r = new Rakit();
  r.prisma(alasBulat(-1.7, -1.7, 7.7, 7.3, 0.9), [0, 0, -0.34], W.pasir, false);
  for (const i of deret(7))
    r.garis([6.4, i, 0.005], [7.7, i, 0.005]).garis([i, 6.2, 0.005], [i, 7.3, 0.005]);

  // Dua sayap bangunan yang bertemu di sudut
  r.prisma(
    [
      [6.4, -1.5, 0],
      [6.4, 0, 0],
      [6.4, 0, 3.35],
      [6.4, -1.5, 4.3],
    ],
    [-7.9, 0, 0],
    '#fffaf0',
  );
  r.prisma(
    [
      [-1.5, 6.2, 0],
      [0, 6.2, 0],
      [0, 6.2, 3.35],
      [-1.5, 6.2, 4.3],
    ],
    [0, -7.7, 0],
    '#fffaf0',
  );

  // Teras dan ubinnya
  r.kotak([0, 0, 0], [6.4, 6.2, 0.15], W.krem);
  for (const i of deret(8))
    for (const j of deret(8))
      if ((i + j) % 2)
        r.prisma(
          [
            [i * 0.8, j * 0.775, 0.156],
            [(i + 1) * 0.8, j * 0.775, 0.156],
            [(i + 1) * 0.8, (j + 1) * 0.775, 0.156],
            [i * 0.8, (j + 1) * 0.775, 0.156],
          ],
          [0, 0, -0.002],
          W.kremTua,
        );
  r.kotak([0.16, 3.92, 0.15], [0.68, 1.44, 0.03], W.oranye);

  // Papan kayu hijau di kaki dinding
  r.kotak([0, 0, 0.15], [6.4, 0.04, 0.9], W.hijauMuda).kotak(
    [0, 0, 0.15],
    [0.04, 6.2, 0.9],
    W.hijauMuda,
  );
  for (const i of deret(15))
    r.garis([(i + 1) * 0.4, 0.045, 0.15], [(i + 1) * 0.4, 0.045, 1.05]).garis(
      [0.045, (i + 1) * 0.4, 0.15],
      [0.045, (i + 1) * 0.4, 1.05],
    );

  // Jendela dinding kanan, pintu dinding kiri, jendela samping
  r.kotak([0.6, 0, 1.18], [2, 0.08, 1.2], W.hijau);
  r.kotak([0.74, 0.02, 1.32], [0.8, 0.08, 0.92], W.kaca).kotak(
    [1.66, 0.02, 1.32],
    [0.8, 0.08, 0.92],
    W.kaca,
  );
  r.kotak([0.52, 0, 1.06], [2.16, 0.18, 0.12], W.kayu);
  r.kotak([0, 4.1, 0.15], [0.08, 1.32, 2.22], W.kayuTengah);
  r.kotak([0.02, 4.22, 0.15], [0.08, 1.08, 2.08], W.hijau).kotak(
    [0.04, 4.36, 1.25],
    [0.08, 0.8, 0.75],
    W.kaca,
  );
  r.bola([0.14, 4.34, 1.1], [0.05, 0.05, 0.05], W.oranye);
  kanopi(r, [0, 5.6, 2.8], [0, 3.98, 2.8], [0.56, 0, -0.28], 6);
  r.kotak([6.4, -1.08, 1.85], [0.04, 0.64, 0.84], W.kaca);
  r.garis([6.45, -0.76, 1.85], [6.45, -0.76, 2.69]).garis([6.45, -1.08, 2.27], [6.45, -0.44, 2.27]);

  // Pita segitiga di bawah atap
  const pita = [W.oranye, W.krem, W.hijauDaun];
  for (const i of deret(14)) {
    const u = 0.3 + i * 0.43;
    r.prisma(
      [
        [u, 0.06, 3.2],
        [u + 0.32, 0.06, 3.2],
        [u + 0.16, 0.06, 2.92],
      ],
      [0, 0.01, 0],
      pita[i % 3]!,
    );
    r.prisma(
      [
        [0.06, u, 3.2],
        [0.06, u + 0.32, 3.2],
        [0.06, u + 0.16, 2.92],
      ],
      [0.01, 0, 0],
      pita[i % 3]!,
    );
  }

  // Atap dua lereng
  const lereng = (u: number, s: number): Titik => [-1.5 + u, -1.5 + 1.75 * s, 4.42 - s];
  const lerengKiri = (u: number, s: number): Titik => [-1.5 + 1.75 * s, -1.5 + u, 4.42 - s];
  r.prisma(
    [lereng(0, 0), lereng(8.1, 0), lereng(8.1, 1), lereng(1.75, 1)],
    [0, 0, -0.1],
    W.hijauDaun,
  );
  r.prisma(
    [lerengKiri(0, 0), lerengKiri(7.9, 0), lerengKiri(7.9, 1), lerengKiri(1.75, 1)],
    [0, 0, -0.1],
    W.hijauDaun,
  );
  genteng(
    r,
    8.1,
    (u, s) => {
      const [x, y, z] = lereng(u, s);
      return [x, y, z + 0.012];
    },
    1.75,
  );
  genteng(
    r,
    7.9,
    (u, s) => {
      const [x, y, z] = lerengKiri(u, s);
      return [x, y, z + 0.012];
    },
    1.75,
  );
  r.kotak([-1.6, -1.62, 4.34], [8.28, 0.22, 0.16], W.hijau).kotak(
    [-1.62, -1.6, 4.34],
    [0.22, 8.08, 0.16],
    W.hijau,
  );
  // Balok penyangga papan nama
  r.prisma(
    [
      [0.1, 0.24, 3.5],
      [0.24, 0.1, 3.5],
      [1.58, 1.44, 4.1],
      [1.44, 1.58, 4.1],
    ],
    [0, 0, 0.14],
    W.kayuTua,
  );

  pohon(r, 7.05, -1);
  pohon(r, -1.35, 6.72, 0.72);
  pot(r, 6.08, 2.05);
  pot(r, 0.4, 3.62);
  pot(r, 4.35, 5.9, 0.95);
  r.tabung([5.5, 3.1, 0.15], 0.26, 0.55, W.oranye, 0.32);

  // Gerobak es teh Bu Rina
  r.kotak([-0.95, 6.45, 0.32], [1.35, 0.56, 0.5], '#fdebd3');
  for (const x of [-0.65, 0.1])
    r.bentuk(
      new TorusGeometry(0.24, 0.05, 6, 18),
      W.kremTua,
      new Matrix4().makeTranslation(x, 0.28, 7.05),
    );
  for (const [x, y] of [
    [-0.9, 6.5],
    [0.35, 6.5],
    [-0.9, 6.97],
    [0.35, 6.97],
  ] as const)
    r.kotak([x - 0.02, y - 0.02, 0.82], [0.04, 0.04, 0.95], W.garis);
  kanopi(r, [-1.1, 6.35, 1.9], [0.54, 6.35, 1.9], [0, 0.8, -0.3], 6);
  r.tabung([-0.5, 6.72, 0.82], 0.13, 0.32, W.oranye).tabung(
    [-0.05, 6.72, 0.82],
    0.09,
    0.28,
    W.oranye,
    0.12,
  );
  return r.jadi();
}

/** Kucing tidur. Ekornya terpisah supaya bisa bergerak. */
export function kucing(): { badan: Group; ekor: Group } {
  const r = new Rakit();
  r.tabung([0, 0, 0], 0.55, 0.06, W.hijauMuda);
  r.bola([0.05, 0, 0.24], [0.4, 0.27, 0.22], W.oranye);
  r.bola([-0.34, 0.12, 0.28], [0.21, 0.2, 0.18], W.oranye);
  for (const d of [-0.11, 0.11])
    r.prisma(
      [
        [-0.36 + d - 0.06, 0.12, 0.42],
        [-0.36 + d + 0.06, 0.12, 0.42],
        [-0.36 + d, 0.12, 0.56],
      ],
      [0, 0.03, 0],
      W.oranye,
    );
  const badan = r.jadi();
  const ekor = new Rakit()
    .bentuk(
      new TorusGeometry(0.17, 0.05, 6, 12, Math.PI * 1.1),
      W.oranye,
      new Matrix4().makeRotationX(-Math.PI / 2),
    )
    .jadi();
  ekor.position.set(0.42, 0.16, 0.1);
  badan.add(ekor);
  return { badan, ekor };
}

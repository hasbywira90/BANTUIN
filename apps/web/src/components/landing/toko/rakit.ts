/**
 * Perakit bentuk prosedural. Semua bagian satu benda digabung menjadi satu mesh berwarna per titik,
 * jadi satu benda cukup satu draw call dan tidak ada berkas model yang diunduh.
 * Koordinat memakai tata toko (z ke atas); three memakai y ke atas, jadi y dan z ditukar.
 */
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix3,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { deret, type Titik } from './tata.js';

export const v = ([x, y, z]: Titik) => new Vector3(x, z, y);

/** Tanah liat tanpa kilap. Satu material untuk semua benda, jadi shadernya hanya disusun sekali. */
export const LIAT = new MeshLambertMaterial({ vertexColors: true });

const BULAT_BESAR = new SphereGeometry(1, 28, 18);
const BULAT_KECIL = new SphereGeometry(1, 12, 8);
const ATAS: Titik = [0, 0, 1];
const TANDA = [-1, 1] as const;

/** Nomor titik kotak: 8 sudut, masing-masing 3 titik, satu untuk tiap sisi yang bertemu di sana. */
const titikKotak = (t: readonly number[], sisi: number) =>
  (t[0]! > 0 ? 12 : 0) + (t[1]! > 0 ? 6 : 0) + (t[2]! > 0 ? 3 : 0) + sisi;

/** Segitiga kotak bertepi tumpul: 6 sisi, 12 rusuk miring, 8 sudut. */
const SEGITIGA_KOTAK: [number, number, number][] = [];
for (const a of [0, 1, 2]) {
  const [b, c] = [(a + 1) % 3, (a + 2) % 3];
  const di = (ta: number, tb: number, tc: number) => {
    const t = [0, 0, 0];
    [t[a], t[b], t[c]] = [ta, tb, tc];
    return t;
  };
  for (const ta of TANDA) {
    const [p, q, r, s] = [di(ta, -1, -1), di(ta, 1, -1), di(ta, 1, 1), di(ta, -1, 1)].map((t) =>
      titikKotak(t, a),
    ) as [number, number, number, number];
    SEGITIGA_KOTAK.push([p, q, r], [p, r, s]);
    for (const tb of TANDA) {
      const [u, w] = [di(ta, tb, -1), di(ta, tb, 1)];
      SEGITIGA_KOTAK.push(
        [titikKotak(u, a), titikKotak(w, a), titikKotak(w, b)],
        [titikKotak(u, a), titikKotak(w, b), titikKotak(u, b)],
      );
    }
    for (const tb of TANDA)
      if (a === 0)
        for (const tc of TANDA)
          SEGITIGA_KOTAK.push(
            [0, 1, 2].map((sisi) => titikKotak([ta, tb, tc], sisi)) as [number, number, number],
          );
  }
}

const p0 = new Vector3();
const n0 = new Vector3();

export class Rakit {
  private titik: number[] = [];
  private normal: number[] = [];
  private warna: number[] = [];
  private indeks: number[] = [];

  /** Koordinat three. */
  private taruh(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: Color) {
    this.titik.push(x, y, z);
    this.normal.push(nx, ny, nz);
    this.warna.push(c.r, c.g, c.b);
    return this.titik.length / 3 - 1;
  }

  /** Arah putar segitiga mengikuti normal titiknya, jadi bentuk baru tidak perlu memikirkannya. */
  private segitiga(a: number, b: number, c: number) {
    const [t, n] = [this.titik, this.normal];
    const [i, j, k] = [a * 3, b * 3, c * 3];
    const [ux, uy, uz] = [t[j]! - t[i]!, t[j + 1]! - t[i + 1]!, t[j + 2]! - t[i + 2]!];
    const [wx, wy, wz] = [t[k]! - t[i]!, t[k + 1]! - t[i + 1]!, t[k + 2]! - t[i + 2]!];
    const luar =
      (uy * wz - uz * wy) * (n[i]! + n[j]! + n[k]!) +
      (uz * wx - ux * wz) * (n[i + 1]! + n[j + 1]! + n[k + 1]!) +
      (ux * wy - uy * wx) * (n[i + 2]! + n[j + 2]! + n[k + 2]!);
    if (luar < 0) this.indeks.push(a, c, b);
    else this.indeks.push(a, b, c);
  }

  /** Bentuk lengkung dari three. `letak` memakai koordinat three. */
  bentuk({ attributes, index }: BufferGeometry, warna: string, letak: Matrix4) {
    const c = new Color(warna);
    const putaran = new Matrix3().getNormalMatrix(letak);
    const awal = this.titik.length / 3;
    for (let i = 0; i < attributes.position!.count; i++) {
      p0.fromBufferAttribute(attributes.position!, i).applyMatrix4(letak);
      n0.fromBufferAttribute(attributes.normal!, i).applyNormalMatrix(putaran);
      this.taruh(p0.x, p0.y, p0.z, n0.x, n0.y, n0.z, c);
    }
    for (let i = 0; i < index!.count; i += 3)
      this.segitiga(awal + index!.getX(i), awal + index!.getX(i + 1), awal + index!.getX(i + 2));
    return this;
  }

  /** Kotak bertepi tumpul. Cahaya melengkung di rusuknya, seperti maket tanah liat. */
  kotak([x, y, z]: Titik, [w, d, h]: Titik, warna: string, tumpul = 0.035) {
    const c = new Color(warna);
    const [sx, sy, sz] = [w / 2, h / 2, d / 2];
    const [px, py, pz] = [x + sx, z + sy, y + sz];
    const t = Math.min(tumpul, Math.min(sx, sy, sz) * 0.7);
    const awal = this.titik.length / 3;
    for (const a of TANDA)
      for (const b of TANDA)
        for (const e of TANDA) {
          this.taruh(px + a * sx, py + b * (sy - t), pz + e * (sz - t), a, 0, 0, c);
          this.taruh(px + a * (sx - t), py + b * sy, pz + e * (sz - t), 0, b, 0, c);
          this.taruh(px + a * (sx - t), py + b * (sy - t), pz + e * sz, 0, 0, e, c);
        }
    for (const [a, b, e] of SEGITIGA_KOTAK) this.segitiga(awal + a, awal + b, awal + e);
    return this;
  }

  /** Bidang datar cembung yang menjauhi titik `dalam`. */
  private muka(titik: Vector3[], dalam: Vector3, c: Color) {
    const [a, b, e] = titik as [Vector3, Vector3, Vector3];
    const n = b.clone().sub(a).cross(e.clone().sub(a)).normalize();
    if (n.dot(a.clone().sub(dalam)) < 0) n.negate();
    const awal = this.titik.length / 3;
    for (const p of titik) this.taruh(p.x, p.y, p.z, n.x, n.y, n.z, c);
    for (let i = 1; i < titik.length - 1; i++) this.segitiga(awal, awal + i, awal + i + 1);
  }

  /** Alas cembung yang ditarik sejauh `arah`, dengan sisi datar. */
  prisma(alas: Titik[], arah: Titik, warna: string) {
    const c = new Color(warna);
    const geser = v(arah);
    const bawah = alas.map(v);
    const atas = bawah.map((p) => p.clone().add(geser));
    const pusat = new Vector3();
    for (const p of [...bawah, ...atas]) pusat.add(p);
    pusat.divideScalar(bawah.length * 2);
    this.muka(bawah, pusat, c);
    this.muka(atas, pusat, c);
    bawah.forEach((p, i) => {
      const j = (i + 1) % bawah.length;
      this.muka([p, bawah[j]!, atas[j]!, atas[i]!], pusat, c);
    });
    return this;
  }

  /** Lempeng bersudut bulat dengan bibir atas tumpul. `depan`: jari sudut terdepan. */
  lempeng([x, y, z]: Titik, [w, d, h]: Titik, warna: string, r: number, depan = r) {
    const c = new Color(warna);
    const n = 10;
    const tepi = (
      [
        [x + w - depan, y + d - depan, depan],
        [x + r, y + d - r, r],
        [x + r, y + r, r],
        [x + w - r, y + r, r],
      ] as const
    ).flatMap(([cx, cy, jari], k) =>
      deret(n + 1).map((i) => {
        const a = ((k + i / n) * Math.PI) / 2;
        return [cx, cy, jari, Math.cos(a), Math.sin(a)] as const;
      }),
    );
    const t = Math.min(0.05, h * 0.4);
    const cincin = (
      [
        [z, 0, 0],
        [z + h - t, 0, 0],
        [z + h, t, 1],
      ] as const
    ).map(([tinggi, masuk, atas]) =>
      tepi.map(([cx, cy, jari, ax, ay]) =>
        this.taruh(
          cx + (jari - masuk) * ax,
          tinggi,
          cy + (jari - masuk) * ay,
          atas ? 0 : ax,
          atas,
          atas ? 0 : ay,
          c,
        ),
      ),
    );
    const tengah = this.taruh(x + w / 2, z + h, y + d / 2, 0, 1, 0, c);
    tepi.forEach((_, i) => {
      const j = (i + 1) % tepi.length;
      for (const k of [0, 1]) {
        this.segitiga(cincin[k]![i]!, cincin[k]![j]!, cincin[k + 1]![j]!);
        this.segitiga(cincin[k]![i]!, cincin[k + 1]![j]!, cincin[k + 1]![i]!);
      }
      this.segitiga(cincin[2]![i]!, cincin[2]![j]!, tengah);
    });
    return this;
  }

  /** Permukaan melengkung dari jala titik. Normalnya dihaluskan antar titik bersebelahan. */
  jala(baris: Titik[][], warna: string, hadap: Titik = ATAS) {
    const c = new Color(warna);
    const arah = v(hadap).normalize();
    const jala = baris.map((b) => b.map(v));
    const kolom = jala[0]!.length;
    const awal = this.titik.length / 3;
    jala.forEach((b, i) =>
      b.forEach((p, j) => {
        n0.copy(b[Math.min(kolom - 1, j + 1)]!).sub(b[Math.max(0, j - 1)]!);
        p0.copy(jala[Math.min(jala.length - 1, i + 1)]![j]!).sub(jala[Math.max(0, i - 1)]![j]!);
        n0.cross(p0);
        // Jala yang terpotong lembah atap punya titik berimpit, jadi tidak punya normal sendiri.
        if (n0.lengthSq() < 1e-12) n0.copy(arah);
        else if (n0.normalize().dot(arah) < 0) n0.negate();
        this.taruh(p.x, p.y, p.z, n0.x, n0.y, n0.z, c);
      }),
    );
    for (let i = 0; i < jala.length - 1; i++)
      for (let j = 0; j < kolom - 1; j++) {
        const a = awal + i * kolom + j;
        this.segitiga(a, a + 1, a + kolom + 1);
        this.segitiga(a, a + kolom + 1, a + kolom);
      }
    return this;
  }

  /** Benda bundar dari profil `[jari, tinggi]`, ditulis dari bawah ke atas. */
  bubut(di: Titik, profil: (readonly [number, number])[], warna: string, n = 20) {
    const geo = new LatheGeometry(
      profil.map(([r, h]) => new Vector2(r, h)),
      n,
    );
    return this.bentuk(geo, warna, new Matrix4().setPosition(v(di)));
  }

  /** Tabung tegak bertepi tumpul; `rAtas` boleh berbeda untuk pot atau gelas. */
  tabung(di: Titik, r: number, h: number, warna: string, rAtas = r, n = 18) {
    const t = Math.min(0.03, r * 0.3, h * 0.3);
    return this.bubut(
      di,
      [
        [r - t, 0],
        [r, t],
        [rAtas, h - t],
        [rAtas - t, h],
        [rAtas - 2 * t, h],
        [0, h],
      ],
      warna,
      n,
    );
  }

  bola([x, y, z]: Titik, [rx, ry, rz]: Titik, warna: string, putar = 0) {
    return this.bentuk(
      Math.max(rx, ry, rz) > 0.17 ? BULAT_BESAR : BULAT_KECIL,
      warna,
      new Matrix4()
        .makeRotationY(putar)
        .multiply(new Matrix4().makeScale(rx, rz, ry))
        .setPosition(x, z, y),
    );
  }

  /** Daun pipih dari pangkal `di`, menghadap `arah` dan rebah sejauh `rebah` radian. */
  daun([x, y, z]: Titik, arah: number, rebah: number, panjang: number, warna: string) {
    return this.bentuk(
      BULAT_KECIL,
      warna,
      new Matrix4()
        .makeTranslation(x, z, y)
        .multiply(new Matrix4().makeRotationY(arah))
        .multiply(new Matrix4().makeRotationZ(-rebah))
        .multiply(new Matrix4().makeTranslation(0, panjang, 0))
        .multiply(new Matrix4().makeScale(0.04, panjang, panjang * 0.34)),
    );
  }

  jadi(): Mesh {
    const mesh = new Mesh(
      new BufferGeometry()
        .setAttribute('position', new Float32BufferAttribute(this.titik, 3))
        .setAttribute('normal', new Float32BufferAttribute(this.normal, 3))
        .setAttribute('color', new Float32BufferAttribute(this.warna, 3))
        .setIndex(this.indeks),
      LIAT,
    );
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

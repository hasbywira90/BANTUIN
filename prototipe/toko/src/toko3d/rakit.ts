/**
 * Perakit bentuk prosedural. Semua bagian satu benda digabung menjadi satu mesh berwarna per titik
 * dan satu kumpulan garis tepi, jadi satu benda hanya dua atau tiga draw call.
 * Koordinat memakai tata toko (x, y, z ke atas); three memakai y ke atas, jadi y dan z ditukar.
 */
import {
  BackSide,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { WARNA, type Titik } from '../inti/tata.js';

export const v = ([x, y, z]: Titik) => new Vector3(x, z, y);

/** Material yang dipakai bersama. Tidak dibuat ulang saat data berubah, supaya shadernya tetap ada. */
export const BAHAN = {
  cat: new MeshLambertMaterial({
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  }),
  garis: new LineBasicMaterial({ color: WARNA.garis }),
  /** Dipakai benda yang sedang disorot atau dipilih. */
  garisAktif: new LineBasicMaterial({ color: WARNA.tinta }),
  /** Garis luar bentuk lengkung: kulit yang sedikit lebih besar, hanya sisi dalamnya yang digambar. */
  kulit: new MeshBasicMaterial({ vertexColors: true, side: BackSide }),
  kaca: new MeshLambertMaterial({
    color: WARNA.kaca,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  }),
  masuk: new MeshLambertMaterial({ color: WARNA.catetin }),
  keluar: new MeshLambertMaterial({ color: WARNA.oranye }),
};
const TEBAL = 0.022;
/** Bentuk dasar yang dipakai berkali-kali, cukup dihitung sekali. */
const BULAT = new SphereGeometry(1, 20, 14);
const BULAT_DAUN = new SphereGeometry(1, 14, 10);
const SISI_TABUNG = 20;

const p = new Vector3();
const n = new Vector3();
const putaran = new Matrix3();

/** Kumpulan segitiga berindeks yang sedang dirakit. */
class Kumpulan {
  titik: number[] = [];
  normal: number[] = [];
  warna: number[] = [];
  indeks: number[] = [];

  taruh(titik: Vector3, normal: Vector3, c: Color) {
    this.titik.push(titik.x, titik.y, titik.z);
    this.normal.push(normal.x, normal.y, normal.z);
    this.warna.push(c.r, c.g, c.b);
  }

  /** Menyalin bentuk three langsung ke letaknya, tanpa membuat geometri sementara. */
  salin({ attributes, index }: BufferGeometry, letak: Matrix4, warna: string) {
    const c = new Color(warna);
    const awal = this.titik.length / 3;
    putaran.getNormalMatrix(letak);
    for (let i = 0; i < attributes.position!.count; i++)
      this.taruh(
        p.fromBufferAttribute(attributes.position!, i).applyMatrix4(letak),
        n.fromBufferAttribute(attributes.normal!, i).applyNormalMatrix(putaran),
        c,
      );
    for (let i = 0; i < index!.count; i++) this.indeks.push(awal + index!.getX(i));
  }

  geometri() {
    return new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(this.titik, 3))
      .setAttribute('normal', new Float32BufferAttribute(this.normal, 3))
      .setAttribute('color', new Float32BufferAttribute(this.warna, 3))
      .setIndex(this.indeks);
  }
}

export class Rakit {
  private isi = new Kumpulan();
  private kulit = new Kumpulan();
  private tepi: number[] = [];

  constructor(
    private garisLuar: string = WARNA.garis,
    private tebal = TEBAL,
  ) {}

  /** Bidang datar cembung; urutannya dibalik bila menghadap `dalam`. */
  private muka(titik: Vector3[], warna: Color, dalam: Vector3) {
    const [a, b, c] = titik as [Vector3, Vector3, Vector3];
    const tegak = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const balik = tegak.dot(a.clone().sub(dalam)) < 0;
    if (balik) tegak.negate();
    const awal = this.isi.titik.length / 3;
    for (const t of titik) this.isi.taruh(t, tegak, warna);
    for (let i = 1; i < titik.length - 1; i++)
      this.isi.indeks.push(awal, awal + i + (balik ? 1 : 0), awal + i + (balik ? 0 : 1));
  }

  garis(...titik: Titik[]) {
    const p = titik.map(v);
    for (let i = 1; i < p.length; i++) this.tepi.push(...p[i - 1]!.toArray(), ...p[i]!.toArray());
    return this;
  }

  /** Alas cembung yang ditarik sejauh `arah`. `rusuk: false` untuk alas bersudut bulat. */
  prisma(alas: Titik[], arah: Titik, warna: string, rusuk = true) {
    const c = new Color(warna);
    const geser = v(arah);
    const bawah = alas.map(v);
    const atas = bawah.map((p) => p.clone().add(geser));
    const pusat = new Vector3();
    for (const p of [...bawah, ...atas]) pusat.add(p);
    pusat.divideScalar(bawah.length * 2);
    this.muka(bawah, c, pusat);
    this.muka(atas, c, pusat);
    bawah.forEach((p, i) => {
      const j = (i + 1) % bawah.length;
      this.muka([p, bawah[j]!, atas[j]!, atas[i]!], c, pusat);
      this.tepi.push(...p.toArray(), ...bawah[j]!.toArray());
      this.tepi.push(...atas[i]!.toArray(), ...atas[j]!.toArray());
      if (rusuk) this.tepi.push(...p.toArray(), ...atas[i]!.toArray());
    });
    return this;
  }

  kotak([x, y, z]: Titik, [w, d, h]: Titik, warna: string) {
    return this.prisma(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      [0, 0, h],
      warna,
    );
  }

  /** Bentuk lengkung dari three. `letak` memakai koordinat three. */
  bentuk(geo: BufferGeometry, warna: string, letak: Matrix4) {
    this.isi.salin(geo, letak, warna);
    return this;
  }

  tabung([x, y, z]: Titik, r: number, h: number, warna: string, rAtas = r) {
    const letak = new Matrix4().makeTranslation(x, z + h / 2, y);
    const t = this.tebal;
    this.kulit.salin(new CylinderGeometry(rAtas + t, r + t, h, SISI_TABUNG), letak, this.garisLuar);
    for (const [jari, tinggi] of [
      [r, z],
      [rAtas, z + h],
    ] as const)
      this.garis(
        ...Array.from({ length: SISI_TABUNG + 1 }, (_, i): Titik => {
          const a = (i / SISI_TABUNG) * Math.PI * 2;
          return [x + jari * Math.sin(a), y + jari * Math.cos(a), tinggi];
        }),
      );
    return this.bentuk(new CylinderGeometry(rAtas, r, h, SISI_TABUNG), warna, letak);
  }

  bola([x, y, z]: Titik, [rx, ry, rz]: Titik, warna: string, putar = 0, kontur = true) {
    const letak = (t: number) =>
      new Matrix4()
        .makeTranslation(x, z, y)
        .multiply(new Matrix4().makeRotationY(putar))
        .multiply(new Matrix4().makeScale(rx + t, rz + t, ry + t));
    if (kontur) this.kulit.salin(BULAT, letak(this.tebal), this.garisLuar);
    return this.bentuk(BULAT, warna, letak(0));
  }

  /** Daun pipih dari pangkal `di`, menghadap `arah` dan rebah sejauh `rebah` radian. */
  daun([x, y, z]: Titik, arah: number, rebah: number, panjang: number, warna: string) {
    const letak = (t: number) =>
      new Matrix4()
        .makeTranslation(x, z, y)
        .multiply(new Matrix4().makeRotationY(arah))
        .multiply(new Matrix4().makeRotationZ(-rebah))
        .multiply(new Matrix4().makeTranslation(0, panjang, 0))
        .multiply(new Matrix4().makeScale(0.035 + t, panjang + t, panjang * 0.36 + t));
    this.kulit.salin(BULAT_DAUN, letak(this.tebal * 0.8), this.garisLuar);
    return this.bentuk(BULAT_DAUN, warna, letak(0));
  }

  /** Kerucut dengan garis luar; dipakai telinga Cilin. */
  kerucut(geo: BufferGeometry, warna: string, letak: Matrix4) {
    const t = 1 + this.tebal * 2.6;
    this.kulit.salin(geo, letak.clone().multiply(new Matrix4().makeScale(t, t, t)), this.garisLuar);
    return this.bentuk(geo, warna, letak);
  }

  jadi(): Group {
    const mesh = new Mesh(this.isi.geometri(), BAHAN.cat);
    mesh.castShadow = mesh.receiveShadow = true;
    const grup = new Group();
    grup.add(mesh);
    if (this.tepi.length)
      grup.add(
        new LineSegments(
          new BufferGeometry().setAttribute('position', new Float32BufferAttribute(this.tepi, 3)),
          BAHAN.garis,
        ),
      );
    if (this.kulit.titik.length) grup.add(new Mesh(this.kulit.geometri(), BAHAN.kulit));
    return grup;
  }
}

/** Melepas geometri dan papan bertulisan dari memori GPU. Material lainnya milik bersama. */
export function buang(akar: Group) {
  akar.traverse((o) => {
    if (!(o instanceof Mesh || o instanceof LineSegments)) return;
    o.geometry.dispose();
    const bahan = o.material as MeshBasicMaterial;
    if (!bahan.map) return;
    bahan.map.dispose();
    bahan.dispose();
  });
  akar.removeFromParent();
}

/** Papan bertulisan. Digambar ke kanvas kecil dengan font aplikasi, jadi tidak ada berkas gambar. */
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Object3D,
} from 'three';
import { TULISAN as T, WARNA as W } from './tata.js';

/** Piksel per satuan tata. */
const PX = 160;

type Kuas = OffscreenCanvasRenderingContext2D;

/** Bidang `w`×`h` satuan tata; `gambar` memakai satuan yang sama, dengan (0, 0) di kiri atas. */
function papan(w: number, h: number, gambar: (c: Kuas) => void) {
  const kanvas = new OffscreenCanvas(Math.ceil(w * PX), Math.ceil(h * PX));
  const c = kanvas.getContext('2d')!;
  c.scale(PX, PX);
  c.lineCap = c.lineJoin = 'round';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  gambar(c);
  const map = new CanvasTexture(kanvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new Mesh(new PlaneGeometry(w, h), new MeshLambertMaterial({ map }));
  mesh.receiveShadow = true;
  return mesh;
}

/** `x`, `y`, `z` tata toko; `putar` pada sumbu tegak (0 menghadap kiri depan, π/2 kanan depan). */
export function taruh<O extends Object3D>(o: O, x: number, y: number, z: number, putar = 0) {
  o.position.set(x, z, y);
  o.rotation.y = putar;
  return o;
}

function isi(c: Kuas, warna: string, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = warna;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function tulis(c: Kuas, teks: string, x: number, y: number, tinggi: number, warna: string) {
  c.font = `800 ${tinggi}px "Plus Jakarta Sans", system-ui, sans-serif`;
  c.fillStyle = warna;
  c.fillText(teks, x, y);
}

/** Bayangan lembut di bawah tanah toko, supaya maketnya duduk di halaman dan tidak melayang. */
export function bayanganTanah() {
  const kanvas = new OffscreenCanvas(256, 256);
  const c = kanvas.getContext('2d')!;
  const g = c.createRadialGradient(128, 128, 70, 128, 128, 126);
  g.addColorStop(0, 'rgb(112 82 44 / .42)');
  g.addColorStop(0.5, 'rgb(112 82 44 / .17)');
  g.addColorStop(1, 'rgb(112 82 44 / 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  const map = new CanvasTexture(kanvas);
  map.colorSpace = SRGBColorSpace;
  const mesh = new Mesh(
    new PlaneGeometry(13.6, 13.2),
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(3.05, -0.54, 2.95);
  return mesh;
}

export const papanNama = () =>
  papan(3.5, 0.92, (c) => {
    isi(c, W.krem, 0, 0, 3.5, 0.92);
    tulis(c, T.toko, 1.75, 0.485, 0.45, W.hijau);
  });

export const papanJalan = () =>
  papan(1.44, 0.42, (c) => {
    isi(c, W.hijau, 0, 0, 1.44, 0.42);
    c.strokeStyle = W.krem;
    c.lineWidth = 0.025;
    c.strokeRect(0.045, 0.045, 1.35, 0.33);
    tulis(c, T.jalan, 0.72, 0.222, 0.235, W.krem);
  });

export const papanKasir = () =>
  papan(1.06, 0.36, (c) => {
    isi(c, W.krem, 0, 0, 1.06, 0.36);
    tulis(c, 'KASIR', 0.53, 0.19, 0.23, W.hijau);
  });

export const layarKasir = () =>
  papan(0.46, 0.2, (c) => {
    isi(c, W.hijau, 0, 0, 0.46, 0.2);
    tulis(c, T.untung, 0.23, 0.105, 0.115, W.krem);
  });

/** Papan Cekin: empat area usaha dengan tanda beres atau perlu dicek, tanpa angka. */
export const papanCekin = () =>
  papan(2.36, 1.52, (c) => {
    isi(c, W.hijau, 0, 0, 2.36, 1.52);
    tulis(c, 'Kondisi usaha', 1.18, 0.2, 0.2, W.krem);
    ['Pemasaran', 'Keuangan', 'Legalitas', 'Digital'].forEach((area, i) => {
      const [x, y] = [0.1 + (i % 2) * 1.1, 0.4 + Math.floor(i / 2) * 0.54];
      const beres = i === 1 || i === 3;
      isi(c, W.krem, x, y, 1.06, 0.48, 0.07);
      c.fillStyle = beres ? W.aman : W.perhatian;
      c.beginPath();
      c.arc(x + 0.19, y + 0.24, 0.12, 0, 7);
      c.fill();
      c.strokeStyle = beres ? W.krem : W.tinta;
      c.lineWidth = 0.036;
      c.stroke(
        new Path2D(
          beres
            ? `M${x + 0.13} ${y + 0.245}l.045 .045 .08 -.09`
            : `M${x + 0.19} ${y + 0.18}v.07m0 .055v.001`,
        ),
      );
      c.textAlign = 'left';
      tulis(c, area, x + 0.36, y + 0.25, 0.115, W.tinta);
      c.textAlign = 'center';
    });
  });

/** Poster promosi Ramein di kaca etalase. */
export const poster = () =>
  papan(0.86, 0.98, (c) => {
    isi(c, W.krem, 0, 0, 0.86, 0.98);
    isi(c, W.oranye, 0, 0, 0.86, 0.3);
    c.fillStyle = W.krem;
    c.fill(new Path2D('M.3 .11h.07l.17-.06v.2l-.17-.06H.3Z'));
    c.strokeStyle = W.krem;
    c.lineWidth = 0.03;
    c.stroke(new Path2D('M.6 .1q.05 .05 0 .1'));
    tulis(c, T.dagangan, 0.43, 0.48, 0.19, W.tinta);
    tulis(c, T.harga, 0.43, 0.75, 0.17, W.oranyeTua);
  });

export const papanPromosi = () =>
  papan(0.8, 1.06, (c) => {
    isi(c, W.hijau, 0, 0, 0.8, 1.06);
    tulis(c, T.dagangan, 0.4, 0.27, 0.2, W.krem);
    // Gelas es teh
    c.fillStyle = W.krem;
    c.fill(new Path2D('M.29 .44h.22l-.03 .3h-.16Z'));
    c.fillStyle = W.oranye;
    c.fill(new Path2D('M.305 .53h.19l-.02 .2h-.15Z'));
    tulis(c, T.harga, 0.4, 0.89, 0.155, '#ffc98f');
  });

export const papanGerobak = () =>
  papan(0.78, 0.26, (c) => {
    isi(c, W.krem, 0, 0, 0.78, 0.26);
    tulis(c, T.hargaGerobak, 0.39, 0.135, 0.17, W.oranyeTua);
  });

export const labelBeras = () =>
  papan(0.52, 0.26, (c) => {
    isi(c, W.hijau, 0, 0, 0.52, 0.26);
    tulis(c, 'BERAS', 0.26, 0.135, 0.13, W.krem);
  });

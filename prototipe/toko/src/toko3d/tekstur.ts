/** Papan bertulisan. Digambar ke kanvas kecil dengan font dan palet aplikasi, bukan berkas gambar. */
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { rupiah } from '@web/lib/format.js';
import { LABEL_AREA } from '@web/lib/label.js';
import { pecahTeks, ukuranMuat, type Keadaan } from '../inti/keadaan.js';
import { SIMBOL_STATUS, WARNA as W } from '../inti/tata.js';

const PX = 4;
export const siapkanFont = () => document.fonts.load('800 20px "Plus Jakarta Sans"');

/** Bidang `w`×`h` satuan tata. Gambarnya memakai 50 px per satuan, sama dengan adegan 2.5D. */
function papan(w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) {
  const kanvas = document.createElement('canvas');
  kanvas.width = Math.ceil(w * 50 * PX);
  kanvas.height = Math.ceil(h * 50 * PX);
  const c = kanvas.getContext('2d')!;
  c.scale(PX, PX);
  c.lineCap = c.lineJoin = 'round';
  c.textAlign = 'center';
  gambar(c);
  const map = new CanvasTexture(kanvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map }));
}

function kotak(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  isi: string,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = isi;
  c.fill();
}

function tulis(
  c: CanvasRenderingContext2D,
  teks: string,
  x: number,
  y: number,
  ukuran: number,
  warna: string = W.tinta,
) {
  c.font = `800 ${ukuran}px "Plus Jakarta Sans", system-ui, sans-serif`;
  c.fillStyle = warna;
  c.fillText(teks, x, y);
}

function tulisHarga(
  c: CanvasRenderingContext2D,
  harga: number,
  x: number,
  y: number,
  ukuran: number,
  muat: number,
  warna: string,
) {
  tulis(c, rupiah(harga), x, y, ukuranMuat(rupiah(harga), ukuran, muat), warna);
}

export function papanNama(nama: string) {
  const baris = pecahTeks(nama, 17);
  return papan(3.42, 0.86, (c) => {
    kotak(c, 0, 0, 171, 43, 0, W.krem);
    // Kamera melihat dari atas sehingga huruf tampak pendek; diregangkan supaya proporsinya kembali.
    c.scale(1, 1.18);
    baris.forEach((b, i) =>
      tulis(c, b, 85.5, (baris.length === 1 ? 24.6 : 16) + i * 14, baris.length === 1 ? 19 : 13.5),
    );
  });
}

export function tulisanKasir() {
  return papan(1, 0.4, (c) => {
    kotak(c, 0, 0, 50, 20, 0, W.krem);
    tulis(c, 'KASIR', 25, 14.5, 12);
  });
}

export function layarKasir(teks: string | null) {
  return papan(0.54, 0.3, (c) => {
    kotak(c, 0, 0, 27, 15, 0, teks ? W.hijauMuda : W.batu);
    if (teks) tulis(c, teks, 13.5, 10.6, ukuranMuat(teks, 8, 5), W.hijau);
  });
}

export function judulPapan() {
  return papan(2.4, 0.3, (c) => {
    kotak(c, 0, 0, 120, 15, 0, W.hijau);
    tulis(c, 'Kondisi usaha', 60, 11.5, 10, W.krem);
  });
}

export function kartuArea(a: NonNullable<Keadaan['cekin']>['area'][number] | undefined) {
  return papan(1.1, 0.5, (c) => {
    c.scale(55 / 60, 25 / 27);
    if (!a) {
      kotak(c, 0, 0, 60, 27, 0, W.hijau);
      c.setLineDash([4, 4]);
      c.strokeStyle = W.hijauDaun;
      c.lineWidth = 1.4;
      c.strokeRect(1, 1, 58, 25);
      return;
    }
    kotak(c, 0, 0, 60, 27, 0, W.krem);
    c.beginPath();
    c.arc(11, 13.5, 8, 0, 7);
    c.fillStyle = W[a.status];
    c.fill();
    c.strokeStyle = a.status === 'perlu_perhatian' ? W.tinta : W.putih;
    c.lineWidth = 2.2;
    c.stroke(new Path2D(`M11 13.5${SIMBOL_STATUS[a.status]}`));
    c.textAlign = 'left';
    tulis(c, LABEL_AREA[a.area], 21, 16, 6.6);
  });
}

export function poster(p: Keadaan['ramein']['poster'][number]) {
  const baris = pecahTeks(p.nama, 9);
  return papan(0.88, 1, (c) => {
    kotak(c, 0, 0, 44, 50, 0, W.krem);
    kotak(c, 0, 0, 44, 14, 0, W.oranye);
    c.strokeStyle = W.garis;
    c.lineWidth = 1.2;
    c.strokeRect(0.6, 0.6, 42.8, 48.8);
    const toa = new Path2D('m16 5 9-3v10l-9-3h-3V5Zm12-1q3 3 0 6');
    c.fillStyle = W.krem;
    c.fill(toa);
    c.stroke(toa);
    baris.forEach((b, i) => tulis(c, b, 22, (baris.length === 1 ? 29 : 25) + i * 9, 8.4));
    if (p.hargaJual !== null) tulisHarga(c, p.hargaJual, 22, 45, 7.6, 10, W.oranyeTua);
  });
}

export function papanPromosi(p: Keadaan['ramein']['poster'][number] | undefined) {
  const baris = p ? pecahTeks(p.nama, 9) : ['Selamat', 'datang'];
  return papan(0.84, 1.08, (c) => {
    kotak(c, 0, 0, 42, 54, 0, W.hijau);
    baris.forEach((b, i) =>
      tulis(c, b, 21, (p && baris.length === 1 ? 24 : 18) + i * 11, 9, W.krem),
    );
    if (p && p.hargaJual !== null) tulisHarga(c, p.hargaJual, 21, 44, 8.4, 9, '#ffc98f');
    if (!p) {
      c.strokeStyle = W.oranye;
      c.lineWidth = 2.4;
      c.stroke(new Path2D('M11 41q5-6 10 0t10 0'));
    }
  });
}

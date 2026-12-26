/**
 * Pekerja toko 3D. three.js, perakitan bentuk, dan penggambaran berjalan di luar utas utama, jadi
 * gulir dan tombol landing tidak pernah menunggunya.
 */
import type { Dunia, Ukuran } from './dunia.js';

export type Perintah =
  | { jenis: 'mulai'; kanvas: OffscreenCanvas; ukuran: Ukuran; ringan: boolean; font: string }
  | { jenis: 'ukur'; ukuran: Ukuran }
  | { jenis: 'lirik'; x: number; y: number }
  | { jenis: 'jalankan'; jalan: boolean };
/** `gagal`: hero kembali memakai poster. */
export type Kabar = 'siap' | 'gagal';

const kabari = (k: Kabar) => postMessage(k);

/** Penggambar tanpa GPU: terlalu lambat, dan tidak semua browser menandainya lewat `failIf…`. */
const PERANGKAT_LUNAK = /swiftshader|llvmpipe|softpipe|basic render/i;
const penggambar = (gl: WebGL2RenderingContext) => {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return String(info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
};
let dunia: Dunia | undefined;

async function mulai({ kanvas, ukuran, ringan, font }: Extract<Perintah, { jenis: 'mulai' }>) {
  kanvas.addEventListener('webglcontextlost', () => kabari('gagal'));
  // Diperiksa sebelum three.js diunduh, supaya perangkat tanpa WebGL tidak membayar ukurannya.
  const gl = kanvas.getContext('webgl2', {
    antialias: true,
    failIfMajorPerformanceCaveat: true,
    powerPreference: 'low-power',
  });
  if (!gl || PERANGKAT_LUNAK.test(penggambar(gl))) return kabari('gagal');
  const huruf = new FontFace('Plus Jakarta Sans', `url(${font})`, { weight: '200 800' });
  const [{ buatDunia }] = await Promise.all([
    import('./dunia.js'),
    // Tanpa font ini papannya memakai huruf bawaan perangkat, dan itu tidak menggagalkan adegan.
    huruf.load().then(
      () => (self as unknown as { fonts: FontFaceSet }).fonts.add(huruf),
      () => undefined,
    ),
  ]);
  dunia = buatDunia(kanvas, gl, { ringan, onLambat: () => kabari('gagal') });
  await dunia.siapkan(ukuran);
  // Dua putaran kemudian gambar pertamanya pasti sudah di layar, dan poster boleh memudar.
  requestAnimationFrame(() => requestAnimationFrame(() => kabari('siap')));
}

self.onmessage = ({ data }: MessageEvent<Perintah>) => {
  if (data.jenis === 'mulai') mulai(data).catch(() => kabari('gagal'));
  else if (data.jenis === 'ukur') dunia?.ukur(data.ukuran);
  else if (data.jenis === 'lirik') dunia?.lirik(data.x, data.y);
  else dunia?.jalankan(data.jalan);
};

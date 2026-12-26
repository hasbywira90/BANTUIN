/** Dunia 3D di hero: satu kanvas yang hanya menggambar saat ada yang bergerak. */
import {
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  PerspectiveCamera,
  Scene,
  Vector3,
  VSMShadowMap,
  WebGLRenderer,
} from 'three';
import { bangunan, gerobak } from './bangunan.js';
import { semuaBenda } from './benda.js';
import { buatCilin } from './cilin.js';
import { bayanganTanah, taruh } from './papan.js';
import { Rakit } from './rakit.js';

export interface Ukuran {
  w: number;
  h: number;
  dpr: number;
}

/** Sudut mendatar, tinggi, dan bukaan lensa kamera, dalam derajat. */
type Pandangan = [sudut: number, tinggi: number, fov: number];
/** Isometrik, sama dengan poster. Lensa sesempit ini tidak punya perspektif yang terlihat. */
const POSTER: Pandangan = [45, 35.264, 2];
const DIAM: Pandangan = [45, 32.5, 15];

/** Titik di tengah kanvas, dan tinggi kanvas dalam satuan tata. */
const PUSAT = new Vector3(2.77, 1.21, 2.41);
const TINGGI_KANVAS = 12.5;

/** Seberapa cepat kamera menyusul tujuannya (rad/detik), sebagai pegas tanpa ayunan. */
const PEGAS = 2.6;

export function buatDunia(
  kanvas: HTMLCanvasElement | OffscreenCanvas,
  context: WebGL2RenderingContext,
  { ringan = false, onLambat }: { ringan?: boolean; onLambat?: () => void } = {},
) {
  const renderer = new WebGLRenderer({ canvas: kanvas, context, alpha: true });
  // Semua shader bawaan three, jadi tidak perlu menunggu laporan galatnya.
  renderer.debug.checkShaderErrors = false;
  renderer.shadowMap.type = VSMShadowMap;
  renderer.shadowMap.enabled = true;
  // Cahaya dan bangunannya diam, jadi bayangannya cukup dihitung sekali.
  renderer.shadowMap.autoUpdate = false;

  const adegan = new Scene();
  const kamera = new PerspectiveCamera();
  const lampu = (warna: string, kuat: number, dari: [number, number, number]) => {
    const l = new DirectionalLight(warna, kuat);
    l.position.set(...dari);
    l.target.position.set(3, 0, 3);
    adegan.add(l, l.target);
    return l;
  };
  const berbayang = (l: DirectionalLight, ukuran: number, kabur: number) => {
    l.castShadow = true;
    Object.assign(l.shadow, { radius: kabur, blurSamples: 16, bias: -0.0006, normalBias: 0.03 });
    l.shadow.mapSize.set(ukuran, ukuran);
    Object.assign(l.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, far: 34 });
  };
  adegan.add(new HemisphereLight('#fffdf8', '#f3dfc0', 1.6));
  // Pengisi dari arah kamera, supaya papan nama dan dinding kiri tidak kusam.
  lampu('#fff6e8', 0.72, [13, 5, 9]);
  // Matahari dari kiri depan, lalu cahaya langit dari atas yang menggelapkan celah dan kolong meja.
  berbayang(lampu('#fff1dc', 1.2, [7.5, 13, 12.5]), ringan ? 1024 : 2048, 5);
  berbayang(lampu('#fffaf2', 0.6, [3.6, 16, 3.4]), 512, 9);

  const buat = () => new Rakit();
  const tetap = buat();
  bangunan(tetap);
  gerobak(tetap);
  const { grup, ekor } = semuaBenda(tetap, buat);
  const cilin = buatCilin(buat);
  cilin.grup.scale.setScalar(1.12);
  adegan.add(bayanganTanah(), tetap.jadi(), grup, taruh(cilin.grup, 2.3, 1.42, 0.3, Math.PI / 4));

  // ---------- Kamera ----------
  const kini: Pandangan = [...POSTER];
  const laju = [0, 0, 0];
  const tunjuk = { x: 0, y: 0 };
  const arah = new Vector3();

  function gambar() {
    const [a, t] = [MathUtils.degToRad(kini[0]), MathUtils.degToRad(kini[1])];
    arah.set(Math.cos(a) * Math.cos(t), Math.sin(t), Math.sin(a) * Math.cos(t));
    const jarak = TINGGI_KANVAS / 2 / Math.tan(MathUtils.degToRad(kini[2] / 2));
    Object.assign(kamera, { fov: kini[2], near: jarak - 14, far: jarak + 14 });
    kamera.position.copy(PUSAT).addScaledVector(arah, jarak);
    kamera.lookAt(PUSAT);
    kamera.updateProjectionMatrix();
    renderer.render(adegan, kamera);
  }

  // ---------- Gerak ----------
  let hidup = false;
  let rAF = 0;
  let lalu = 0;
  let digambar = 0;
  /** Detik yang sudah dijalani saat hidup, supaya gerak yang dihentikan lanjut dari tempatnya. */
  let jam = 0;

  function detak(waktu: number) {
    rAF = hidup ? requestAnimationFrame(detak) : 0;
    const selang = waktu - lalu;
    lalu = waktu;
    if (selang > 0) periksaKecepatan(selang);
    const dt = MathUtils.clamp(selang, 0, 100) / 1000;
    jam += dt;

    // Ayunan kecil memperlihatkan kedalaman di HP; di desktop kamera juga melirik ke arah tetikus.
    const tuju: Pandangan = [
      DIAM[0] + 2.4 * Math.sin(jam * 0.42) - 4.5 * tunjuk.x,
      DIAM[1] + 0.7 * Math.sin(jam * 0.57) + 2 * tunjuk.y,
      DIAM[2],
    ];
    let cepat = false;
    for (const i of [0, 1, 2] as const) {
      laju[i]! += ((tuju[i] - kini[i]) * PEGAS ** 2 - 2 * PEGAS * laju[i]!) * dt;
      kini[i] += laju[i]! * dt;
      cepat ||= Math.abs(laju[i]!) > 1.2;
    }

    cilin.badan.scale.y = 1 + 0.012 * Math.sin(jam * 2.1);
    cilin.kepala.position.y = 1.36 + 0.014 * Math.sin(jam * 2.1 - 0.5);
    cilin.kepala.rotation.z = 0.04 * Math.sin(jam * 0.8);
    const kedip = (jam + 1.4) % 4.4;
    cilin.mata.scale.y = kedip < 0.18 ? Math.abs(1 - kedip / 0.09) * 0.92 + 0.08 : 1;
    ekor.rotation.y = 0.28 * Math.sin(jam * 1.2);

    // Gerak sekitar cukup 30 gambar per detik.
    if (cepat || waktu - digambar > 30) {
      gambar();
      digambar = waktu;
    }
  }

  const ukuran: Ukuran = { w: 1, h: 1, dpr: 1 };
  let sampel: number[] | null = [];
  /**
   * Terlalu berat: turunkan resolusi dulu, lalu serahkan kembali ke poster. Batasnya di atas 34 ms,
   * karena mode hemat daya iPhone memang hanya menggambar 30 kali per detik.
   */
  function periksaKecepatan(ms: number) {
    if (!sampel || sampel.push(ms) < 24) return;
    const tengah = sampel.sort((a, b) => a - b)[12]!;
    if (tengah < 40) sampel = null;
    else if (ukuran.dpr > 1) {
      sampel = [];
      ukur({ ...ukuran, dpr: 1 });
    } else if (tengah > 50) onLambat?.();
    else sampel = null;
  }

  function ukur(baru: Ukuran) {
    Object.assign(ukuran, baru);
    renderer.setPixelRatio(ukuran.dpr);
    renderer.setSize(ukuran.w, ukuran.h, false);
    kamera.aspect = ukuran.w / ukuran.h;
    gambar();
  }

  return {
    /** Gambar pertama, dari sudut yang sama dengan poster. */
    async siapkan(awal: Ukuran) {
      kamera.aspect = awal.w / awal.h;
      await renderer.compileAsync(adegan, kamera);
      renderer.shadowMap.needsUpdate = true;
      ukur(awal);
    },
    ukur,
    lirik(x: number, y: number) {
      Object.assign(tunjuk, { x, y });
    },
    jalankan(jalan: boolean) {
      hidup = jalan;
      if (!hidup || rAF) return;
      lalu = performance.now();
      rAF = requestAnimationFrame(detak);
    },
  };
}

export type Dunia = ReturnType<typeof buatDunia>;

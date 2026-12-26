/** Dunia 3D: satu kanvas, satu putaran gambar yang hanya berjalan saat ada yang bergerak. */
import {
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  LineSegments,
  MathUtils,
  PCFShadowMap,
  PerspectiveCamera,
  Ray,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { ObjekId } from '../inti/keadaan.js';
import type { PropsAdegan } from '../inti/Panggung.js';
import { OBJEK, type Titik } from '../inti/tata.js';
import { bangunan, kucing } from './bangunan.js';
import { etalase, mejaKasir, papanCekin, rakBerkas, rangkaPapanNama, type Benda } from './benda.js';
import { buatCilin } from './cilin.js';
import { BAHAN, buang, v } from './rakit.js';

const SUDUT_AWAL = 45;
const BATAS_SUDUT = [7, 83] as const;
const BATAS_TINGGI = [24, 50] as const;
const TINGGI_AWAL = 35;
const FOV = 26;
const MS_REAKSI = 1500;
const TINGGI_CILIN = 4.7;

/** Arah pandang tiap benda: sudut mendatar, sudut tinggi, dan seberapa dekat. */
const PANDANG: Record<ObjekId, [sudut: number, tinggi: number, dekat: number]> = {
  catetin: [58, 40, 0.6],
  cekin: [18, 27, 0.62],
  ramein: [66, 28, 0.6],
  siapin: [70, 28, 0.6],
  cilin: [45, 26, 0.62],
};

/** Titik terluar toko, untuk menghitung jarak kamera yang memuat semuanya. */
const TEPI: Vector3[] = (
  [
    [-1.7, -1.7, 0],
    [7.7, -1.4, 0],
    [7.4, 7, -0.34],
    [-1.4, 7.3, 0],
    [6.6, -1.5, 4.4],
    [-1.5, 6.4, 4.4],
    [1.6, 1.6, 7.15],
  ] as Titik[]
).map(v);

/** Kotak sentuh tiap benda, sedikit lebih besar dari bendanya. */
const SENTUH: [ObjekId, Box3][] = (
  [
    ['catetin', [1.8, 2.3, 0.15], [4.7, 3.5, 2.2]],
    ['cekin', [-0.1, 0.9, 0.8], [0.3, 3.9, 2.8]],
    ['ramein', [0.3, 4.7, 0.15], [3.9, 5.9, 2.3]],
    ['ramein', [6.6, 2.9, 0], [7.7, 4.1, 1.5]],
    ['siapin', [3.4, 0, 0.15], [6.1, 0.75, 2.6]],
    ['cilin', [0.4, 0.4, 3.6], [2.8, 2.8, 7.2]],
  ] as [ObjekId, Titik, Titik][]
).map(([id, a, b]) => [id, new Box3(v(a), v(b))]);

export interface OpsiDunia {
  /** Tanpa gerak: perubahan langsung ke keadaan akhir. */
  tenang: boolean;
  /** Lewati pemeriksaan kecepatan, untuk pengujian. */
  paksa: boolean;
  onPilih: (id: ObjekId) => void;
  onSorot: (id: ObjekId | null) => void;
  /** Letak titik di layar (0–1), dipanggil setiap kamera bergeser. */
  onKamera: (keLayar: (t: Titik) => readonly [number, number]) => void;
  onSiap: () => void;
  onLambat: () => void;
}

type Isi = Pick<PropsAdegan, 'keadaan' | 'nama' | 'ekspresi' | 'reaksi' | 'terpilih' | 'hidup'>;

/** Memberi giliran ke browser, supaya sentuhan dan gulir tidak tertahan selagi toko disiapkan. */
export const jeda = () => new Promise<void>((lanjut) => setTimeout(lanjut));

/** Bagian yang tidak bergantung pada data, dirakit satu per satu. */
export async function rakitBagian() {
  const toko = bangunan();
  await jeda();
  const meong = kucing();
  const cilin = buatCilin();
  await jeda();
  return { toko, meong, cilin };
}

export function buatDunia(
  kanvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  { toko, meong, cilin }: Awaited<ReturnType<typeof rakitBagian>>,
  opsi: OpsiDunia,
) {
  const renderer = new WebGLRenderer({ canvas: kanvas, context });
  // Semua shader bawaan three, jadi tidak perlu menunggu laporan galatnya.
  renderer.debug.checkShaderErrors = false;
  let dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const adegan = new Scene();
  const kamera = new PerspectiveCamera(FOV, 1, 4, 80);
  // Atas, kiri, dan kanan kira-kira 1,0 / 0,9 / 0,8 dari warna palet, seperti tiga nada di 2.5D.
  adegan.add(new HemisphereLight('#ffffff', '#f3e6cf', 2.3));
  const isian = new DirectionalLight('#ffffff', 0.42);
  isian.position.set(10, 2, 0);
  adegan.add(isian);
  const matahari = new DirectionalLight('#fff4e0', 1.05);
  matahari.position.set(4, 13, 12);
  matahari.target.position.set(3, 0, 3);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(1024, 1024);
  matahari.shadow.intensity = 0.5;
  matahari.shadow.normalBias = 0.03;
  Object.assign(matahari.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 1,
    far: 34,
  });
  adegan.add(matahari, matahari.target);

  meong.badan.position.set(5.45, 0.15, 5.1);
  meong.badan.rotation.y = 0.5;
  cilin.grup.position.set(1.34, TINGGI_CILIN, 1.34);
  const papanCilin = new Group();
  papanCilin.add(cilin.grup);
  adegan.add(toko, meong.badan, papanCilin);

  const benda = new Map<ObjekId, Benda>();
  let rangka: Group | undefined;
  let kini: Isi | undefined;
  let sorot: ObjekId | null = null;

  // ---------- Kamera ----------
  const sekarang = {
    sudut: SUDUT_AWAL,
    tinggi: TINGGI_AWAL,
    dekat: 1,
    pusat: new Vector3(2.75, 1.55, 2.75),
  };
  const tuju = { ...sekarang, pusat: sekarang.pusat.clone() };
  const PUSAT_AWAL = sekarang.pusat.clone();
  const arah = new Vector3();
  const kananK = new Vector3();
  const atasK = new Vector3();
  const beda = new Vector3();
  let bebas = { sudut: SUDUT_AWAL, tinggi: TINGGI_AWAL };

  function pasangKamera() {
    const a = MathUtils.degToRad(sekarang.sudut);
    const t = MathUtils.degToRad(sekarang.tinggi);
    arah.set(Math.cos(a) * Math.cos(t), Math.sin(t), Math.sin(a) * Math.cos(t));
    kananK.set(Math.sin(a), 0, -Math.cos(a));
    atasK.crossVectors(arah, kananK);
    const tanV = Math.tan(MathUtils.degToRad(FOV / 2));
    const tanH = tanV * kamera.aspect;
    let jarak = 0;
    for (const p of TEPI) {
      beda.copy(p).sub(PUSAT_AWAL);
      const maju = beda.dot(arah);
      jarak = Math.max(
        jarak,
        Math.abs(beda.dot(kananK)) / tanH + maju,
        Math.abs(beda.dot(atasK)) / tanV + maju,
      );
    }
    kamera.position.copy(sekarang.pusat).addScaledVector(arah, jarak * 1.015 * sekarang.dekat);
    kamera.lookAt(sekarang.pusat);
    kamera.updateMatrixWorld();
    // Cilin selalu menghadap pengguna.
    cilin.grup.rotation.y = Math.PI / 2 - a;
  }
  const layar = new Vector3();
  const keLayar = (t: Titik) => {
    layar.set(t[0], t[2], t[1]).project(kamera);
    return [(layar.x + 1) / 2, (1 - layar.y) / 2] as const;
  };

  function arahkan() {
    const id = kini?.terpilih;
    const [sudut, tinggi, dekat] = id ? PANDANG[id] : [bebas.sudut, bebas.tinggi, 1];
    Object.assign(tuju, { sudut, tinggi, dekat });
    if (id === 'cilin') tuju.pusat.set(1.5, 3.9, 1.5);
    else if (id) tuju.pusat.copy(v(OBJEK.find((o) => o.id === id)!.pusat)).lerp(PUSAT_AWAL, 0.12);
    else tuju.pusat.copy(PUSAT_AWAL);
    bangunkan();
  }

  // ---------- Putaran gambar ----------
  let rAF = 0;
  let lalu = 0;
  let gambarTerakhir = 0;
  let kotor = true;
  /** Shader sudah selesai disusun, jadi menggambar tidak akan menahan halaman. */
  let tersusun = false;
  let siap = false;
  const gerak = new Map<string, { mulai: number; lama: number; jalan: (p: number) => void }>();
  const angkat = new Map<ObjekId, number>();
  let ukuran: number[] = [];

  function bangunkan() {
    kotor = true;
    if (tersusun) rAF ||= requestAnimationFrame(detak);
  }

  function mainkan(nama: string, lama: number, jalan: (p: number) => void) {
    if (opsi.tenang) jalan(1);
    else {
      jalan(0);
      gerak.set(nama, { mulai: performance.now(), lama, jalan });
    }
    bangunkan();
  }

  function detak(waktu: number) {
    rAF = 0;
    const dt = Math.min(waktu - lalu, 100);
    const menerus = waktu - lalu < 400;
    lalu = waktu;

    const t = opsi.tenang ? 1 : 1 - Math.exp(-dt / 160);
    let bergeser = false;
    for (const kunci of ['sudut', 'tinggi', 'dekat'] as const) {
      const selisih = tuju[kunci] - sekarang[kunci];
      if (Math.abs(selisih) < 0.0005) continue;
      sekarang[kunci] += selisih * t;
      bergeser = true;
    }
    if (sekarang.pusat.distanceToSquared(tuju.pusat) > 1e-6) {
      sekarang.pusat.lerp(tuju.pusat, t);
      bergeser = true;
    }
    let naik = false;
    for (const [id, b] of benda) {
      const mau = kini?.terpilih === id || sorot === id ? 0.08 : 0;
      const ada = angkat.get(id) ?? 0;
      if (Math.abs(mau - ada) < 0.001) continue;
      const baru = ada + (mau - ada) * (opsi.tenang ? 1 : 1 - Math.exp(-dt / 60));
      angkat.set(id, baru);
      b.grup.position.y = baru;
      naik = true;
    }
    for (const [nama, g] of gerak) {
      const p = Math.min(1, (waktu - g.mulai) / g.lama);
      g.jalan(Math.max(0, p));
      if (p === 1) gerak.delete(nama);
    }
    const adaGerak = gerak.size > 0;
    if (adaGerak || naik) renderer.shadowMap.needsUpdate = true;

    // Gerak sekitar cukup 30 gambar per detik.
    const sekitar = Boolean(kini?.hidup) && !opsi.tenang;
    if (sekitar) meong.ekor.rotation.y = 0.28 * Math.sin(waktu / 900);

    if (kotor || bergeser || adaGerak || naik || (sekitar && waktu - gambarTerakhir > 30)) {
      pasangKamera();
      renderer.render(adegan, kamera);
      if (kotor || bergeser) opsi.onKamera(keLayar);
      gambarTerakhir = waktu;
      kotor = false;
      if (!siap) {
        siap = true;
        opsi.onSiap();
      }
    }
    if (menerus) periksaKecepatan(dt);
    if (bergeser || adaGerak || naik || sekitar) rAF ||= requestAnimationFrame(detak);
  }

  /** Terlalu berat: turunkan resolusi dan bayangan dulu, baru menyerah ke tampilan 2D. */
  function periksaKecepatan(dt: number) {
    if (opsi.paksa || ukuran.length > 1000) return;
    ukuran.push(dt);
    if (ukuran.length < 24) return;
    const tengah = [...ukuran].sort((a, b) => a - b)[12]!;
    ukuran = [];
    if (tengah < 34) ukuran.length = 1001;
    else if (dpr > 1 || renderer.shadowMap.enabled) {
      dpr = 1;
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = matahari.castShadow = false;
      sesuaikan();
    } else if (tengah > 50) opsi.onLambat();
  }

  // ---------- Ukuran, sentuhan, dan tetikus ----------
  const sinar = new Ray();
  const kena = new Vector3();
  function diBawah(e: PointerEvent): ObjekId | null {
    const k = kanvas.getBoundingClientRect();
    layar.set(
      ((e.clientX - k.left) / k.width) * 2 - 1,
      1 - ((e.clientY - k.top) / k.height) * 2,
      0.5,
    );
    layar.unproject(kamera);
    sinar.origin.copy(kamera.position);
    sinar.direction.copy(layar).sub(kamera.position).normalize();
    let dekat = Infinity;
    let id: ObjekId | null = null;
    for (const [nama, kotak] of SENTUH) {
      const p = sinar.intersectBox(kotak, kena);
      const d = p ? p.distanceToSquared(kamera.position) : Infinity;
      if (d < dekat) [dekat, id] = [d, nama];
    }
    return id;
  }
  let seret: { x: number; y: number; sudut: number; tinggi: number; jauh: boolean } | null = null;
  function tekan(e: PointerEvent) {
    seret = { x: e.clientX, y: e.clientY, sudut: tuju.sudut, tinggi: tuju.tinggi, jauh: false };
  }
  function geser(e: PointerEvent) {
    if (!seret) {
      if (e.pointerType === 'mouse') gantiSorot(diBawah(e));
      return;
    }
    const [dx, dy] = [e.clientX - seret.x, e.clientY - seret.y];
    if (!seret.jauh && Math.hypot(dx, dy) < 6) return;
    if (!seret.jauh) {
      seret.jauh = true;
      kanvas.setPointerCapture(e.pointerId);
    }
    tuju.sudut = MathUtils.clamp(seret.sudut + dx * 0.22, ...BATAS_SUDUT);
    // Di layar sentuh, geser tegak tetap menggulir halaman.
    if (e.pointerType === 'mouse')
      tuju.tinggi = MathUtils.clamp(seret.tinggi + dy * 0.12, ...BATAS_TINGGI);
    if (!kini?.terpilih) bebas = { sudut: tuju.sudut, tinggi: tuju.tinggi };
    bangunkan();
  }
  function lepas(e: PointerEvent) {
    if (seret && !seret.jauh && e.type === 'pointerup') {
      const id = diBawah(e);
      if (id) opsi.onPilih(id);
    }
    seret = null;
  }
  const keluar = () => gantiSorot(null);
  function gantiSorot(id: ObjekId | null) {
    if (id === sorot) return;
    sorot = id;
    kanvas.style.cursor = id ? 'pointer' : 'grab';
    opsi.onSorot(id);
    tandai();
  }
  /** Garis tepi benda yang disorot atau dipilih menjadi lebih gelap. */
  function tandai() {
    for (const [id, { grup }] of benda) {
      const bahan = kini?.terpilih === id || sorot === id ? BAHAN.garisAktif : BAHAN.garis;
      grup.traverse((o) => {
        if (o instanceof LineSegments) o.material = bahan;
      });
    }
    bangunkan();
  }
  function sesuaikan() {
    const { clientWidth: w, clientHeight: h } = kanvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    bangunkan();
  }
  const pengamat = new ResizeObserver(sesuaikan);
  pengamat.observe(kanvas);
  kanvas.addEventListener('pointerdown', tekan);
  kanvas.addEventListener('pointermove', geser);
  kanvas.addEventListener('pointerup', lepas);
  kanvas.addEventListener('pointercancel', lepas);
  kanvas.addEventListener('pointerleave', keluar);

  // ---------- Isi ----------
  function pasang(id: ObjekId, b: Benda) {
    const lama = benda.get(id);
    if (lama) buang(lama.grup);
    b.grup.position.y = angkat.get(id) ?? 0;
    benda.set(id, b);
    adegan.add(b.grup);
    renderer.shadowMap.needsUpdate = true;
  }

  return {
    perbarui(isi: Isi) {
      const dulu = kini;
      kini = isi;
      const { keadaan: k } = isi;
      if (dulu?.keadaan.catetin !== k.catetin) pasang('catetin', mejaKasir(k.catetin));
      if (dulu?.keadaan.cekin !== k.cekin) pasang('cekin', papanCekin(k.cekin));
      if (dulu?.keadaan.ramein !== k.ramein) pasang('ramein', etalase(k.ramein));
      if (dulu?.keadaan.siapin !== k.siapin) pasang('siapin', rakBerkas(k.siapin));
      if (dulu?.nama !== isi.nama) {
        if (rangka) buang(rangka);
        rangka = rangkaPapanNama(isi.nama);
        papanCilin.add(rangka);
        renderer.shadowMap.needsUpdate = true;
      }
      if (dulu?.ekspresi !== isi.ekspresi) {
        cilin.ekspresi(isi.ekspresi);
        if (dulu && isi.ekspresi === 'berhasil')
          mainkan(
            'cilin',
            520,
            (p) => (cilin.grup.position.y = TINGGI_CILIN + 0.16 * Math.sin(p * Math.PI)),
          );
      }
      for (const [id, b] of benda) {
        if (dulu && (isi.reaksi[id] ?? 0) > (dulu.reaksi[id] ?? 0) && b.reaksi)
          mainkan(id, MS_REAKSI, b.reaksi);
      }
      if (dulu?.terpilih !== isi.terpilih) arahkan();
      if (dulu?.keadaan !== k || dulu.terpilih !== isi.terpilih) tandai();
      else if (dulu.ekspresi !== isi.ekspresi || dulu.hidup !== isi.hidup) bangunkan();
    },
    /** Dipanggil sekali setelah `perbarui` pertama. Gambar pertama menyusul begitu shadernya siap. */
    async mulai() {
      await renderer.compileAsync(adegan, kamera);
      tersusun = true;
      bangunkan();
    },
    putar(langkah: number) {
      const sudut = MathUtils.clamp(tuju.sudut + langkah, ...BATAS_SUDUT);
      tuju.sudut = sudut;
      if (!kini?.terpilih) bebas = { ...bebas, sudut };
      bangunkan();
    },
    /** Untuk laporan performa. */
    info: () => ({ ...renderer.info.render, ...renderer.info.memory, dpr }),
    buang() {
      cancelAnimationFrame(rAF);
      rAF = -1;
      pengamat.disconnect();
      for (const [nama, f] of [
        ['pointerdown', tekan],
        ['pointermove', geser],
        ['pointerup', lepas],
        ['pointercancel', lepas],
        ['pointerleave', keluar],
      ] as const)
        kanvas.removeEventListener(nama, f as EventListener);
      for (const anak of [...adegan.children]) if (anak instanceof Group) buang(anak);
      matahari.shadow.dispose();
      for (const bahan of Object.values(BAHAN)) bahan.dispose();
      renderer.dispose();
      // Memori GPU langsung kembali, tidak menunggu pembersihan browser.
      renderer.forceContextLoss();
    },
  };
}

export type Dunia = ReturnType<typeof buatDunia>;
export { siapkanFont } from './tekstur.js';

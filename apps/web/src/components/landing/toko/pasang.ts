/**
 * Sisi halaman dari toko 3D: menyerahkan kanvas ke pekerja dan memberi tahu kapan ia menggambar.
 * Apa pun yang gagal di sini membuat hero tetap memakai posternya.
 */
import huruf from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
import type { Kabar, Perintah } from './toko3d.worker.js';

/** Sama dengan token `--dur-3`. */
const PUDAR = 450;

/** Mode hemat data, memori kecil, atau browser tanpa kanvas pekerja: 3D tidak diunduh sama sekali. */
export function sanggup3D() {
  const { connection, deviceMemory = 8 } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  return (
    'transferControlToOffscreen' in HTMLCanvasElement.prototype &&
    deviceMemory > 2 &&
    !connection?.saveData &&
    !connection?.effectiveType?.includes('2g')
  );
}

/** Memasang adegan di atas `poster`. `onHidup(false)` berarti hero kembali ke poster. */
export function pasangToko(poster: HTMLImageElement, onHidup: (hidup: boolean) => void) {
  const wadah = poster.parentElement!;
  const pendengar = new AbortController();
  const { signal } = pendengar;
  let pekerja: Worker | undefined;
  let kotak: DOMRectReadOnly;
  let terlihat = false;
  let dijeda = false;
  let siap = false;

  const kanvas = document.createElement('canvas');
  const kirim = (p: Perintah, alih: Transferable[] = []) => pekerja?.postMessage(p, alih);
  const atur = () => {
    if (siap) kirim({ jenis: 'jalankan', jalan: terlihat && !dijeda && !document.hidden });
  };
  const ukuran = () => ({
    w: kotak.width,
    h: kotak.height,
    dpr: Math.min(devicePixelRatio, 2),
  });

  function lepas() {
    pendengar.abort();
    amatiLetak.disconnect();
    amatiUkuran.disconnect();
    pekerja?.terminate();
    kanvas.remove();
    for (const pudar of poster.getAnimations()) pudar.cancel();
    delete wadah.dataset.hidup;
  }
  function gagal() {
    lepas();
    onHidup(false);
  }

  function mulai() {
    wadah.append(kanvas);
    pekerja = new Worker(new URL('./toko3d.worker.ts', import.meta.url), { type: 'module' });
    pekerja.onerror = gagal;
    pekerja.onmessage = ({ data }: MessageEvent<Kabar>) => {
      if (data === 'gagal') return gagal();
      siap = true;
      kirim({ jenis: 'ukur', ukuran: ukuran() }); // layar bisa sudah diputar selama memuat
      onHidup(true);
      // Pudar silang dari sudut yang sama dengan poster, lalu adegannya mulai bergerak.
      poster.animate({ opacity: [1, 0] }, PUDAR);
      void kanvas.animate({ opacity: [0, 1] }, PUDAR).finished.then(() => {
        if (signal.aborted) return;
        wadah.dataset.hidup = '';
        atur();
      });
    };
    const lepasan = kanvas.transferControlToOffscreen();
    const ringan = !matchMedia('(width >= 900px)').matches;
    kirim(
      {
        jenis: 'mulai',
        kanvas: lepasan,
        ukuran: ukuran(),
        ringan,
        font: new URL(huruf, location.href).href,
      },
      [lepasan],
    );
    amatiUkuran.observe(wadah);
  }

  const amatiUkuran = new ResizeObserver(([e]) => {
    kotak = e!.contentRect;
    if (siap) kirim({ jenis: 'ukur', ukuran: ukuran() });
  });
  const amatiLetak = new IntersectionObserver(([e]) => {
    terlihat = e!.isIntersecting;
    kotak = e!.boundingClientRect;
    if (terlihat && !pekerja) mulai();
    atur();
  });

  document.addEventListener('visibilitychange', atur, { signal });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !terlihat) return;
      kirim({
        jenis: 'lirik',
        x: (e.clientX / innerWidth) * 2 - 1,
        y: (e.clientY / innerHeight) * 2 - 1,
      });
    },
    { signal, passive: true },
  );
  // Poster dulu sampai tampil, supaya unduhan 3D tidak berebut jaringan dengannya.
  void poster
    .decode()
    .catch(() => undefined)
    .then(() => signal.aborted || amatiLetak.observe(wadah));

  return {
    jeda(ya: boolean) {
      dijeda = ya;
      atur();
    },
    lepas,
  };
}

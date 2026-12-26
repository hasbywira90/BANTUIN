import { CaretLeftIcon as Kiri } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon as Kanan } from '@phosphor-icons/react/dist/csr/CaretRight';
import { useEffect, useRef, useState } from 'react';
import { Chip } from '@web/components/umum/Chip.js';
import type { ObjekId } from '../inti/keadaan.js';
import { Penanda, type PropsAdegan } from '../inti/Panggung.js';
import { OBJEK } from '../inti/tata.js';
import { Adegan25d } from '../warung25d/Adegan25d.js';
import './adegan3d.css';
import type { Dunia } from './dunia.js';

type Alasan = 'tanpaWebgl' | 'hematData' | 'memori' | 'gagalMuat' | 'lambat' | 'terputus';

const PESAN: Record<Alasan, string> = {
  tanpaWebgl: 'Tampilan 2D dipakai karena browser ini belum mendukung 3D.',
  hematData: 'Tampilan 2D dipakai karena mode hemat data sedang aktif.',
  memori: 'Tampilan 2D dipakai supaya ringan di perangkat ini.',
  gagalMuat: 'Tampilan 3D belum berhasil dimuat, jadi dipakai tampilan 2D.',
  lambat: 'Tampilan 3D terasa berat di perangkat ini, jadi dipakai tampilan 2D.',
  terputus: 'Tampilan 3D berhenti di perangkat ini, jadi dipakai tampilan 2D.',
};

/** Alasan yang sudah diketahui sebelum kanvas dibuat. */
function alasanDuaDimensi(): Alasan | null {
  const { connection, deviceMemory } = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (connection?.saveData) return 'hematData';
  return deviceMemory && deviceMemory <= 2 ? 'memori' : null;
}

/** Tampilan 2D digambar dulu. Menyalakan driver grafis sebelum itu menunda isi halaman. */
const catPertama = () =>
  new Promise<void>((lanjut) => {
    if (!PerformanceObserver.supportedEntryTypes.includes('paint')) return lanjut();
    const pengamat = new PerformanceObserver((daftar) => {
      if (!daftar.getEntriesByName('first-contentful-paint').length) return;
      pengamat.disconnect();
      lanjut();
    });
    pengamat.observe({ type: 'paint', buffered: true });
  });

/** `?mode=3d` melewati semua pemeriksaan (pengujian), `?mode=2d` memaksa cadangan. */
const modeDariUrl = () => new URLSearchParams(location.search).get('mode');

export function Adegan3d(p: PropsAdegan) {
  const [paksa] = useState(() => modeDariUrl() === '3d');
  const [alasan, setAlasan] = useState(() => (paksa ? null : alasanDuaDimensi()));
  const [mau3d, setMau3d] = useState(() => modeDariUrl() !== '2d' && !alasan);
  /** Terisi setelah gambar 3D pertama tampil. */
  const [dunia, setDunia] = useState<Dunia | null>(null);

  const menyerah = (sebab: Alasan) => {
    setAlasan(sebab);
    setMau3d(false);
    setDunia(null);
  };
  const siap = mau3d && dunia;
  return (
    <>
      <div className="adegan3d" data-siap={siap ? '' : undefined}>
        {!siap && <Adegan25d {...p} />}
        {mau3d && <Kanvas isi={p} paksa={paksa} onSiap={setDunia} onGagal={menyerah} />}
      </div>
      <div className="kendali3d">
        <div className="kendali3d-pilih" role="group" aria-label="Tampilan toko">
          <Chip
            aktif={mau3d}
            onClick={() => {
              setAlasan(null);
              setMau3d(true);
            }}
          >
            3D
          </Chip>
          <Chip
            aktif={!mau3d}
            onClick={() => {
              setAlasan(null);
              setMau3d(false);
              setDunia(null);
            }}
          >
            2D
          </Chip>
        </div>
        <p className="teks-kecil teks-muted" role="status">
          {mau3d ? !siap && 'Memuat tampilan 3D' : alasan && PESAN[alasan]}
        </p>
        {siap && (
          <div className="kendali3d-putar">
            <button
              type="button"
              className="tombol-ikon"
              aria-label="Putar toko ke kiri"
              onClick={() => siap.putar(-14)}
            >
              <Kiri size={22} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="tombol-ikon"
              aria-label="Putar toko ke kanan"
              onClick={() => siap.putar(14)}
            >
              <Kanan size={22} weight="bold" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Kanvas({
  isi,
  paksa,
  onSiap,
  onGagal,
}: {
  isi: PropsAdegan;
  paksa: boolean;
  onSiap: (d: Dunia) => void;
  onGagal: (sebab: Alasan) => void;
}) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const lapis = useRef<HTMLDivElement>(null);
  const dunia = useRef<Dunia | null>(null);
  const terkini = useRef({ isi, onSiap, onGagal });
  const [sorot, setSorot] = useState<ObjekId | null>(null);

  useEffect(() => {
    terkini.current = { isi, onSiap, onGagal };
    dunia.current?.perbarui(isi);
  });

  useEffect(() => {
    const el = kanvas.current!;
    const wadah = lapis.current!;
    const panggung = el.closest<HTMLElement>('.panggung');
    let batal = false;
    const gagal = (sebab: Alasan) => {
      if (!batal) terkini.current.onGagal(sebab);
    };
    const putus = (e: Event) => {
      e.preventDefault();
      gagal('terputus');
    };
    el.addEventListener('webglcontextlost', putus);
    void (async () => {
      await catPertama();
      if (batal) return;
      // Dibuat sebelum three.js diunduh, supaya perangkat tanpa WebGL tidak membayar ukurannya.
      const gl = el.getContext('webgl2', {
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: !paksa,
      });
      if (!gl) return gagal('tanpaWebgl');
      const modul = await import('./dunia.js').catch(() => null);
      if (!modul) return gagal('gagalMuat');
      const bagian = await modul.rakitBagian();
      await modul.siapkanFont();
      // Dibatalkan sebelum kanvas dipakai, supaya satu kanvas tidak pernah punya dua renderer.
      if (batal) return;
      try {
        const d = modul.buatDunia(el, gl, bagian, {
          tenang: matchMedia('(prefers-reduced-motion: reduce)').matches,
          paksa,
          onPilih: (id) => terkini.current.isi.onPilih(id),
          onSorot: setSorot,
          onSiap: () => terkini.current.onSiap(dunia.current!),
          onLambat: () => gagal('lambat'),
          onKamera(keLayar) {
            for (const o of OBJEK) {
              const [x, y] = keLayar(o.id === 'cilin' ? [1.6, 1.6, 7.2] : o.penanda);
              if (o.id === 'cilin') {
                panggung?.style.setProperty('--cilin-x', `${x * 100}%`);
                panggung?.toggleAttribute('data-cilin-jauh', Math.abs(x - 0.5) > 0.12 || y < -0.05);
                continue;
              }
              const { style } = wadah.querySelector<HTMLElement>(`[data-objek=${o.id}]`)!;
              style.left = `${x * 100}%`;
              style.top = `${y * 100}%`;
            }
          },
        });
        dunia.current = d;
        await modul.jeda();
        if (batal) return;
        d.perbarui(terkini.current.isi);
        await modul.jeda();
        if (batal) return;
        await d.mulai();
      } catch {
        gagal('tanpaWebgl');
      }
    })();
    return () => {
      batal = true;
      el.removeEventListener('webglcontextlost', putus);
      dunia.current?.buang();
      dunia.current = null;
      panggung?.style.removeProperty('--cilin-x');
      panggung?.removeAttribute('data-cilin-jauh');
    };
  }, [paksa]);

  return (
    <div className="kanvas3d" data-dekat={isi.terpilih ?? undefined}>
      <canvas ref={kanvas} aria-hidden="true" />
      <Penanda ref={lapis} terpilih={isi.terpilih} sorot={sorot} onPilih={isi.onPilih} />
      {isi.children}
    </div>
  );
}

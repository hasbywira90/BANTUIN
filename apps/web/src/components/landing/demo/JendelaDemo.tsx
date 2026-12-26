import { lazy, Suspense, useId, useRef, useState, type ComponentType } from 'react';
import { Link } from 'react-router';
import { IkonModul, type ModulId } from '../../../ilustrasi/ikon-modul.js';
import { TabCatetin } from './TabCatetin.js';

const TabGagal = () => (
  <p className="demo-isi demo-tunggu" role="alert">
    Contoh ini gagal dimuat. Muat ulang halaman ya, Kak.
  </p>
);

/** Tab yang diunduh saat dibuka. Unduhan yang gagal cukup mengganti isi tab, bukan seluruh landing. */
const malas = (muat: () => Promise<ComponentType>) =>
  lazy(async () => ({ default: await muat().catch(() => TabGagal) }));

// Hanya Catetin yang ikut termuat bersama jendela, karena hero langsung mengarah ke sana.
const TAB: ReadonlyArray<{ id: ModulId; nama: string; Isi: ComponentType }> = [
  { id: 'catetin', nama: 'Catetin', Isi: TabCatetin },
  { id: 'cekin', nama: 'Cekin', Isi: malas(async () => (await import('./TabCekin.js')).TabCekin) },
  {
    id: 'ramein',
    nama: 'Ramein',
    Isi: malas(async () => (await import('./TabRamein.js')).TabRamein),
  },
  {
    id: 'siapin',
    nama: 'Siapin',
    Isi: malas(async () => (await import('./TabSiapin.js')).TabSiapin),
  },
];

/**
 * Jendela demo "coba Cilin" (design-brief 5.2, LAN-06, ADR-015). Tanpa AI, tanpa simpan data.
 * Panel yang pernah dibuka tetap terpasang (hidden) agar keadaan tiap tab terjaga saat berpindah.
 */
export default function JendelaDemo({ tab, onTab }: { tab: ModulId; onTab: (m: ModulId) => void }) {
  const idDasar = useId();
  const daftar = useRef<HTMLDivElement>(null);
  const [dibuka, setDibuka] = useState([tab]);
  if (!dibuka.includes(tab)) setDibuka([...dibuka, tab]);

  const geser = (e: React.KeyboardEvent, i: number) => {
    const n = TAB.length;
    const ke =
      e.key === 'ArrowRight'
        ? (i + 1) % n
        : e.key === 'ArrowLeft'
          ? (i + n - 1) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : -1;
    if (ke < 0) return;
    e.preventDefault();
    onTab(TAB[ke]!.id);
    daftar.current?.querySelectorAll<HTMLElement>('[role=tab]')[ke]?.focus();
  };

  return (
    <>
      <div className="jendela-demo">
        <div className="jendela-bilah">
          <span className="titik-tiga" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="jendela-alamat">bantuin.app · Warung Bu Rina</span>
          <span className="lencana-demo-label">
            <span aria-hidden="true">●</span> Mode demo · tanpa AI
          </span>
        </div>
        <div
          className="demo-tab baris-gulir"
          role="tablist"
          aria-label="Modul BANTUIN"
          ref={daftar}
          data-lenis-prevent-horizontal
        >
          {TAB.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`${idDasar}-t-${t.id}`}
              aria-selected={t.id === tab}
              aria-controls={`${idDasar}-p-${t.id}`}
              tabIndex={t.id === tab ? 0 : -1}
              className={['demo-tab-btn', t.id === tab && 'demo-tab-aktif']
                .filter(Boolean)
                .join(' ')}
              style={{ '--warna-modul': `var(--m-${t.id})` } as React.CSSProperties}
              onClick={() => onTab(t.id)}
              onKeyDown={(e) => geser(e, i)}
            >
              <IkonModul modul={t.id} ukuran={20} />
              {t.nama}
            </button>
          ))}
        </div>
        {TAB.map((t) => (
          <div
            key={t.id}
            role="tabpanel"
            id={`${idDasar}-p-${t.id}`}
            aria-labelledby={`${idDasar}-t-${t.id}`}
            hidden={t.id !== tab}
          >
            {dibuka.includes(t.id) && (
              <Suspense
                fallback={
                  <p className="demo-isi demo-tunggu" role="status">
                    Sebentar ya, Kak. Contohnya sedang dimuat.
                  </p>
                }
              >
                <t.Isi />
              </Suspense>
            )}
          </div>
        ))}
      </div>
      <div className="jendela-kaki">
        <p className="teks-kecil teks-muted">
          Contoh data. Di aplikasi, kalimat bebasmu diproses AI dan selalu kamu cek dulu.
        </p>
        <Link className="tombol tombol-aksen tombol-sm" to="/app">
          Coba di aplikasi
        </Link>
      </div>
    </>
  );
}

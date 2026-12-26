import {
  useEffect,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import type { Ekspresi } from '@bantuin/shared';
import { IkonModul } from '@web/ilustrasi/ikon-modul.js';
import { ceritakan, type Keadaan, type ObjekId } from './keadaan.js';
import { OBJEK, type Titik } from './tata.js';
import type { Toko } from './useToko.js';

export interface PropsAdegan {
  keadaan: Keadaan;
  nama: string;
  ekspresi: Ekspresi;
  terpilih: ObjekId | null;
  reaksi: Toko['reaksi'];
  /** `false`: gerak sekitar (uap, ekor kucing, daun) berhenti. */
  hidup: boolean;
  onPilih: (id: ObjekId) => void;
  /** Label yang menempel di sudut gambar. */
  children?: ReactNode;
}

const NAMA_BAWAAN = 'Usaha Kakak';
const MS_DIAM = 30_000;

/** Gerak sekitar berhenti saat tidak terlihat atau 30 detik tanpa sentuhan, supaya hemat baterai. */
function useHidup(wadah: HTMLElement | null, izin: boolean) {
  const [terlihat, setTerlihat] = useState(true);
  const [aktif, setAktif] = useState(true);
  useEffect(() => {
    if (!wadah) return;
    let t: ReturnType<typeof setTimeout>;
    const bangun = () => {
      setAktif(true);
      clearTimeout(t);
      t = setTimeout(() => setAktif(false), MS_DIAM);
    };
    let diLayar = true;
    const periksa = () => setTerlihat(diLayar && !document.hidden);
    const pengamat = new IntersectionObserver(([e]) => {
      diLayar = e!.isIntersecting;
      periksa();
    });
    pengamat.observe(wadah);
    bangun();
    document.addEventListener('visibilitychange', periksa);
    addEventListener('pointerdown', bangun);
    addEventListener('keydown', bangun);
    return () => {
      clearTimeout(t);
      pengamat.disconnect();
      document.removeEventListener('visibilitychange', periksa);
      removeEventListener('pointerdown', bangun);
      removeEventListener('keydown', bangun);
    };
  }, [wadah]);
  return izin && terlihat && aktif;
}

export function Panggung({
  toko,
  Adegan,
  gerak,
  judul,
}: {
  toko: Toko;
  Adegan: ComponentType<PropsAdegan>;
  gerak: boolean;
  judul: string;
}) {
  const [wadah, setWadah] = useState<HTMLElement | null>(null);
  const hidup = useHidup(wadah, gerak);
  const { keadaan: k, kabar, terpilih } = toko;
  const nama = k.nama ?? NAMA_BAWAAN;
  const ucapan = toko.gagal
    ? 'Datanya belum bisa kubaca, Kak.'
    : (kabar?.teks ?? ceritakan(k, terpilih ?? 'cilin'));
  return (
    <section className="panggung" ref={setWadah} aria-label={judul} aria-busy={toko.memuat}>
      <p className="sr-only">
        Toko {nama}. {OBJEK.map((o) => `${o.benda}: ${ceritakan(k, o.id)}`).join(' ')}
      </p>
      {/* Balon berada di alur halaman, di atas kepala Cilin, supaya teks besar tidak menutupi toko. */}
      <div className="balon-ruang" aria-hidden="true">
        <p className="balon" key={ucapan}>
          {ucapan}
        </p>
      </div>
      <Adegan
        keadaan={k}
        nama={nama}
        ekspresi={toko.gagal ? 'ragu' : kabar ? 'berhasil' : 'senang'}
        terpilih={terpilih}
        reaksi={toko.reaksi}
        hidup={hidup}
        onPilih={toko.pilih}
      >
        {toko.sumber === 'contoh' && <p className="label-contoh">Data contoh</p>}
      </Adegan>
    </section>
  );
}

/**
 * Penanda di atas benda. Tidak masuk urutan Tab: tombol di bawah panggung adalah kendali utamanya.
 * Adegan 2.5D mengisi `letak`; adegan 3D menggeser lewat `ref`.
 */
export function Penanda({
  terpilih,
  sorot,
  letak,
  onPilih,
  ref,
}: {
  terpilih: ObjekId | null;
  sorot: ObjekId | null;
  letak?: (penanda: Titik) => CSSProperties;
  onPilih: (id: ObjekId) => void;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div className="penanda-lapis" ref={ref} aria-hidden="true">
      {OBJEK.map(
        (o) =>
          o.id !== 'cilin' && (
            <button
              key={o.id}
              type="button"
              tabIndex={-1}
              className="penanda"
              data-objek={o.id}
              data-aktif={terpilih === o.id || sorot === o.id || undefined}
              style={letak?.(o.penanda)}
              onClick={() => onPilih(o.id)}
            >
              <IkonModul modul={o.id} ukuran={24} />
            </button>
          ),
      )}
    </div>
  );
}

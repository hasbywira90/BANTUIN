import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { CaretRightIcon as CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { DownloadSimpleIcon as DownloadSimple } from '@phosphor-icons/react/dist/csr/DownloadSimple';
import { GearIcon as Gear } from '@phosphor-icons/react/dist/csr/Gear';
import { InfoIcon as Info } from '@phosphor-icons/react/dist/csr/Info';
import {
  aksiTerdeteksi,
  mingguBerjalan,
  type HasilCekin,
  type KodeAksi,
  type Minggu,
  type Temuan,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazy, Suspense, useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { BukuWarung, Pintasan } from '../../components/beranda/BukuWarung.js';
import {
  perluPengingatEkspor,
  pilihSaran,
  pesanSaran,
  type Saran,
} from '../../components/beranda/saran.js';
import { DaftarRencana } from '../../components/cekin/DaftarRencana.js';
import { KartuKondisi } from '../../components/cekin/KartuKondisi.js';
import { Cilin } from '../../components/cilin/Cilin.js';
import { Eyebrow } from '../../components/umum/Eyebrow.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import '../../components/beranda/beranda.css';
import { db } from '../../db/db.js';
import { muatTemuan, type Keuangan } from '../../db/keuangan.js';
import { cekinTerakhir } from '../../db/profil.js';
import { kumpulkanFakta } from '../../hooks/useKemajuan.js';
import { IkonModul } from '../../ilustrasi/ikon-modul.js';
import { tanggalPanjang } from '../../lib/format.js';
import { eksporTerakhir, sudahTutupToko } from '../../lib/jejak.js';
import { MODUL } from '../../lib/modul.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';
import { bacaMinggu, KUNCI_SAPAAN, type muatRingkasan } from './ringkasan.js';

export { KUNCI_SAPAAN } from './ringkasan.js';

/** Ilustrasi Jalan Cilin di kaki kartu sapaan; dimuat terpisah agar JS awal tetap ringan. */
const JalanLatar = lazy(async () => {
  const { JalanCilin } = await import('../../ilustrasi/JalanCilin.js');
  return { default: () => <JalanCilin varian="latar" /> };
});

/** Beranda (DESIGN 8.1, 8.2): sapaan pertama, lalu buku kas, rencana, saran Cilin dan kondisi usaha. */
export function Beranda() {
  // Dibaca sekali saat dibuka: tombol sapaan langsung pindah halaman, jadi layar ini tidak ikut berganti.
  const [sapaanSelesai] = useState(() => localStorage.getItem(KUNCI_SAPAAN) === '1');
  return sapaanSelesai ? <RingkasanBeranda /> : <SapaanPertama />;
}

function SapaanPertama() {
  const selesaikan = () => localStorage.setItem(KUNCI_SAPAAN, '1');
  return (
    <section className="sapaan beranda-hero" aria-labelledby="judul-sapaan">
      <Eyebrow>Teman usaha kecilmu</Eyebrow>
      <Cilin ekspresi="senang" ukuran="kosong" />
      <h1 id="judul-sapaan" className="kepala-modul-judul">
        Halo Kak, <em>aku Cilin!</em>
      </h1>
      <p className="kepala-modul-lede">
        Aku bantu cek usaha, bikin konten, nyatat, dan nyiapin berkas.
      </p>
      <ul className="sapaan-modul" aria-label="Yang bisa dibantu">
        {MODUL.map((m) => (
          <li key={m.id} className={`warna-${m.id}`}>
            <IkonModul modul={m.id} ukuran={32} />
            <span>{m.nama}</span>
          </li>
        ))}
      </ul>
      <div className="tumpuk sapaan-aksi">
        <Link className="tombol tombol-utama tombol-penuh" to="/app/cekin" onClick={selesaikan}>
          Cek kondisi usahaku
        </Link>
        <Link className="tombol tombol-garis tombol-penuh" to="/app/catetin" onClick={selesaikan}>
          Langsung coba Catetin
        </Link>
      </div>
      <p className="catatan-privasi">
        <Info size={20} weight="bold" aria-hidden="true" />
        <span>{TEKS.privasi}</span>
      </p>
      <div className="beranda-hero-latar" aria-hidden="true">
        <Suspense fallback={null}>
          <JalanLatar />
        </Suspense>
      </div>
    </section>
  );
}

function RingkasanBeranda() {
  const hari = hariIni();
  const awal = useLoaderData<typeof muatRingkasan>();
  const keuangan = useLiveQuery(
    () => bacaMinggu(hari),
    [hari],
    awal?.hari === hari ? awal.keuangan : undefined,
  );

  return (
    <div className="beranda">
      <header className="salam-beranda">
        <div>
          <time dateTime={hari}>{tanggalPanjang(hari)}</time>
          <h1>Halo, Kak!</h1>
        </div>
        <Link
          className="tombol-ikon tombol-ikon-kartu"
          to="/app/pengaturan"
          aria-label="Pengaturan"
        >
          <Gear size={24} aria-hidden />
        </Link>
      </header>
      {keuangan === null ? (
        <GagalBaca />
      ) : (
        <div className="beranda-kolom">
          <BukuWarung keuangan={keuangan} />
          <Pintasan sudah={sudahTutupToko(hari)} />
        </div>
      )}
      {keuangan && (
        <Aktivitas
          hari={hari}
          keuangan={keuangan}
          kosong={awal?.hari === hari && awal?.kosong === true}
        />
      )}
    </div>
  );
}

function GagalBaca() {
  return (
    <div role="alert" className="kosong">
      <Cilin ekspresi="ragu" dekoratif />
      <p>Data di perangkat ini belum bisa dibaca, Kak.</p>
      <Tombol onClick={() => window.location.reload()}>Muat ulang</Tombol>
    </div>
  );
}

/** Tanggal pembuatan pertama serta jejak tugas mencakup semua minggu, termasuk data pribadi.
 * Riwayat ini tidak ikut menentukan angka buku kas. */
async function bacaAktivitas(hari: string) {
  const [riwayat, cekin, temuan] = await Promise.all([
    db.transaksi.toArray(),
    cekinTerakhir(),
    muatTemuan(hari),
  ]);
  const dataPertama = riwayat.reduce<string | null>(
    (min, t) => (min === null || t.dibuatPada < min ? t.dibuatPada : min),
    null,
  );
  const terdeteksi = cekin ? aksiTerdeteksi(await kumpulkanFakta(riwayat)) : new Set<KodeAksi>();
  return { cekin, dataPertama, terdeteksi, temuan };
}

const AKTIVITAS_KOSONG = {
  cekin: undefined,
  dataPertama: null,
  terdeteksi: new Set<KodeAksi>(),
  temuan: [] as Temuan[],
};

function Aktivitas({
  hari,
  keuangan,
  kosong,
}: {
  hari: string;
  keuangan: Keuangan;
  kosong: boolean;
}) {
  const data = useLiveQuery(
    () => bacaAktivitas(hari).catch(() => null),
    [hari],
    kosong ? AKTIVITAS_KOSONG : undefined,
  );
  if (data === null) return <GagalBaca />;
  if (!data)
    return (
      <p className="teks-kecil teks-muted" role="status">
        Memuat saran Cilin…
      </p>
    );
  const { cekin, terdeteksi, dataPertama, temuan } = data;
  const minggu = cekin ? mingguBerjalan(cekin.dibuatPada.slice(0, 10), hari) : 1;
  const saran = pilihSaran(cekin?.rencana ?? null, terdeteksi, minggu, temuan);
  return (
    <>
      <div className="beranda-kolom">
        {cekin && <Rencana cekin={cekin} minggu={minggu} terdeteksi={terdeteksi} />}
        <SaranCilin saran={saran} adaPenjualan={keuangan.laporan.pemasukan > 0} />
      </div>
      <PengingatEkspor dataPertama={dataPertama} />
      <nav className="modul-beranda" aria-labelledby="judul-modul">
        <h2 id="judul-modul">Mau dibantu apa?</h2>
        <div>
          {MODUL.map((m) => (
            <Link key={m.id} to={'/app/' + m.id}>
              <IkonModul modul={m.id} ukuran={38} />
              {m.nama}
            </Link>
          ))}
        </div>
      </nav>
      {cekin && <Kondisi cekin={cekin} />}
    </>
  );
}

function SaranCilin({ saran, adaPenjualan }: { saran: Saran; adaPenjualan: boolean }) {
  const isi = pesanSaran(saran, adaPenjualan);
  return (
    <aside className="saran-beranda" aria-label="Saran Cilin" data-testid="saran-cilin">
      <Cilin ekspresi={saran.jenis === 'beres' ? 'berhasil' : 'senang'} dekoratif />
      <div>
        <p>{isi.teks}</p>
        <Link to={isi.ke}>
          {isi.aksi} <ArrowRight size={18} weight="bold" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}

function Kondisi({ cekin }: { cekin: HasilCekin }) {
  return (
    <section className="kondisi-beranda" aria-labelledby="judul-kondisi">
      <div className="kepala-halaman">
        <h2 id="judul-kondisi">Kondisi usaha</h2>
        <Link className="tombol tombol-teks tombol-sm" to="/app/cekin?ulang=1">
          Ulangi cek
        </Link>
      </div>
      <KartuKondisi status={cekin.status} alasan={cekin.alasan} />
    </section>
  );
}

function Rencana({
  cekin,
  minggu,
  terdeteksi,
}: {
  cekin: HasilCekin;
  minggu: Minggu;
  terdeteksi: ReadonlySet<KodeAksi>;
}) {
  const tampilkanToast = useToast();
  const langkah = cekin.rencana.filter((l) => l.minggu === minggu);
  const jumlah = langkah.filter((l) => l.selesai || terdeteksi.has(l.aksiId as KodeAksi)).length;
  async function ubahSelesai(aksiId: string, selesai: boolean) {
    try {
      await db.transaction('rw', db.cekin, async () => {
        const terbaru = await db.cekin.get(cekin.id);
        if (terbaru)
          await db.cekin.update(cekin.id, {
            rencana: terbaru.rencana.map((l) => (l.aksiId === aksiId ? { ...l, selesai } : l)),
          });
      });
    } catch {
      tampilkanToast({ pesan: 'Perubahan belum tersimpan. Coba lagi ya, Kak.' });
    }
  }

  return (
    <details className="rencana-beranda">
      <summary>
        <span>Rencana minggu ini</span>
        <span className="hitung-langkah">
          {jumlah} dari {langkah.length} <span className="sr-only">langkah selesai</span>
          <CaretRight size={16} weight="bold" aria-hidden />
        </span>
        <span className="progres-minggu" aria-hidden>
          {langkah.map((l, i) => (
            <span key={l.aksiId} data-penuh={i < jumlah || undefined} />
          ))}
        </span>
        <span className="minggu-ke">Minggu {minggu} dari 4</span>
      </summary>
      <DaftarRencana
        rencana={cekin.rencana}
        terdeteksi={terdeteksi}
        minggu={minggu}
        onUbahSelesai={ubahSelesai}
      />
      <Link className="tautan-panah" to="/app/cekin">
        Lihat rencana lengkap <span className="sr-only">30 hari</span>
        <ArrowRight size={16} weight="bold" aria-hidden />
      </Link>
    </details>
  );
}

function PengingatEkspor({ dataPertama }: { dataPertama: string | null }) {
  const tampilkanToast = useToast();
  const [disembunyikan, setDisembunyikan] = useState(false);
  const [mengekspor, setMengekspor] = useState(false);
  if (
    disembunyikan ||
    !perluPengingatEkspor({ dataPertama, eksporTerakhir: eksporTerakhir(), sekarang: new Date() })
  ) {
    return null;
  }
  return (
    <div className="peringatan pengingat-ekspor" role="note">
      <DownloadSimple size={20} weight="bold" aria-hidden="true" />
      <span className="tumpuk-rapat">
        <span>Sudah seminggu lebih belum ada cadangan. Data hanya ada di HP ini, Kak.</span>
        <span className="baris">
          <Tombol
            varian="garis"
            ukuran="sm"
            memuat={mengekspor}
            onClick={async () => {
              setMengekspor(true);
              try {
                await (await import('../../db/ekspor.js')).unduhEkspor();
                setDisembunyikan(true);
                tampilkanToast({ pesan: 'Cadangan diunduh.' });
              } catch {
                tampilkanToast({ pesan: 'Cadangan belum bisa diunduh. Coba lagi ya, Kak.' });
              } finally {
                setMengekspor(false);
              }
            }}
          >
            Ekspor sekarang
          </Tombol>
          <Tombol
            varian="teks"
            ukuran="sm"
            disabled={mengekspor}
            onClick={() => setDisembunyikan(true)}
          >
            Nanti saja
          </Tombol>
        </span>
      </span>
    </div>
  );
}

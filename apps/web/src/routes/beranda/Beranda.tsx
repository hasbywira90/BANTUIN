import { ArrowDownLeftIcon as ArrowDownLeft } from '@phosphor-icons/react/dist/csr/ArrowDownLeft';
import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { ArrowUpRightIcon as ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight';
import { DownloadSimpleIcon as DownloadSimple } from '@phosphor-icons/react/dist/csr/DownloadSimple';
import { GearIcon as Gear } from '@phosphor-icons/react/dist/csr/Gear';
import { InfoIcon as Info } from '@phosphor-icons/react/dist/csr/Info';
import { NotePencilIcon as NotePencil } from '@phosphor-icons/react/dist/csr/NotePencil';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import { mingguBerjalan, type HasilCekin } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router';
import { isiTemuan, perluPengingatEkspor, pilihSaran } from '../../components/beranda/saran.js';
import { labelSelisih, labelUntung } from '../../components/catetin/RingkasUang.js';
import { DaftarRencana } from '../../components/cekin/DaftarRencana.js';
import { KartuKondisi } from '../../components/cekin/KartuKondisi.js';
import { Cilin } from '../../components/cilin/Cilin.js';
import { Eyebrow } from '../../components/umum/Eyebrow.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { UbinModul } from '../../components/umum/UbinModul.js';
import '../../components/beranda/beranda.css';
import { db } from '../../db/db.js';
import { eksporTerakhir, unduhEkspor } from '../../db/ekspor.js';
import { muatKeuangan, muatTemuan } from '../../db/keuangan.js';
import { cekinTerakhir } from '../../db/profil.js';
import { useAksiTerdeteksi } from '../../hooks/useKemajuan.js';
import { rupiah, tanggalPanjang } from '../../lib/format.js';
import { sudahTutupToko } from '../../lib/jejak.js';
import { MODUL } from '../../lib/modul.js';
import { IkonModul } from '../../ilustrasi/ikon-modul.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';

export const KUNCI_SAPAAN = 'bantuin:sapaanSelesai';

/** Ilustrasi Jalan Cilin di kaki kartu sapaan; dimuat terpisah agar JS awal tetap ringan. */
const JalanLatar = lazy(async () => {
  const { JalanCilin } = await import('../../ilustrasi/JalanCilin.js');
  return { default: () => <JalanCilin varian="latar" /> };
});

/** Beranda (DESIGN 8.1, 8.2): sapaan pertama, lalu saran Cilin, Kartu Kondisi, rencana, ringkasan. */
export function Beranda() {
  const [sapaanSelesai, setSapaanSelesai] = useState(
    () => localStorage.getItem(KUNCI_SAPAAN) === '1',
  );
  const selesaikan = () => {
    localStorage.setItem(KUNCI_SAPAAN, '1');
    setSapaanSelesai(true);
  };

  if (!sapaanSelesai) return <SapaanPertama onSelesai={selesaikan} />;
  return <RingkasanBeranda />;
}

function SapaanPertama({ onSelesai }: { onSelesai: () => void }) {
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
        <Link className="tombol tombol-utama tombol-penuh" to="/app/cekin" onClick={onSelesai}>
          Cek kondisi usahaku
        </Link>
        <Link className="tombol tombol-garis tombol-penuh" to="/app/catetin" onClick={onSelesai}>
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
  const data = useLiveQuery(async () => {
    const [transaksi, cekin, uang] = await Promise.all([
      db.transaksi.toArray(),
      cekinTerakhir(),
      muatKeuangan('mingguan', hariIni()),
    ]);
    const pertama = transaksi.reduce<string | null>(
      (min, t) => (min === null || t.dibuatPada < min ? t.dibuatPada : min),
      null,
    );
    return {
      laporan: uang.laporan,
      untung: uang.untung,
      cekin: cekin ?? null,
      dataPertama: pertama,
    };
  }, []);

  if (!data) return null;
  const { laporan, cekin } = data;
  // Untung hanya ditampilkan bila modalnya diketahui; selain itu sisa uang, dengan label jujur.
  const { untung, tanpaHpp } = data.untung;
  const angkaUtama = untung === null ? laporan.selisihKas : Math.round(untung);
  return (
    <div className="beranda">
      <section className="beranda-hero" aria-labelledby="judul-beranda">
        <div className="beranda-hero-atas">
          <div className="kepala-modul-teks">
            <Eyebrow>{tanggalPanjang(hariIni())}</Eyebrow>
            <h1 id="judul-beranda" className="kepala-modul-judul">
              Halo, <em>Kak!</em>
            </h1>
            <p className="kepala-modul-lede">
              {laporan.jumlahTransaksi > 0
                ? 'Ini ringkasan usaha Kakak minggu ini.'
                : 'Belum ada catatan minggu ini. Cukup ceritakan satu penjualan ke Cilin.'}
            </p>
          </div>
          <Link
            className="tombol-ikon tombol-ikon-kartu"
            to="/app/pengaturan"
            aria-label="Pengaturan"
          >
            <Gear size={24} aria-hidden="true" />
          </Link>
        </div>
        {laporan.jumlahTransaksi > 0 ? (
          <dl className="statistik-minggu">
            <div className="stat stat-utama">
              <dt>
                {untung === null ? labelSelisih(angkaUtama) : labelUntung(angkaUtama)} minggu ini
              </dt>
              <dd
                className={untung !== null && angkaUtama < 0 ? 'uang uang-rugi' : 'uang'}
                data-testid="untung-minggu"
              >
                {rupiah(Math.abs(angkaUtama))}
              </dd>
              {untung !== null && tanpaHpp.length > 0 && (
                <span className="teks-kecil teks-muted">
                  Belum termasuk {tanpaHpp.length} produk tanpa HPP
                </span>
              )}
              <Link className="tautan-panah" to="/app/catetin/laporan">
                Lihat laporan
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </Link>
            </div>
            <div className="stat">
              <dt>
                <ArrowDownLeft size={16} weight="bold" aria-hidden="true" className="stat-masuk" />
                Masuk
              </dt>
              <dd className="uang">{rupiah(laporan.pemasukan)}</dd>
            </div>
            <div className="stat">
              <dt>
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="stat-keluar" />
                Keluar
              </dt>
              <dd className="uang">{rupiah(laporan.pengeluaran)}</dd>
            </div>
          </dl>
        ) : (
          <Link className="tombol tombol-utama beranda-hero-aksi" to="/app/catetin">
            <NotePencil size={20} aria-hidden="true" />
            Catat penjualan
          </Link>
        )}
        <div className="beranda-hero-latar" aria-hidden="true">
          <Suspense fallback={null}>
            <JalanLatar />
          </Suspense>
        </div>
      </section>
      <PengingatEkspor dataPertama={data.dataPertama} />
      <div className="beranda-kisi">
        <div className="beranda-kolom">
          <SaranCilin cekin={cekin} />
          {cekin && <KartuTutupToko />}
          {cekin && <Kondisi cekin={cekin} />}
        </div>
        <div className="beranda-kolom">
          {cekin ? <Rencana cekin={cekin} /> : <KartuTutupToko />}
        </div>
      </div>
      <section className="tumpuk" aria-labelledby="judul-modul">
        <div className="kepala-seksi">
          <Eyebrow>Modul</Eyebrow>
          <h2 id="judul-modul" className="judul-seksi">
            Mau dibantu <em>apa hari ini?</em>
          </h2>
        </div>
        <div className="kisi-modul">
          {MODUL.map((m) => (
            <UbinModul key={m.id} modul={m} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SaranCilin({ cekin }: { cekin: HasilCekin | null }) {
  const terdeteksi = useAksiTerdeteksi();
  const minggu = cekin ? mingguBerjalan(cekin.dibuatPada.slice(0, 10), hariIni()) : 1;
  const temuan = useLiveQuery(() => muatTemuan(hariIni()), []);
  const saran = pilihSaran(cekin?.rencana ?? null, terdeteksi, minggu, temuan);

  const isi =
    saran.jenis === 'temuan'
      ? isiTemuan(saran.temuan)
      : saran.jenis === 'cekin'
        ? {
            teks: 'Yuk cek kondisi usaha dulu, biar aku tahu harus bantu dari mana.',
            ke: '/app/cekin',
            aksi: 'Cek kondisi usahaku',
          }
        : saran.jenis === 'langkah'
          ? {
              teks: `Hari ini kita mulai dari: ${saran.aksi.judul.toLowerCase()}, ya.`,
              ke: saran.aksi.rute,
              aksi: 'Mulai sekarang',
            }
          : {
              teks: 'Semua langkah rencana sudah beres. Hebat, Kak! Tetap catat penjualan tiap hari ya.',
              ke: '/app/catetin',
              aksi: 'Catat sekarang',
            };

  return (
    <Kartu className="tumpuk kartu-saran" data-testid="saran-cilin">
      <p className="label-mono">Saran Cilin hari ini</p>
      <div className="saran-isi">
        <Cilin ekspresi={saran.jenis === 'beres' ? 'berhasil' : 'senang'} dekoratif />
        <p className="saran-gelembung">{isi.teks}</p>
      </div>
      <Link className="tombol tombol-utama tombol-penuh" to={isi.ke}>
        {isi.aksi}
      </Link>
    </Kartu>
  );
}

function Kondisi({ cekin }: { cekin: HasilCekin }) {
  return (
    <section className="tumpuk" aria-labelledby="judul-kondisi">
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

function Rencana({ cekin }: { cekin: HasilCekin }) {
  const terdeteksi = useAksiTerdeteksi();
  const minggu = mingguBerjalan(cekin.dibuatPada.slice(0, 10), hariIni());
  const ubahSelesai = (aksiId: string, selesai: boolean) =>
    db.cekin.update(cekin.id, {
      rencana: cekin.rencana.map((l) => (l.aksiId === aksiId ? { ...l, selesai } : l)),
    });

  return (
    <section className="tumpuk" aria-labelledby="judul-rencana">
      <div className="kepala-halaman">
        <h2 id="judul-rencana">Rencana 30 hari</h2>
        <span className="pil-minggu">Minggu {minggu} dari 4</span>
      </div>
      <DaftarRencana
        rencana={cekin.rencana}
        terdeteksi={terdeteksi}
        minggu={minggu}
        onUbahSelesai={ubahSelesai}
      />
      <Link className="tautan-panah" to="/app/cekin">
        Lihat rencana lengkap
        <ArrowRight size={16} weight="bold" aria-hidden="true" />
      </Link>
    </section>
  );
}

function PengingatEkspor({ dataPertama }: { dataPertama: string | null }) {
  const tampilkanToast = useToast();
  const [disembunyikan, setDisembunyikan] = useState(false);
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
            onClick={async () => {
              await unduhEkspor();
              setDisembunyikan(true);
              tampilkanToast({ pesan: 'Cadangan diunduh.' });
            }}
          >
            Ekspor sekarang
          </Tombol>
          <Tombol varian="teks" ukuran="sm" onClick={() => setDisembunyikan(true)}>
            Nanti saja
          </Tombol>
        </span>
      </span>
    </div>
  );
}

/** Pintu masuk ritual harian Tutup Toko (CAT-12). */
function KartuTutupToko() {
  const sudah = sudahTutupToko(hariIni());
  return (
    <Kartu className="tumpuk-rapat kartu-aksi warna-catetin" data-testid="kartu-tutup-toko">
      <div className="kartu-aksi-kepala">
        <span className="ikon-bulat" aria-hidden="true">
          <Storefront size={24} weight="duotone" />
        </span>
        <h2>{sudah ? 'Toko sudah ditutup hari ini' : 'Tutup toko hari ini'}</h2>
      </div>
      <p className="teks-kecil teks-muted">
        {sudah
          ? 'Mantap, Kak. Rekap dan promo besok sudah siap.'
          : 'Lengkapi catatan, lihat untung hari ini, dan siapkan promo buat besok.'}
      </p>
      <Link
        className={sudah ? 'tombol tombol-garis tombol-penuh' : 'tombol tombol-utama tombol-penuh'}
        to="/app/catetin/tutup"
      >
        {sudah ? 'Lihat rekap' : 'Mulai tutup toko'}
      </Link>
    </Kartu>
  );
}

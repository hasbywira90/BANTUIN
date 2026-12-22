import { DownloadSimpleIcon as DownloadSimple } from '@phosphor-icons/react/dist/csr/DownloadSimple';
import { GearIcon as Gear } from '@phosphor-icons/react/dist/csr/Gear';
import { InfoIcon as Info } from '@phosphor-icons/react/dist/csr/Info';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import { mingguBerjalan, susunLaporan, type HasilCekin } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router';
import { perluPengingatEkspor, pilihSaran } from '../../components/beranda/saran.js';
import { DaftarRencana } from '../../components/cekin/DaftarRencana.js';
import { KartuKondisi } from '../../components/cekin/KartuKondisi.js';
import { Cilin } from '../../components/cilin/Cilin.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { eksporTerakhir, unduhEkspor } from '../../db/ekspor.js';
import { cekinTerakhir } from '../../db/profil.js';
import { useAksiTerdeteksi } from '../../hooks/useKemajuan.js';
import { rupiah } from '../../lib/format.js';
import { sudahTutupToko } from '../../lib/jejak.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';

export const KUNCI_SAPAAN = 'bantuin:sapaanSelesai';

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
    <section className="sapaan" aria-labelledby="judul-sapaan">
      <Cilin ekspresi="senang" ukuran="kosong" />
      <h1 id="judul-sapaan">Halo Kak, aku Cilin!</h1>
      <p>Aku bantu cek usaha, bikin konten, nyatat, dan nyiapin berkas.</p>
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
    </section>
  );
}

function RingkasanBeranda() {
  const data = useLiveQuery(async () => {
    const [transaksi, cekin] = await Promise.all([db.transaksi.toArray(), cekinTerakhir()]);
    const pertama = transaksi.reduce<string | null>(
      (min, t) => (min === null || t.dibuatPada < min ? t.dibuatPada : min),
      null,
    );
    return {
      laporan: susunLaporan(transaksi, 'mingguan', hariIni()),
      cekin: cekin ?? null,
      dataPertama: pertama,
    };
  }, []);

  if (!data) return null;
  return (
    <div className="tumpuk">
      <div className="kepala-halaman">
        <h1>Halo, Kak!</h1>
        <Link className="tombol-ikon" to="/app/pengaturan" aria-label="Pengaturan">
          <Gear size={24} aria-hidden="true" />
        </Link>
      </div>
      <PengingatEkspor dataPertama={data.dataPertama} />
      <SaranCilin cekin={data.cekin} />
      <KartuTutupToko />
      {data.cekin && <KondisiDanRencana cekin={data.cekin} />}
      {data.laporan.jumlahTransaksi > 0 && (
        <Kartu className="tumpuk-rapat">
          <h2>Minggu ini</h2>
          <p>
            {data.laporan.labaBersih >= 0 ? 'Untung' : 'Rugi'} bersih{' '}
            <strong className="uang" data-testid="untung-minggu">
              {rupiah(Math.abs(data.laporan.labaBersih))}
            </strong>
          </p>
          <Link to="/app/catetin/laporan">Lihat laporan</Link>
        </Kartu>
      )}
    </div>
  );
}

function SaranCilin({ cekin }: { cekin: HasilCekin | null }) {
  const terdeteksi = useAksiTerdeteksi();
  const minggu = cekin ? mingguBerjalan(cekin.dibuatPada.slice(0, 10), hariIni()) : 1;
  const saran = pilihSaran(cekin?.rencana ?? null, terdeteksi, minggu);

  const isi =
    saran.jenis === 'cekin'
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
    <Kartu className="tumpuk" data-testid="saran-cilin">
      <div className="baris">
        <Cilin ekspresi={saran.jenis === 'beres' ? 'berhasil' : 'senang'} dekoratif />
        <p>{isi.teks}</p>
      </div>
      <Link className="tombol tombol-utama tombol-penuh" to={isi.ke}>
        {isi.aksi}
      </Link>
    </Kartu>
  );
}

function KondisiDanRencana({ cekin }: { cekin: HasilCekin }) {
  const terdeteksi = useAksiTerdeteksi();
  const minggu = mingguBerjalan(cekin.dibuatPada.slice(0, 10), hariIni());
  const ubahSelesai = (aksiId: string, selesai: boolean) =>
    db.cekin.update(cekin.id, {
      rencana: cekin.rencana.map((l) => (l.aksiId === aksiId ? { ...l, selesai } : l)),
    });

  return (
    <>
      <div className="kepala-halaman">
        <h2>Kondisi usaha</h2>
        <Link className="tombol tombol-teks tombol-sm" to="/app/cekin?ulang=1">
          Ulangi cek
        </Link>
      </div>
      <KartuKondisi status={cekin.status} alasan={cekin.alasan} />
      <div className="kepala-halaman">
        <h2>Rencana 30 hari</h2>
        <span className="teks-kecil teks-muted">Minggu {minggu} dari 4</span>
      </div>
      <DaftarRencana
        rencana={cekin.rencana}
        terdeteksi={terdeteksi}
        minggu={minggu}
        onUbahSelesai={ubahSelesai}
      />
      <Link to="/app/cekin">Lihat rencana lengkap</Link>
    </>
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
    <Kartu className="tumpuk-rapat" data-testid="kartu-tutup-toko">
      <div className="baris">
        <Storefront size={24} aria-hidden="true" />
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

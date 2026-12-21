import { GearIcon as Gear } from '@phosphor-icons/react/dist/csr/Gear';
import { InfoIcon as Info } from '@phosphor-icons/react/dist/csr/Info';
import { susunLaporan } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router';
import { Cilin } from '../../components/cilin/Cilin.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { db } from '../../db/db.js';
import { rupiah } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';

export const KUNCI_SAPAAN = 'bantuin:sapaanSelesai';

/**
 * Beranda sementara: sapaan pertama + pemberitahuan privasi (DESIGN 8.1), lalu ringkasan minggu ini.
 * Kartu Kondisi dan rencana Cekin menyusul di PR-004.
 */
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
  const laporan = useLiveQuery(async () => {
    const semua = await db.transaksi.toArray();
    return susunLaporan(semua, 'mingguan', hariIni());
  });

  return (
    <div className="tumpuk">
      <div className="kepala-halaman">
        <h1>Halo, Kak!</h1>
        <Link className="tombol-ikon" to="/app/pengaturan" aria-label="Pengaturan">
          <Gear size={24} aria-hidden="true" />
        </Link>
      </div>
      <Kartu className="tumpuk">
        <div className="baris">
          <Cilin ekspresi="senang" dekoratif />
          <p>Hari ini kita mulai dari catat penjualan, ya.</p>
        </div>
        <Link className="tombol tombol-utama tombol-penuh" to="/app/catetin">
          Catat sekarang
        </Link>
      </Kartu>
      {laporan && laporan.jumlahTransaksi > 0 && (
        <Kartu>
          <h2>Minggu ini</h2>
          <p>
            Untung bersih <span className="uang">{rupiah(laporan.labaBersih)}</span>
          </p>
          <Link to="/app/catetin/laporan">Lihat laporan</Link>
        </Kartu>
      )}
    </div>
  );
}

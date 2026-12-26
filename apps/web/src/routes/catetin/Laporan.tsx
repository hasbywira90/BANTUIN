import type { Laporan as DataLaporan, Periode, PerkiraanUntung } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { GrafikBatang } from '../../components/catetin/GrafikBatang.js';
import { RingkasKas, RingkasUntung } from '../../components/catetin/RingkasUang.js';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { Chip } from '../../components/umum/Chip.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { muatKeuangan } from '../../db/keuangan.js';
import { ekspresiDariStatus, useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { namaBulan, rupiah, tanggalPanjang, tanggalPendek } from '../../lib/format.js';
import { tandaiJejak } from '../../lib/jejak.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';
import { Link } from 'react-router';
import { KeadaanKosong } from '../../components/umum/KeadaanKosong.js';

const PILIHAN: Array<{ periode: Periode; label: string }> = [
  { periode: 'harian', label: 'Hari' },
  { periode: 'mingguan', label: 'Minggu' },
  { periode: 'bulanan', label: 'Bulan' },
];

export function judulRentang(l: DataLaporan): string {
  if (l.periode === 'harian') return `Hari ini, ${tanggalPanjang(l.mulai)}`;
  if (l.periode === 'mingguan')
    return `Minggu ini, ${tanggalPendek(l.mulai)} - ${tanggalPendek(l.selesai)}`;
  return `Bulan ini, ${namaBulan(l.mulai)}`;
}

/**
 * Laporan (DESIGN 8.4). Perkiraan untung dan uang masuk-keluar ditampilkan terpisah; semua angka
 * dari fungsi shared, kata-kata penjelasan dari AI.
 */
export function Laporan() {
  const [periode, setPeriode] = useState<Periode>('harian');
  const hari = hariIni();
  const data = useLiveQuery(() => muatKeuangan(periode, hari), [periode, hari]);

  return (
    <div className="tumpuk">
      <div className="kepala-halaman">
        <h2>Laporan</h2>
        <div className="baris" role="group" aria-label="Periode laporan">
          {PILIHAN.map((p) => (
            <Chip
              key={p.periode}
              aktif={periode === p.periode}
              onClick={() => {
                setPeriode(p.periode);
                if (p.periode === 'mingguan') tandaiJejak('laporanMingguanDibuka');
              }}
            >
              {p.label}
            </Chip>
          ))}
        </div>
      </div>
      {data?.laporan.periode !== periode ? (
        <p role="status">Membuka laporan…</p>
      ) : (
        <IsiLaporan
          key={`${periode}-${data.laporan.jumlahTransaksi}`}
          laporan={data.laporan}
          untung={data.untung}
        />
      )}
    </div>
  );
}

export function IsiLaporan({ laporan, untung }: { laporan: DataLaporan; untung: PerkiraanUntung }) {
  return (
    <>
      <section className="sampul-buku ringkas-laporan" aria-label="Ringkasan laporan">
        <p className="tanggal-laporan">{judulRentang(laporan)}</p>
        <RingkasUntung untung={untung} />
      </section>
      <Kartu className="tumpuk-rapat">
        <h3>Uang masuk dan keluar</h3>
        <RingkasKas laporan={laporan} />
      </Kartu>
      {laporan.jumlahTransaksi === 0 ? (
        <KeadaanKosong
          judul="Belum ada catatan di periode ini"
          teks="Ceritakan satu penjualan atau belanja, nanti grafik dan ringkasannya muncul di sini."
          aksi={
            <Link className="tombol tombol-utama" to="/app/catetin">
              Catat sekarang
            </Link>
          }
        />
      ) : (
        <>
          <div className="kisi-dua">
            <Kartu>
              <GrafikBatang data={laporan.perHari} />
            </Kartu>
            {laporan.pengeluaranTerbesar.length > 0 && (
              <Kartu>
                <h3>Pengeluaran terbesar</h3>
                <ol className="terbesar">
                  {laporan.pengeluaranTerbesar.map((p) => (
                    <li key={p.item}>
                      <span>{p.item}</span> <span className="uang">{rupiah(p.total)}</span>
                    </li>
                  ))}
                </ol>
              </Kartu>
            )}
          </div>
          <PenjelasanCilin laporan={laporan} untung={untung} />
        </>
      )}
    </>
  );
}

/** Penjelasan singkat dari Cilin (`explain`, Should): angka dari kode, kata dari AI. */
function PenjelasanCilin({ laporan, untung }: { laporan: DataLaporan; untung: PerkiraanUntung }) {
  const ai = useAI('explain');
  const daring = useDaring();
  const minta = () =>
    ai.jalankan({
      jenis: 'laporan',
      angka: {
        pemasukan: laporan.pemasukan,
        pengeluaran: laporan.pengeluaran,
        selisihKas: laporan.selisihKas,
        jumlahHari: laporan.perHari.length,
        ...(untung.untung === null ? {} : { perkiraanUntung: Math.round(untung.untung) }),
      },
      konteks: { periode: laporan.periode },
    });

  if (ai.status === 'diam') {
    return (
      <Tombol varian="garis" onClick={minta} disabled={!daring}>
        Jelaskan pakai Cilin
      </Tombol>
    );
  }
  return (
    <div className="tumpuk" aria-live="polite">
      <GelembungChat peran="cilin" ekspresi={ekspresiDariStatus(ai.status)}>
        {ai.status === 'memuat' && TEKS.memuat}
        {ai.status === 'berhasil' && ai.data?.penjelasan}
        {ai.status === 'galat' && ai.error?.message}
      </GelembungChat>
      {ai.status === 'berhasil' && <PenandaAI demo={ai.demo} />}
      {ai.status === 'galat' && ai.error?.bisaDiulang && (
        <Tombol varian="garis" ukuran="sm" onClick={minta}>
          Coba lagi
        </Tombol>
      )}
    </div>
  );
}

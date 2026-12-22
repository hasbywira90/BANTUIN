import type { Ekspresi, ParseRes } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { SheetKonfirmasi } from '../../components/catetin/SheetKonfirmasi.js';
import { drafDariTerurai, keTransaksi, type DrafTransaksi } from '../../components/catetin/draf.js';
import { BilahInputChat } from '../../components/cilin/BilahInputChat.js';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { pesanModul, tambahPesan } from '../../db/chat.js';
import { db } from '../../db/db.js';
import { ekspresiDariStatus, useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { rupiah } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';
import { RingkasanHariIni } from '../../components/catetin/RingkasanHariIni.js';

export const CONTOH_CATAT = [
  'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu',
  'jual 5 es teh',
  'beli tepung 2 kg 30 ribu',
] as const;

export const PEMBUKA_CATAT = 'Ceritakan penjualan atau belanjamu hari ini, Kak.';
export const DURASI_BERHASIL_MS = 1500;
const MAKS_TEKS = 600;

/** Jawaban cepat untuk pertanyaan balik (DESIGN 6.3). Pengguna tetap bisa mengetik sendiri. */
function jawabanCepat(pertanyaan: string): string[] {
  const harga = /berapa|harga/i.test(pertanyaan) ? ['5 ribu', '10 ribu', '15 ribu'] : [];
  return [...harga, 'Batal'];
}

/**
 * Catat lewat chat (DESIGN 8.3): teks → `parse-transactions` → `parseRupiah` → sheet konfirmasi.
 * Pertanyaan balik memakai chip jawaban cepat, tanpa sheet. Tidak ada yang tersimpan sebelum Simpan.
 */
export function CatatChat() {
  const pesan = useLiveQuery(() => pesanModul('catetin'), []);
  const ai = useAI('parse');
  const daring = useDaring();
  const tampilkanToast = useToast();

  const [draf, setDraf] = useState<DrafTransaksi[] | null>(null);
  const [teksAsli, setTeksAsli] = useState('');
  /** Kalimat yang menunggu jawaban pertanyaan balik. */
  const [klarifikasi, setKlarifikasi] = useState<{ teks: string; pertanyaan: string } | null>(null);
  const [berhasil, setBerhasil] = useState(false);
  const [terakhir, setTerakhir] = useState<string | null>(null);
  const ujung = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!berhasil) return;
    const t = setTimeout(() => setBerhasil(false), DURASI_BERHASIL_MS);
    return () => clearTimeout(t);
  }, [berhasil]);

  useEffect(() => {
    ujung.current?.scrollIntoView?.({ block: 'end' });
  }, [pesan?.length, ai.status]);

  const itemDikenal = async () => {
    const terbaru = await db.transaksi.orderBy('tanggal').reverse().limit(100).toArray();
    return [...new Set(terbaru.map((t) => t.item))].slice(0, 20);
  };

  const urai = async (teks: string) => {
    setTerakhir(teks);
    const hasil = await ai.jalankan({ teks, hariIni: hariIni(), itemDikenal: await itemDikenal() });
    if (hasil) await tanganiHasil(teks, hasil);
  };

  const tanganiHasil = async (teks: string, hasil: ParseRes) => {
    if (hasil.perluKlarifikasi !== null) {
      setKlarifikasi({ teks, pertanyaan: hasil.perluKlarifikasi });
      await tambahPesan('catetin', 'cilin', hasil.perluKlarifikasi);
      return;
    }
    setKlarifikasi(null);
    setTeksAsli(teks);
    setDraf(hasil.transaksi.map(drafDariTerurai));
  };

  const kirim = async (isi: string) => {
    if (klarifikasi && isi === 'Batal') {
      setKlarifikasi(null);
      await tambahPesan('catetin', 'pengguna', isi);
      await tambahPesan('catetin', 'cilin', 'Oke, tidak jadi. Ketik lagi kapan saja ya, Kak.');
      return;
    }
    await tambahPesan('catetin', 'pengguna', isi);
    const teks = klarifikasi ? `${klarifikasi.teks}. ${isi}`.slice(0, MAKS_TEKS) : isi;
    await urai(teks);
  };

  const simpan = async (daftar: DrafTransaksi[]) => {
    const transaksi = daftar.map((d) => keTransaksi(d, 'chat', teksAsli));
    await db.transaksi.bulkAdd(transaksi);
    const masuk = transaksi
      .filter((t) => t.tipe === 'masuk' && !t.pribadi)
      .reduce((n, t) => n + t.total, 0);
    await tambahPesan(
      'catetin',
      'cilin',
      `${TEKS.berhasilSimpan} ${transaksi.length} transaksi tersimpan${masuk > 0 ? `, uang masuk ${rupiah(masuk)}` : ''}.`,
    );
    setDraf(null);
    ai.reset();
    setBerhasil(true);
    tampilkanToast({ pesan: TEKS.berhasilSimpan });
  };

  const batalKonfirmasi = () => {
    setDraf(null);
    ai.reset();
  };

  const ekspresi: Ekspresi = berhasil ? 'berhasil' : ekspresiDariStatus(ai.status);
  const daftarPesan = pesan ?? [];
  const sibuk = ai.status === 'memuat';

  return (
    <div className="tata-samping">
      <div className="halaman-chat">
        <div
          className="daftar-pesan"
          role="log"
          aria-live="polite"
          aria-label="Percakapan dengan Cilin"
        >
          <GelembungChat peran="cilin" ekspresi={daftarPesan.length === 0 ? ekspresi : 'senang'}>
            {PEMBUKA_CATAT}
          </GelembungChat>
          {daftarPesan.length === 0 && <PanduanCatat />}
          {daftarPesan.map((p, i) => (
            <GelembungChat
              key={p.id}
              peran={p.peran}
              ekspresi={
                i === daftarPesan.length - 1 && !sibuk && ai.status !== 'galat'
                  ? ekspresi
                  : 'senang'
              }
            >
              {p.isi}
            </GelembungChat>
          ))}
          {sibuk && (
            <GelembungChat peran="cilin" ekspresi="berpikir">
              {TEKS.memuat}
            </GelembungChat>
          )}
          {ai.status === 'galat' && ai.error && (
            <GelembungChat peran="cilin" ekspresi="ragu">
              <span className="tumpuk">
                <span>{ai.error.message}</span>
                <span className="baris">
                  {ai.error.bisaDiulang && ai.error.kode !== 'luring' && terakhir && (
                    <Tombol varian="garis" ukuran="sm" onClick={() => urai(terakhir)}>
                      Coba lagi
                    </Tombol>
                  )}
                  <Link className="tombol tombol-teks tombol-sm" to="/app/catetin/manual">
                    Catat manual
                  </Link>
                </span>
              </span>
            </GelembungChat>
          )}
          <div ref={ujung} />
        </div>

        {!daring && (
          <p className="teks-kecil teks-muted">
            {TEKS.perluInternet} <Link to="/app/catetin/manual">Catat manual</Link>
          </p>
        )}

        <BilahInputChat
          label="Ketik transaksi"
          placeholder="ketik transaksi..."
          contoh={CONTOH_CATAT}
          jawabanCepat={klarifikasi ? jawabanCepat(klarifikasi.pertanyaan) : undefined}
          maks={MAKS_TEKS}
          sibuk={sibuk}
          nonaktif={!daring}
          suara
          onKirim={kirim}
        />

        <SheetKonfirmasi
          buka={draf !== null}
          drafAwal={draf ?? []}
          onSimpan={simpan}
          onBatal={batalKonfirmasi}
          demo={ai.demo}
        />
      </div>
      <aside className="hanya-lebar tumpuk" aria-label="Ringkasan hari ini">
        <RingkasanHariIni />
      </aside>
    </div>
  );
}

const LANGKAH_CATAT = [
  { judul: 'Ceritakan', isi: 'Ketik atau ucapkan, misal: tadi jual 20 es teh 5 ribuan.' },
  {
    judul: 'Cek draf',
    isi: 'Cilin susun jadi transaksi. Angkanya dihitung kode, Kakak tinggal cek.',
  },
  { judul: 'Simpan', isi: 'Tersimpan di HP ini dan langsung masuk laporan untung-rugi.' },
] as const;

/** Panduan tiga langkah saat percakapan masih kosong. */
function PanduanCatat() {
  return (
    <ol className="panduan-catat" aria-label="Cara mencatat">
      {LANGKAH_CATAT.map((l, i) => (
        <li key={l.judul}>
          <span className="panduan-nomor" aria-hidden="true">
            {i + 1}
          </span>
          <span className="tumpuk-rapat">
            <strong>{l.judul}</strong>
            <span className="teks-kecil teks-muted">{l.isi}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

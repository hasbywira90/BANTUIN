import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { DEMO_CHAT, type ChatRes, type Ekspresi, type Niat } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { IkonModul, type ModulId } from '../../ilustrasi/ikon-modul.js';
import { Link, useLocation } from 'react-router';
import { pesanModul, tambahPesan } from '../../db/chat.js';
import { useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';
import { PenandaAI } from '../umum/PenandaAI.js';
import { Tombol } from '../umum/Tombol.js';
import { BilahInputChat } from './BilahInputChat.js';
import { GelembungChat } from './GelembungChat.js';

export const PEMBUKA_CHAT =
  'Halo, Kak! Mau tanya apa hari ini? Bisa juga langsung pilih kegiatan di bawah.';

const BANTUAN: { modul: ModulId; aksi: string; saran: string }[] = [
  {
    modul: 'catetin',
    aksi: 'Catat jualan',
    saran: 'Mau baca laporan atau cari tahu modal per produk, Kak?',
  },
  {
    modul: 'ramein',
    aksi: 'Bikin promosi',
    saran: 'Mau ide promosi, Kak? Ceritakan produk dan siapa pembelinya.',
  },
  {
    modul: 'cekin',
    aksi: 'Cek kondisi usaha',
    saran: 'Bingung pilih langkah pertama? Ceritakan kendala usaha Kakak.',
  },
  {
    modul: 'siapin',
    aksi: 'Siapkan berkas',
    saran: 'Mau merangkum usaha? Angka penjualan diambil dari Catetin, Kak.',
  },
];
const CONTOH_CHAT = [
  DEMO_CHAT.masukan.pesan.at(-1)?.isi ?? 'Halo Cilin',
  'Bantu bikin caption',
  'Gimana cara catat penjualan?',
] as const;

/** Jumlah pesan terakhir yang dikirim ke AI (API.md 3.9). */
export const KONTEKS_CHAT = 8;
const MAKS_ISI = 600;

/** Tombol aksi per niat: hanya navigasi ke alur yang sudah ada (DESIGN 8.8). */
export const AKSI_NIAT: Record<Niat, { ke: string; label: string } | null> = {
  catat_transaksi: { ke: '/app/catetin', label: 'Buka Catetin' },
  buat_konten: { ke: '/app/ramein', label: 'Bikin konten' },
  buka_cekin: { ke: '/app/cekin', label: 'Cek kondisi usaha' },
  tanya_siapin: { ke: '/app/siapin', label: 'Buka Siapin' },
  buka_laporan: { ke: '/app/catetin/laporan', label: 'Lihat laporan' },
  umum: null,
};

interface BalasanTerakhir {
  pesanId: string;
  res: ChatRes;
}

/** Chat umum Cilin (`/app/cilin` dan panel kanan desktop). Riwayat tersimpan per modul `umum`. */
export function ChatUmum({ judulId }: { judulId?: string }) {
  const { pathname } = useLocation();
  const saran = BANTUAN.find((b) => pathname.startsWith('/app/' + b.modul))?.saran;
  const pesan = useLiveQuery(() => pesanModul('umum'), []);
  const ai = useAI('chat');
  const daring = useDaring();
  const [balasan, setBalasan] = useState<BalasanTerakhir | null>(null);
  const [terakhirDikirim, setTerakhirDikirim] = useState<string | null>(null);
  const ujung = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pesan?.length) ujung.current?.scrollIntoView?.({ block: 'nearest' });
  }, [pesan?.length, ai.status]);

  const minta = async () => {
    const riwayat = (await pesanModul('umum')).slice(-KONTEKS_CHAT).map((p) => ({
      peran: p.peran,
      isi: p.isi.slice(0, MAKS_ISI),
    }));
    const res = await ai.jalankan({ modul: 'umum', pesan: riwayat, hariIni: hariIni() });
    if (!res) return;
    const disimpan = await tambahPesan('umum', 'cilin', res.balasan);
    setBalasan({ pesanId: disimpan.id, res });
  };

  const kirim = async (teks: string) => {
    setBalasan(null);
    setTerakhirDikirim(teks);
    await tambahPesan('umum', 'pengguna', teks);
    await minta();
  };

  const daftar = pesan ?? [];
  const sibuk = ai.status === 'memuat';
  const ekspresiBalasan = (id: string): Ekspresi =>
    balasan?.pesanId === id ? balasan.res.ekspresi : 'senang';

  return (
    <div className="halaman-chat">
      <div
        className="daftar-pesan"
        role="log"
        aria-live="polite"
        aria-labelledby={judulId}
        aria-label={judulId ? undefined : 'Percakapan dengan Cilin'}
      >
        {pesan?.length === 0 && (
          <>
            <GelembungChat peran="cilin">
              {judulId ? (saran ?? 'Mau bahas usaha Kakak hari ini?') : PEMBUKA_CHAT}
            </GelembungChat>
            {!judulId && (
              <div className="pintasan-cilin">
                {BANTUAN.map(({ modul, aksi }) => (
                  <Link key={modul} to={`/app/${modul}`}>
                    <IkonModul modul={modul} ukuran={32} />
                    {aksi}
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
        {daftar.map((p) => (
          <div
            key={p.id}
            className={balasan?.pesanId === p.id ? 'tumpuk-rapat langkah-baru' : 'tumpuk-rapat'}
          >
            <GelembungChat
              peran={p.peran}
              ekspresi={p.peran === 'cilin' ? ekspresiBalasan(p.id) : 'senang'}
            >
              {p.isi}
            </GelembungChat>
            {balasan?.pesanId === p.id && <AksiBalasan balasan={balasan} demo={ai.demo} />}
          </div>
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
              {ai.error.bisaDiulang && terakhirDikirim && (
                <Tombol varian="garis" ukuran="sm" onClick={minta}>
                  Coba lagi
                </Tombol>
              )}
            </span>
          </GelembungChat>
        )}
      </div>
      {!daring && <p className="teks-kecil teks-muted">{TEKS.perluInternet}</p>}
      <BilahInputChat
        label="Tulis pesan untuk Cilin"
        placeholder="Tulis pesan…"
        contoh={CONTOH_CHAT}
        maks={MAKS_ISI}
        sibuk={sibuk}
        nonaktif={!daring}
        onKirim={kirim}
      />
      <div ref={ujung} className="ujung-chat" aria-hidden />
    </div>
  );
}

function AksiBalasan({ balasan, demo }: { balasan: BalasanTerakhir; demo: boolean }) {
  const aksi = AKSI_NIAT[balasan.res.niat];
  return (
    <div className="aksi-balasan">
      {aksi && (
        <Link className="tombol tombol-garis tombol-sm" to={aksi.ke}>
          {aksi.label}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
      <PenandaAI demo={demo} />
    </div>
  );
}

import { ArrowClockwiseIcon as ArrowClockwise } from '@phosphor-icons/react/dist/csr/ArrowClockwise';
import { CopyIcon as Copy } from '@phosphor-icons/react/dist/csr/Copy';
import { StorefrontIcon as Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import {
  normalisasiItem,
  pilihAndalan,
  rekapPenjualan,
  susunLaporan,
  type Andalan,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { SheetKonfirmasi } from '../../components/catetin/SheetKonfirmasi.js';
import { drafDariTerurai, keTransaksi, type DrafTransaksi } from '../../components/catetin/draf.js';
import { BilahInputChat } from '../../components/cilin/BilahInputChat.js';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { PromoAman, promoBerlaku } from '../../components/ramein/PromoAman.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { hppPerNama } from '../../db/hpp.js';
import { ambilProfil } from '../../db/profil.js';
import { useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { angka, rupiah, tanggalPanjang } from '../../lib/format.js';
import { sudahTutupToko, tandaiTutupToko } from '../../lib/jejak.js';
import { salinTeks } from '../../lib/salin.js';
import { TEKS } from '../../lib/teks.js';
import { hariIni } from '../../lib/waktu.js';
import { CONTOH_CATAT } from './CatatChat.js';

const MAKS_TEKS = 600;

/** Teks alasan produk andalan; angkanya dari `pilihAndalan`, bukan AI. */
export function teksAlasanAndalan(a: Andalan): string {
  return a.alasan === 'untung'
    ? `Untungnya paling besar hari ini: ${rupiah(Math.round(a.produk.untung ?? 0))}.`
    : `Paling banyak terjual hari ini: ${angka(a.produk.jumlah)}.`;
}

/**
 * Tutup Toko (PRD CAT-12): ritual sore dalam satu halaman.
 * 1) lengkapi catatan hari ini (chat atau suara, lewat sheet konfirmasi), 2) lihat untung hari ini
 * dan produk andalan, 3) bikin teks promo WhatsApp untuk besok dengan Promo Aman.
 * Semua angka dari fungsi shared; AI hanya menafsirkan kalimat dan menulis teks promo.
 */
export function TutupToko() {
  const tanggal = hariIni();
  const [selesai, setSelesai] = useState(() => sudahTutupToko(tanggal));
  const data = useLiveQuery(async () => {
    const [transaksi, hpp] = await Promise.all([
      db.transaksi.where('tanggal').equals(tanggal).toArray(),
      hppPerNama(),
    ]);
    const hppAngka = new Map([...hpp].map(([k, v]) => [k, v.hppPerUnit]));
    const rekap = rekapPenjualan(transaksi, tanggal, hppAngka);
    return {
      laporan: susunLaporan(transaksi, 'harian', tanggal),
      rekap,
      andalan: pilihAndalan(rekap),
      hpp,
    };
  }, [tanggal]);

  const tutup = () => {
    tandaiTutupToko(tanggal);
    setSelesai(true);
  };

  if (!data) return null;
  const { laporan, rekap, andalan } = data;
  const produkAndalan = andalan ? data.hpp.get(normalisasiItem(andalan.produk.item)) : undefined;

  return (
    <div className="tumpuk kolom-baca tutup-toko">
      <div className="tumpuk-rapat">
        <h2>Tutup toko hari ini</h2>
        <p className="teks-kecil teks-muted">{tanggalPanjang(tanggal)}</p>
      </div>

      <Kartu className="tumpuk">
        <h3>1. Penjualan hari ini</h3>
        {rekap.length === 0 ? (
          <p className="teks-muted">Belum ada penjualan tercatat hari ini.</p>
        ) : (
          <ul className="tumpuk-rapat daftar-rekap">
            {rekap.map((p) => (
              <li key={p.item} className="baris-rekap">
                <span>
                  <strong>{p.item}</strong>{' '}
                  <span className="teks-kecil teks-muted">× {angka(p.jumlah)}</span>
                </span>
                <span className="uang">{rupiah(p.pemasukan)}</span>
              </li>
            ))}
          </ul>
        )}
        <dl className="ringkas-hari">
          <div>
            <dt>Masuk</dt>
            <dd className="uang">{rupiah(laporan.pemasukan)}</dd>
          </div>
          <div>
            <dt>Keluar</dt>
            <dd className="uang">{rupiah(laporan.pengeluaran)}</dd>
          </div>
          <div>
            <dt>{laporan.labaBersih >= 0 ? 'Untung bersih' : 'Rugi bersih'}</dt>
            <dd className="uang" data-testid="untung-hari-ini">
              {rupiah(Math.abs(laporan.labaBersih))}
            </dd>
          </div>
        </dl>
        <p className="teks-kecil teks-muted">{TEKS.pribadiTidakDihitung}</p>
        <TambahCatatan />
      </Kartu>

      <Kartu className="tumpuk">
        <h3>2. Promo buat besok</h3>
        {andalan ? (
          <PromoBesok
            key={andalan.produk.item}
            andalan={andalan}
            hargaJual={produkAndalan?.hargaJual ?? Math.round(andalan.produk.hargaRataRata)}
            hppPerUnit={produkAndalan?.hppPerUnit ?? null}
          />
        ) : (
          <p className="teks-muted">
            Belum ada penjualan hari ini, jadi belum ada produk andalan buat promo besok.
          </p>
        )}
      </Kartu>

      {selesai ? (
        <GelembungChat peran="cilin" ekspresi="berhasil">
          Toko sudah ditutup. Istirahat dulu ya, Kak! Besok kita jualan lagi.
        </GelembungChat>
      ) : (
        <Tombol lebarPenuh ikon={<Storefront size={20} aria-hidden="true" />} onClick={tutup}>
          Selesai, tutup toko
        </Tombol>
      )}
    </div>
  );
}

/** Lengkapi catatan hari ini lewat ketik atau suara; tetap lewat sheet konfirmasi sebelum simpan. */
function TambahCatatan() {
  const ai = useAI('parse');
  const daring = useDaring();
  const tampilkanToast = useToast();
  const [draf, setDraf] = useState<DrafTransaksi[] | null>(null);
  const [teksAsli, setTeksAsli] = useState('');
  const [klarifikasi, setKlarifikasi] = useState<{ teks: string; pertanyaan: string } | null>(null);

  const kirim = async (isi: string) => {
    const teks = klarifikasi ? `${klarifikasi.teks}. ${isi}`.slice(0, MAKS_TEKS) : isi;
    const terbaru = await db.transaksi.orderBy('tanggal').reverse().limit(100).toArray();
    const itemDikenal = [...new Set(terbaru.map((t) => t.item))].slice(0, 20);
    const hasil = await ai.jalankan({ teks, hariIni: hariIni(), itemDikenal });
    if (!hasil) return;
    if (hasil.perluKlarifikasi !== null) {
      setKlarifikasi({ teks, pertanyaan: hasil.perluKlarifikasi });
      return;
    }
    setKlarifikasi(null);
    setTeksAsli(teks);
    setDraf(hasil.transaksi.map(drafDariTerurai));
  };

  const simpan = async (daftar: DrafTransaksi[]) => {
    await db.transaksi.bulkAdd(daftar.map((d) => keTransaksi(d, 'chat', teksAsli)));
    setDraf(null);
    ai.reset();
    tampilkanToast({ pesan: TEKS.berhasilSimpan });
  };

  return (
    <div className="tumpuk-rapat">
      <span className="label">Ada yang belum dicatat?</span>
      {klarifikasi && (
        <GelembungChat peran="cilin" ekspresi="ragu">
          {klarifikasi.pertanyaan}
        </GelembungChat>
      )}
      {ai.status === 'memuat' && (
        <GelembungChat peran="cilin" ekspresi="berpikir">
          {TEKS.memuat}
        </GelembungChat>
      )}
      {ai.status === 'galat' && ai.error && (
        <GelembungChat peran="cilin" ekspresi="ragu">
          {ai.error.message}
        </GelembungChat>
      )}
      <BilahInputChat
        label="Tambah transaksi hari ini"
        placeholder="ketik atau ucapkan transaksi..."
        contoh={CONTOH_CATAT}
        maks={MAKS_TEKS}
        sibuk={ai.status === 'memuat'}
        nonaktif={!daring}
        suara
        onKirim={kirim}
      />
      {!daring && (
        <p className="teks-kecil teks-muted">
          {TEKS.perluInternet}{' '}
          <Link className="tautan-panah" to="/app/catetin/manual">
            Catat manual
          </Link>
        </p>
      )}
      <SheetKonfirmasi
        buka={draf !== null}
        drafAwal={draf ?? []}
        onSimpan={simpan}
        onBatal={() => {
          setDraf(null);
          ai.reset();
        }}
        demo={ai.demo}
      />
    </div>
  );
}

/** Teks promo WhatsApp untuk besok dari produk andalan, dengan Promo Aman bila HPP ada. */
function PromoBesok({
  andalan,
  hargaJual,
  hppPerUnit,
}: {
  andalan: Andalan;
  hargaJual: number;
  hppPerUnit: number | null;
}) {
  const id = useId();
  const ai = useAI('content');
  const daring = useDaring();
  const tampilkanToast = useToast();
  const [diskon, setDiskon] = useState<number | null>(null);
  const [teks, setTeks] = useState<string | null>(null);
  const promo = promoBerlaku(hargaJual, hppPerUnit, diskon);
  const nama = andalan.produk.item;

  const bikin = async () => {
    const profil = await ambilProfil();
    const res = await ai.jalankan({
      produk: { nama, hargaJual, klaimDiberikanPengguna: [] },
      ...(profil ? { jenisUsaha: profil.jenisUsaha } : {}),
      nada: 'santai',
      jenis: ['wa'],
      ...(promo ? { promo } : {}),
    });
    if (res?.wa) setTeks(res.wa);
  };

  const salin = async () => {
    if (teks) tampilkanToast({ pesan: (await salinTeks(teks)) ? 'Tersalin.' : TEKS.gagalSalin });
  };

  const tautanRamein = `/app/ramein?${new URLSearchParams({ produk: nama, harga: String(hargaJual) })}`;

  return (
    <div className="tumpuk">
      <p data-testid="produk-andalan">
        Andalan hari ini: <strong>{nama}</strong>. {teksAlasanAndalan(andalan)}
      </p>
      <PromoAman
        hargaJual={hargaJual}
        hppPerUnit={hppPerUnit}
        diskonPersen={diskon}
        onUbah={(d) => {
          setDiskon(d);
          setTeks(null);
        }}
      />
      {teks === null ? (
        <Tombol lebarPenuh memuat={ai.status === 'memuat'} disabled={!daring} onClick={bikin}>
          Bikin teks promo WA
        </Tombol>
      ) : (
        <div className="tumpuk-rapat">
          {ai.data?.perluTinjau && (
            <p className="peringatan" role="note">
              <WarningCircle size={20} weight="bold" aria-hidden="true" />
              Ada angka yang perlu Kakak cek lagi sebelum dikirim ya.
            </p>
          )}
          <label className="label" htmlFor={`${id}-wa`}>
            Teks promo WhatsApp untuk besok (boleh diedit)
          </label>
          <textarea
            id={`${id}-wa`}
            rows={5}
            maxLength={600}
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
          />
          <PenandaAI demo={ai.demo} />
          <div className="baris">
            <Tombol ukuran="sm" ikon={<Copy size={18} aria-hidden="true" />} onClick={salin}>
              Salin
            </Tombol>
            <Tombol
              varian="garis"
              ukuran="sm"
              ikon={<ArrowClockwise size={18} aria-hidden="true" />}
              memuat={ai.status === 'memuat'}
              disabled={!daring}
              onClick={bikin}
            >
              Bikin ulang
            </Tombol>
          </div>
        </div>
      )}
      {ai.status === 'galat' && ai.error && (
        <GelembungChat peran="cilin" ekspresi="ragu">
          {ai.error.message}
        </GelembungChat>
      )}
      <Link className="tautan-panah" to={tautanRamein}>
        Bikin konten lengkap di Ramein
      </Link>
    </div>
  );
}

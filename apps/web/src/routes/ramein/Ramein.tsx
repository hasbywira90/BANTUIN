import { ArrowClockwiseIcon as ArrowClockwise } from '@phosphor-icons/react/dist/csr/ArrowClockwise';
import { FloppyDiskIcon as FloppyDisk } from '@phosphor-icons/react/dist/csr/FloppyDisk';
import { PlusIcon as Plus } from '@phosphor-icons/react/dist/csr/Plus';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X';
import {
  DEMO_CONTENT,
  normalisasiItem,
  rekomendasiKanal,
  type ContentReq,
  type DraftKonten,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useId, useState, type ReactNode, type SubmitEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { HasilKonten } from '../../components/ramein/HasilKonten.js';
import { PromoAman, promoBerlaku } from '../../components/ramein/PromoAman.js';
import {
  JENIS_KONTEN,
  kontenDariRespons,
  type KontenLengkap,
} from '../../components/ramein/konten.js';
import { Chip } from '../../components/umum/Chip.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { KolomUang } from '../../components/umum/KolomUang.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { hppPerNama } from '../../db/hpp.js';
import { ambilProfil } from '../../db/profil.js';
import { useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { useFokusLayar } from '../../hooks/useFokusLayar.js';
import { adaDataSensitif, PESAN_SENSITIF } from '../../lib/sensitif.js';
import { TEKS } from '../../lib/teks.js';
import { buatId, waktuIso } from '../../lib/waktu.js';
import { KepalaModul } from '../../components/umum/KepalaModul.js';
import { YangDibikin } from '../../components/ramein/YangDibikin.js';

export const MAKS_KLAIM = 5;
const MAKS_PANJANG_KLAIM = 60;

type Nada = NonNullable<ContentReq['nada']>;
const NADA: readonly { nilai: Nada; label: string }[] = [
  { nilai: 'santai', label: 'Santai' },
  { nilai: 'sopan', label: 'Sopan' },
  { nilai: 'ceria', label: 'Ceria' },
];

export interface IsianProduk {
  nama: string;
  harga: number | null;
  keunggulan: string;
  targetPembeli: string;
  nada: Nada;
  klaim: string[];
  /** Diskon Promo Aman (RAM-09); `null` = tanpa diskon. */
  diskon: number | null;
}

export const isianProdukKosong = (): IsianProduk => ({
  nama: '',
  harga: null,
  keunggulan: '',
  targetPembeli: '',
  nada: 'santai',
  klaim: [],
  diskon: null,
});

/** Isian awal dari tautan Tutup Toko: `/app/ramein?produk=…&harga=…`. */
export function isianDariTautan(cari: URLSearchParams): IsianProduk {
  const harga = Number(cari.get('harga'));
  return {
    ...isianProdukKosong(),
    nama: (cari.get('produk') ?? '').slice(0, 80),
    harga: Number.isInteger(harga) && harga > 0 ? harga : null,
  };
}

/** Contoh demo: isi form dengan produk fixture agar alur bisa diperagakan tanpa AI. */
export const ISIAN_CONTOH: IsianProduk = {
  nama: DEMO_CONTENT.masukan.produk.nama,
  harga: DEMO_CONTENT.masukan.produk.hargaJual,
  keunggulan: DEMO_CONTENT.masukan.produk.keunggulan ?? '',
  targetPembeli: DEMO_CONTENT.masukan.produk.targetPembeli ?? '',
  nada: DEMO_CONTENT.masukan.nada ?? 'santai',
  klaim: [...(DEMO_CONTENT.masukan.produk.klaimDiberikanPengguna ?? [])],
  diskon: null,
};

/** Hanya nama dan harga yang wajib (PRD RAM-01). */
export function periksaIsianProduk(s: IsianProduk): { nama?: string; harga?: string } {
  const galat: { nama?: string; harga?: string } = {};
  if (!s.nama.trim()) galat.nama = 'Nama produk belum diisi.';
  if (s.harga === null || s.harga <= 0) galat.harga = 'Harga belum diisi.';
  return galat;
}

/**
 * Ramein (DESIGN 8.6): form terpandu → `content` → hasil bertab yang bisa disalin dan diedit.
 * Tidak ada yang tersimpan sebelum Simpan ke riwayat ditekan.
 */
export function Ramein() {
  const [cari] = useSearchParams();
  const [isian, setIsian] = useState<IsianProduk>(() => isianDariTautan(cari));
  const [konten, setKonten] = useState<KontenLengkap | null>(null);
  const ai = useAI('content');
  const daring = useDaring();
  const tampilkanToast = useToast();
  const profil = useLiveQuery(async () => (await ambilProfil()) ?? null, []);
  const daftarHpp = useLiveQuery(hppPerNama, []);
  const hppPerUnit = daftarHpp?.get(normalisasiItem(isian.nama))?.hppPerUnit ?? null;
  const promo = promoBerlaku(isian.harga, hppPerUnit, isian.diskon);

  const [perluTinjau, setPerluTinjau] = useState(false);
  const adaHasil = konten !== null;
  const memuat = ai.status === 'memuat';
  const kurang = ai.status === 'berhasil' && ai.data && !kontenDariRespons(ai.data);
  const galat = kurang ? 'Drafnya belum lengkap, Kak.' : ai.error?.message;
  const ulangi = Boolean(kurang || ai.error?.bisaDiulang);
  const kabar =
    memuat || galat ? (
      <div role={memuat ? 'status' : 'alert'}>
        <GelembungChat peran="cilin" ekspresi={memuat ? 'berpikir' : 'ragu'}>
          {memuat ? 'Aku lagi menyusun draf promosi, Kak…' : galat}
          {galat && adaHasil && ' Draf sebelumnya masih bisa dipakai.'}
        </GelembungChat>
      </div>
    ) : null;
  useFokusLayar(adaHasil ? 'hasil' : 'isian');

  const bikin = async () => {
    const res = await ai.jalankan({
      produk: {
        nama: isian.nama.trim(),
        hargaJual: isian.harga ?? 0,
        ...(isian.keunggulan.trim() ? { keunggulan: isian.keunggulan.trim() } : {}),
        ...(isian.targetPembeli.trim() ? { targetPembeli: isian.targetPembeli.trim() } : {}),
        klaimDiberikanPengguna: isian.klaim,
      },
      ...(profil ? { jenisUsaha: profil.jenisUsaha } : {}),
      nada: isian.nada,
      jenis: [...JENIS_KONTEN],
      ...(promo ? { promo } : {}),
    });
    const lengkap = res ? kontenDariRespons(res) : null;
    if (res && lengkap) {
      setKonten(lengkap);
      setPerluTinjau(res.perluTinjau);
    }
  };

  const simpan = async () => {
    if (!konten) return;
    const nama = isian.nama.trim();
    const dibuatPada = waktuIso();
    await db.transaction('rw', db.produk, db.konten, async () => {
      const ada = await db.produk
        .filter((p) => p.nama.toLowerCase() === nama.toLowerCase())
        .first();
      const produkId = ada?.id ?? buatId();
      await db.produk.put({
        ...ada,
        id: produkId,
        nama,
        hargaJual: isian.harga,
        ...(isian.keunggulan.trim() ? { keunggulan: isian.keunggulan.trim() } : {}),
        ...(isian.targetPembeli.trim() ? { targetPembeli: isian.targetPembeli.trim() } : {}),
      });
      const draf: DraftKonten[] = JENIS_KONTEN.map((jenis) => ({
        id: buatId(),
        produkId,
        jenis,
        isi: konten[jenis],
        dibuatPada,
      }));
      await db.konten.bulkAdd(draf);
    });
    tampilkanToast({ pesan: 'Konten tersimpan di riwayat produk.' });
  };

  if (konten) {
    return (
      <div className="tumpuk kolom-baca hasil-ramein">
        <div className="kepala-halaman">
          <div className="tumpuk-rapat">
            <p className="label" role="status">
              Draf promosi siap dicek
            </p>
            <h1>{isian.nama.trim()}</h1>
          </div>
          <Tombol
            varian="teks"
            ukuran="sm"
            disabled={memuat}
            onClick={() => {
              ai.reset();
              setKonten(null);
            }}
          >
            Ubah produk
          </Tombol>
        </div>
        {perluTinjau && (
          <p className="peringatan" role="note">
            <WarningCircle size={20} weight="bold" aria-hidden="true" />
            Ada bagian yang perlu Kakak cek lagi (klaim atau angka harga) sebelum dipakai ya.
          </p>
        )}
        <HasilKonten konten={konten} onUbah={setKonten} memuat={memuat} />
        <PenandaAI demo={ai.demo} />
        <div className="tumpuk">
          {kabar}
          <Tombol
            lebarPenuh
            disabled={memuat}
            ikon={<FloppyDisk size={20} aria-hidden="true" />}
            onClick={simpan}
          >
            Simpan ke riwayat
          </Tombol>
          <Tombol
            varian="garis"
            lebarPenuh
            ikon={<ArrowClockwise size={20} aria-hidden="true" />}
            memuat={ai.status === 'memuat'}
            disabled={!daring}
            onClick={bikin}
          >
            {ulangi ? 'Coba lagi' : 'Bikin ulang'}
          </Tombol>
        </div>
      </div>
    );
  }

  return (
    <div className="tumpuk">
      <KepalaModul
        modul="ramein"
        eyebrow="03 · Ramein"
        judul="Bikin draf"
        tekan="promosi"
        lede="Isi nama dan harga. Cilin bantu buat caption, pesan WhatsApp, dan ide untuk 7 hari."
      />
      <div className="tata-samping">
        <div className="tumpuk">
          <FormProduk
            isian={isian}
            hppPerUnit={hppPerUnit}
            onUbah={(baru) => {
              if (galat) ai.reset();
              setIsian(baru);
            }}
            onKirim={bikin}
            memuat={memuat}
            kabar={kabar}
            ulangi={ulangi}
            daring={daring}
          />
        </div>
        <aside className="tumpuk" aria-label="Hasil, kanal, dan riwayat konten">
          <YangDibikin />
          {profil && <RekomendasiKanal jenisUsaha={profil.jenisUsaha} kanal={profil.kanalJual} />}
          <DaftarProduk />
        </aside>
      </div>
    </div>
  );
}

function FormProduk({
  isian,
  hppPerUnit,
  onUbah,
  onKirim,
  memuat,
  kabar,
  ulangi,
  daring,
}: {
  isian: IsianProduk;
  hppPerUnit: number | null;
  onUbah: (s: IsianProduk) => void;
  onKirim: () => void;
  memuat: boolean;
  kabar: ReactNode;
  ulangi: boolean;
  daring: boolean;
}) {
  const id = useId();
  const [galat, setGalat] = useState<ReturnType<typeof periksaIsianProduk>>({});
  const [klaimBaru, setKlaimBaru] = useState('');
  const ubah = (sebagian: Partial<IsianProduk>) => onUbah({ ...isian, ...sebagian });
  const sensitif = adaDataSensitif(
    [isian.nama, isian.keunggulan, isian.targetPembeli, ...isian.klaim].join(' '),
  );

  const kirim = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const g = periksaIsianProduk(isian);
    setGalat(g);
    if (Object.keys(g).length === 0 && !sensitif && !memuat) onKirim();
    else if (g.nama || g.harga) {
      const form = e.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLInputElement>('input[aria-invalid=true]')?.focus(),
      );
    }
  };

  const tambahKlaim = () => {
    const k = klaimBaru.trim().slice(0, MAKS_PANJANG_KLAIM);
    if (!k || isian.klaim.length >= MAKS_KLAIM || isian.klaim.includes(k)) return;
    ubah({ klaim: [...isian.klaim, k] });
    setKlaimBaru('');
  };

  return (
    <Kartu className="tumpuk">
      <form className="tumpuk" onSubmit={kirim} noValidate aria-labelledby={`${id}-judul`}>
        <fieldset className="tumpuk isian-produk" disabled={memuat}>
          <div className="kepala-halaman">
            <h2 id={`${id}-judul`}>Produk</h2>
            <Chip
              onClick={() => {
                setGalat({});
                onUbah(ISIAN_CONTOH);
              }}
            >
              Pakai contoh
            </Chip>
          </div>
          <div className="kolom">
            <label className="label" htmlFor={`${id}-nama`}>
              Nama produk<span aria-hidden="true"> *</span>
            </label>
            <input
              id={`${id}-nama`}
              required
              maxLength={80}
              value={isian.nama}
              aria-invalid={galat.nama ? true : undefined}
              aria-describedby={galat.nama ? `${id}-nama-galat` : undefined}
              onChange={(e) => ubah({ nama: e.target.value })}
            />
            {galat.nama && (
              <p id={`${id}-nama-galat`} className="galat-kolom">
                {galat.nama}
              </p>
            )}
          </div>
          <KolomUang
            label="Harga"
            wajib
            nilai={isian.harga}
            onUbah={(harga) => ubah({ harga })}
            galat={galat.harga ?? null}
          />
          <PromoAman
            hargaJual={isian.harga}
            hppPerUnit={hppPerUnit}
            diskonPersen={isian.diskon}
            onUbah={(diskon) => ubah({ diskon })}
          />
          <h3 className="judul-detail">Detail tambahan</h3>
          <div className="kolom">
            <label className="label" htmlFor={`${id}-unggul`}>
              Keunggulan
            </label>
            <input
              id={`${id}-unggul`}
              maxLength={200}
              placeholder="mis. pedas manis, renyah"
              value={isian.keunggulan}
              onChange={(e) => ubah({ keunggulan: e.target.value })}
            />
          </div>
          <div className="kolom">
            <label className="label" htmlFor={`${id}-target`}>
              Untuk siapa
            </label>
            <input
              id={`${id}-target`}
              maxLength={100}
              placeholder="mis. anak sekolah"
              value={isian.targetPembeli}
              onChange={(e) => ubah({ targetPembeli: e.target.value })}
            />
          </div>
          <div className="kolom" role="group" aria-labelledby={`${id}-nada`}>
            <span className="label" id={`${id}-nada`}>
              Gaya bahasa
            </span>
            <div className="baris">
              {NADA.map((n) => (
                <Chip
                  key={n.nilai}
                  aktif={isian.nada === n.nilai}
                  onClick={() => ubah({ nada: n.nilai })}
                >
                  {n.label}
                </Chip>
              ))}
            </div>
          </div>
          <div className="kolom">
            <label className="label" htmlFor={`${id}-klaim`}>
              Klaim yang boleh disebut
            </label>
            <div className="baris-isi">
              <input
                id={`${id}-klaim`}
                maxLength={MAKS_PANJANG_KLAIM}
                placeholder="mis. tanpa MSG"
                value={klaimBaru}
                aria-describedby={`${id}-klaim-ket`}
                disabled={isian.klaim.length >= MAKS_KLAIM}
                onChange={(e) => setKlaimBaru(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    tambahKlaim();
                  }
                }}
              />
              <Tombol
                varian="garis"
                ukuran="sm"
                ikon={<Plus size={18} aria-hidden="true" />}
                onClick={tambahKlaim}
                disabled={!klaimBaru.trim() || isian.klaim.length >= MAKS_KLAIM}
              >
                Tambah
              </Tombol>
            </div>
            <p id={`${id}-klaim-ket`} className="teks-kecil teks-muted">
              Cilin tidak akan menambah klaim di luar ini. Maksimal {MAKS_KLAIM}.
            </p>
            {isian.klaim.length > 0 && (
              <ul className="baris daftar-klaim" aria-label="Klaim yang boleh disebut">
                {isian.klaim.map((k) => (
                  <li key={k} className="chip chip-aktif">
                    {k}
                    <button
                      type="button"
                      className="tombol-ikon"
                      aria-label={`Hapus klaim ${k}`}
                      onClick={() => ubah({ klaim: isian.klaim.filter((x) => x !== k) })}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {sensitif && (
            <p className="galat-kolom" role="alert">
              {PESAN_SENSITIF}
            </p>
          )}
        </fieldset>
        {kabar}
        <Tombol type="submit" lebarPenuh memuat={memuat} disabled={!daring || sensitif}>
          {ulangi ? 'Coba lagi' : 'Bikin konten'}
        </Tombol>
        {!daring && <p className="teks-kecil teks-muted">{TEKS.perluInternet}</p>}
      </form>
    </Kartu>
  );
}

function RekomendasiKanal({
  jenisUsaha,
  kanal,
}: {
  jenisUsaha: Parameters<typeof rekomendasiKanal>[0];
  kanal: Parameters<typeof rekomendasiKanal>[1];
}) {
  const saran = rekomendasiKanal(jenisUsaha, kanal);
  return (
    <Kartu className="tumpuk">
      <h2>Kanal yang cocok</h2>
      <ul className="tumpuk">
        {saran.map((s) => (
          <li key={s.kanal}>
            <strong>{s.nama}</strong>
            {s.sudahDipakai && <span className="teks-kecil teks-muted"> (sudah Kakak pakai)</span>}
            <p className="teks-kecil teks-muted">{s.alasan}</p>
          </li>
        ))}
      </ul>
    </Kartu>
  );
}

function DaftarProduk() {
  const daftar = useLiveQuery(async () => {
    const [produk, konten] = await Promise.all([
      db.produk.orderBy('nama').toArray(),
      db.konten.toArray(),
    ]);
    return produk
      .map((p) => ({ ...p, jumlah: konten.filter((k) => k.produkId === p.id).length }))
      .filter((p) => p.jumlah > 0);
  }, []);
  if (!daftar || daftar.length === 0) return null;
  return (
    <Kartu className="tumpuk">
      <h2>Riwayat konten</h2>
      <ul className="tumpuk">
        {daftar.map((p) => (
          <li key={p.id}>
            <Link className="tautan-panah" to={`/app/ramein/produk/${p.id}`}>
              {p.nama}
            </Link>
            <span className="teks-kecil teks-muted"> · {p.jumlah} konten</span>
          </li>
        ))}
      </ul>
    </Kartu>
  );
}

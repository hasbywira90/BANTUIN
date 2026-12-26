import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import {
  alasanSemuaArea,
  cariAksi,
  DEMO_CEKIN_INTERPRET,
  nilaiCekin,
  susunRencana,
  type CekinPlanRes,
  type HasilCekin,
  type JawabanCekin,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLoaderData, useSearchParams } from 'react-router';
import { DaftarRencana } from '../../components/cekin/DaftarRencana.js';
import { KartuKondisi } from '../../components/cekin/KartuKondisi.js';
import {
  isianKosong,
  keJawaban,
  PERTANYAAN,
  sudahDijawab,
  teksJawaban,
  type IsianCekin,
  type Pertanyaan,
} from '../../components/cekin/pertanyaan.js';
import { Cilin } from '../../components/cilin/Cilin.js';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { Chip } from '../../components/umum/Chip.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Stepper } from '../../components/umum/Stepper.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { db } from '../../db/db.js';
import { simpanProfil } from '../../db/profil.js';
import { ekspresiDariStatus, useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { useFokusLayar } from '../../hooks/useFokusLayar.js';
import { useAksiTerdeteksi } from '../../hooks/useKemajuan.js';
import { adaDataSensitif, PESAN_SENSITIF } from '../../lib/sensitif.js';
import { TEKS } from '../../lib/teks.js';
import { buatId, waktuIso } from '../../lib/waktu.js';
import { KepalaModul } from '../../components/umum/KepalaModul.js';
import { bacaTerakhir, type muatCekin } from './muat.js';

const MAKS_CERITA = 500;
export const CONTOH_CERITA = DEMO_CEKIN_INTERPRET.masukan.teks;

type Tahap =
  | { nama: 'cerita' }
  | { nama: 'tafsir' }
  | { nama: 'tanya'; antrean: number[]; posisi: number }
  | { nama: 'hasil'; baru: boolean };

/** Susun HasilCekin dari jawaban: status, alasan, dan rencana dihitung kode (SDD 7.4). */
export function susunHasilCekin(jawaban: JawabanCekin): HasilCekin {
  const { status } = nilaiCekin(jawaban);
  return {
    id: buatId(),
    jawaban,
    status,
    alasan: alasanSemuaArea(jawaban),
    rencana: susunRencana(status),
    dibuatPada: waktuIso(),
  };
}

/**
 * Cekin (DESIGN 8.1): cerita bebas opsional → konfirmasi tafsir → 7 pertanyaan satu per layar →
 * Kartu Kondisi + rencana 30 hari. AI hanya menafsirkan cerita dan menulis ringkasan/alasan.
 */
export function Cekin() {
  const awal = useLoaderData<typeof muatCekin>();
  const terakhir = useLiveQuery(bacaTerakhir, [], awal);
  const [cari] = useSearchParams();
  const [tahap, setTahap] = useState<Tahap | null>(() =>
    cari.get('ulang') === '1' ? { nama: 'cerita' } : null,
  );
  const [isian, setIsian] = useState<IsianCekin>(isianKosong);
  useFokusLayar(JSON.stringify(tahap));

  if (terakhir === undefined) return <p role="status">Membuka Cekin…</p>;
  const aktif: Tahap = tahap ?? (terakhir ? { nama: 'hasil', baru: false } : { nama: 'cerita' });

  const mulaiUlang = () => {
    setIsian(isianKosong());
    setTahap({ nama: 'cerita' });
  };

  const tanya = (antrean: number[]) => {
    if (antrean.length === 0) return void selesai(isian);
    setTahap({ nama: 'tanya', antrean, posisi: 0 });
  };

  const selesai = async (akhir: IsianCekin) => {
    const jawaban = keJawaban(akhir);
    if (!jawaban) return;
    const hasil = susunHasilCekin(jawaban);
    await db.cekin.add(hasil);
    await simpanProfil({ jenisUsaha: jawaban.jenisUsaha, kanalJual: jawaban.kanalJual });
    setTahap({ nama: 'hasil', baru: true });
  };

  return (
    <div className="tumpuk cekin">
      {aktif.nama === 'cerita' && (
        <LangkahCerita
          onTafsir={(hasil) => {
            setIsian(hasil);
            setTahap({ nama: 'tafsir' });
          }}
          onMulai={() => tanya(PERTANYAAN.map((_, i) => i))}
        />
      )}
      {aktif.nama === 'tafsir' && (
        <KonfirmasiTafsir
          isian={isian}
          onBenar={() => tanya(PERTANYAAN.flatMap((p, i) => (sudahDijawab(isian, p) ? [] : [i])))}
          onUbah={() => tanya(PERTANYAAN.map((_, i) => i))}
        />
      )}
      {aktif.nama === 'tanya' && (
        <LangkahTanya
          key={aktif.antrean[aktif.posisi]}
          indeks={aktif.antrean[aktif.posisi]!}
          tersisa={aktif.antrean.length - aktif.posisi}
          dariCerita={aktif.antrean.length < PERTANYAAN.length}
          isian={isian}
          onUbah={setIsian}
          onKembali={() =>
            aktif.posisi === 0
              ? setTahap({ nama: 'cerita' })
              : setTahap({ ...aktif, posisi: aktif.posisi - 1 })
          }
          onLanjut={(baru) => {
            if (aktif.posisi + 1 < aktif.antrean.length) {
              setTahap({ ...aktif, posisi: aktif.posisi + 1 });
            } else {
              void selesai(baru);
            }
          }}
        />
      )}
      {aktif.nama === 'hasil' && terakhir && (
        <HasilCekinLayar hasil={terakhir} baru={aktif.baru} onUlang={mulaiUlang} />
      )}
    </div>
  );
}

function LangkahCerita({
  onTafsir,
  onMulai,
}: {
  onTafsir: (isian: IsianCekin) => void;
  onMulai: () => void;
}) {
  const [teks, setTeks] = useState('');
  const ai = useAI('cekinInterpret');
  const daring = useDaring();
  const id = useId();
  const sensitif = adaDataSensitif(teks);

  const tafsirkan = async () => {
    const hasil = await ai.jalankan({ teks: teks.trim() });
    if (hasil) onTafsir({ ...isianKosong(), ...hasil.jawaban });
  };

  return (
    <>
      <KepalaModul
        modul="cekin"
        eyebrow="01 · Cekin"
        judul="Cek kondisi"
        tekan="usaha"
        lede="7 pertanyaan singkat untuk rencana 30 hari."
      />
      <GelembungChat peran="cilin" ekspresi={ekspresiDariStatus(ai.status)}>
        Kita mulai satu per satu, Kak. Sekitar 3 menit saja.
      </GelembungChat>
      <Tombol lebarPenuh onClick={onMulai}>
        Mulai pertanyaan
      </Tombol>
      <Kartu className="tumpuk cerita-cekin">
        <h2>Mau cerita dulu?</h2>
        <p className="teks-kecil teks-muted">
          Aku bisa bantu isi sebagian jawaban dari ceritamu. Kakak bisa cek dulu.
        </p>
        <div className="kolom">
          <label className="label" htmlFor={id}>
            Ceritakan usaha Kakak (boleh dilewati)
          </label>
          <textarea
            id={id}
            rows={3}
            maxLength={MAKS_CERITA}
            value={teks}
            placeholder="mis. jual keripik lewat WA, belum pernah nyatat"
            aria-describedby={sensitif ? `${id}-galat` : undefined}
            onChange={(e) => setTeks(e.target.value)}
          />
        </div>
        {sensitif && (
          <p id={`${id}-galat`} className="galat-kolom" role="alert">
            {PESAN_SENSITIF}
          </p>
        )}
        <div className="baris-gulir" role="group" aria-label="Contoh cerita">
          <Chip onClick={() => setTeks(CONTOH_CERITA)}>{CONTOH_CERITA}</Chip>
        </div>
        {ai.status === 'galat' && ai.error && (
          <p className="galat-kolom" role="alert">
            {ai.error.message} Kakak tetap bisa lanjut ke pertanyaan.
          </p>
        )}
        <Tombol
          varian="garis"
          onClick={tafsirkan}
          memuat={ai.status === 'memuat'}
          disabled={!teks.trim() || sensitif || !daring}
        >
          Isi dari ceritaku
        </Tombol>
      </Kartu>
      <Link className="tombol tombol-teks tombol-sm" to="/app">
        Lewati dulu
      </Link>
    </>
  );
}

function KonfirmasiTafsir({
  isian,
  onBenar,
  onUbah,
}: {
  isian: IsianCekin;
  onBenar: () => void;
  onUbah: () => void;
}) {
  const terisi = PERTANYAAN.flatMap((p) => {
    const teks = teksJawaban(p, isian);
    return teks ? [{ p, teks }] : [];
  });
  return (
    <>
      <h1>Aku tangkap begini, benar Kak?</h1>
      {terisi.length === 0 ? (
        <GelembungChat peran="cilin" ekspresi="ragu">
          Aku belum menangkap jawabannya dari cerita itu. Kita jawab satu per satu ya.
        </GelembungChat>
      ) : (
        <Kartu>
          <dl className="daftar-tafsir">
            {terisi.map(({ p, teks }) => (
              <div key={p.kunci}>
                <dt>{p.teks}</dt>
                <dd>{teks}</dd>
              </div>
            ))}
          </dl>
          <PenandaAI />
        </Kartu>
      )}
      <p className="teks-kecil teks-muted">
        {terisi.length < PERTANYAAN.length
          ? `Tinggal ${PERTANYAAN.length - terisi.length} pertanyaan lagi.`
          : 'Semua pertanyaan sudah terjawab.'}
      </p>
      <div className="tumpuk">
        {terisi.length > 0 && (
          <Tombol lebarPenuh onClick={onBenar}>
            Benar, lanjut
          </Tombol>
        )}
        <Tombol varian="garis" lebarPenuh onClick={onUbah}>
          {terisi.length > 0 ? 'Ubah jawaban' : 'Mulai pertanyaan'}
        </Tombol>
      </div>
    </>
  );
}

function LangkahTanya({
  indeks,
  tersisa,
  dariCerita,
  isian,
  onUbah,
  onKembali,
  onLanjut,
}: {
  indeks: number;
  tersisa: number;
  dariCerita: boolean;
  isian: IsianCekin;
  onUbah: (isian: IsianCekin) => void;
  onKembali: () => void;
  onLanjut: (isian: IsianCekin) => void;
}) {
  const p = PERTANYAAN[indeks]!;

  return (
    <>
      <div className="kepala-halaman">
        <Tombol
          varian="teks"
          ukuran="sm"
          ikon={<ArrowLeft size={18} aria-hidden="true" />}
          onClick={onKembali}
        >
          Kembali
        </Tombol>
        <Link className="tombol tombol-teks tombol-sm" to="/app">
          Lewati
        </Link>
      </div>
      <div className="tumpuk-rapat">
        {dariCerita ? (
          <>
            <p className="label">
              Pertanyaan {indeks + 1} dari {PERTANYAAN.length}
            </p>
            <progress
              className="stepper-batang"
              value={PERTANYAAN.length - tersisa}
              max={PERTANYAAN.length}
              aria-label="Jawaban terisi sebelum pertanyaan ini"
            />
            <p className="teks-kecil teks-muted">
              {tersisa === 1
                ? 'Ini pertanyaan terakhir, Kak.'
                : `Termasuk ini, tinggal ${tersisa} pertanyaan.`}
            </p>
          </>
        ) : (
          <Stepper satuan="Pertanyaan" langkah={indeks + 1} total={PERTANYAAN.length} />
        )}
      </div>
      <div className="pertanyaan-cilin langkah-baru">
        <Cilin ekspresi={sudahDijawab(isian, p) ? 'berhasil' : 'senang'} dekoratif />
        <h1 className="judul-pertanyaan">{p.teks}</h1>
      </div>
      <PilihanJawaban p={p} isian={isian} onUbah={onUbah} />
      <Tombol lebarPenuh disabled={!sudahDijawab(isian, p)} onClick={() => onLanjut(isian)}>
        {tersisa === 1 ? 'Lihat hasil' : 'Lanjut'}
      </Tombol>
    </>
  );
}

function PilihanJawaban({
  p,
  isian,
  onUbah,
}: {
  p: Pertanyaan;
  isian: IsianCekin;
  onUbah: (isian: IsianCekin) => void;
}) {
  const nama = useId();
  if (p.kunci === 'kanalJual') {
    const dipilih = isian.kanalJual ?? [];
    return (
      <fieldset className="pilihan-besar">
        <legend className="sr-only">{p.teks}</legend>
        {p.pilihan.map((o) => (
          <label key={o.nilai} className="pilihan">
            <input
              type="checkbox"
              checked={dipilih.includes(o.nilai)}
              onChange={(e) =>
                onUbah({
                  ...isian,
                  kanalJual: e.target.checked
                    ? [...dipilih, o.nilai]
                    : dipilih.filter((k) => k !== o.nilai),
                })
              }
            />
            <span>{o.label}</span>
          </label>
        ))}
      </fieldset>
    );
  }
  return (
    <fieldset className="pilihan-besar">
      <legend className="sr-only">{p.teks}</legend>
      {(p.pilihan as { nilai: string | number; label: string }[]).map((o) => (
        <label key={String(o.nilai)} className="pilihan">
          <input
            type="radio"
            name={nama}
            checked={isian[p.kunci] === o.nilai}
            onChange={() => onUbah({ ...isian, [p.kunci]: o.nilai })}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function HasilCekinLayar({
  hasil,
  baru,
  onUlang,
}: {
  hasil: HasilCekin;
  baru: boolean;
  onUlang: () => void;
}) {
  const terdeteksi = useAksiTerdeteksi();
  const ai = useAI('cekinPlan');
  const { jalankan } = ai;
  const daring = useDaring();
  const dimintaRef = useRef<string | null>(null);

  useEffect(() => {
    if (!baru || !daring || dimintaRef.current === hasil.id) return;
    dimintaRef.current = hasil.id;
    void jalankan({
      jenisUsaha: hasil.jawaban.jenisUsaha,
      status: hasil.status,
      aksi: hasil.rencana.map((l) => ({
        id: l.aksiId,
        judul: cariAksi(l.aksiId)?.judul ?? l.aksiId,
      })),
    });
  }, [jalankan, baru, daring, hasil]);

  const alasanAI = petaAlasan(ai.data);

  const ubahSelesai = (aksiId: string, selesai: boolean) =>
    db.cekin.update(hasil.id, {
      rencana: hasil.rencana.map((l) => (l.aksiId === aksiId ? { ...l, selesai } : l)),
    });

  return (
    <>
      <KepalaModul
        modul="cekin"
        eyebrow="01 · Cekin · hasil"
        judul="Kondisi usaha"
        tekan="Kakak"
        lede="Pilih satu bagian untuk mulai memperbaikinya."
        aksi={
          <Tombol varian="teks" ukuran="sm" onClick={onUlang}>
            Ulangi cek
          </Tombol>
        }
      />
      <KartuKondisi status={hasil.status} alasan={hasil.alasan} />
      {(ai.status === 'memuat' || ai.data) && (
        <div className="tumpuk-rapat" role="status">
          <GelembungChat peran="cilin" ekspresi={ai.data ? 'senang' : 'berpikir'}>
            {ai.data?.ringkasan ?? TEKS.memuat}
          </GelembungChat>
          {ai.data && <PenandaAI demo={ai.demo} />}
        </div>
      )}
      <div className="tumpuk-rapat">
        <h2>Rencana 30 hari</h2>
        <p className="teks-kecil teks-muted">Tiga langkah tiap minggu. Ketuk Buka untuk mulai.</p>
      </div>
      <DaftarRencana
        rencana={hasil.rencana}
        terdeteksi={terdeteksi}
        alasan={alasanAI}
        onUbahSelesai={ubahSelesai}
      />
    </>
  );
}

function petaAlasan(data: CekinPlanRes | null): Record<string, string> | undefined {
  if (!data) return undefined;
  return Object.fromEntries(data.alasan.map((a) => [a.id, a.alasan]));
}

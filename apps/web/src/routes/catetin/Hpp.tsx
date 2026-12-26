import { PlusIcon as Plus } from '@phosphor-icons/react/dist/csr/Plus';
import { TrashIcon as Trash } from '@phosphor-icons/react/dist/csr/Trash';
import {
  SATUAN,
  hitungHPP,
  nilaiHarga,
  normalisasiItem,
  type HasilHPP,
  type PenilaianHarga,
  type Satuan,
  type StatusHarga,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useId, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import {
  alatKosong,
  bahanKosong,
  isianAwal,
  isianDariHpp,
  keMasukanHPP,
  periksaLangkah,
  type GalatLangkah,
  type IsianAlat,
  type IsianBahan,
  type IsianHPP,
} from '../../components/catetin/hpp-form.js';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { KolomUang } from '../../components/umum/KolomUang.js';
import { LencanaStatus, type NadaStatus } from '../../components/umum/LencanaStatus.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Stepper } from '../../components/umum/Stepper.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { ekspresiDariStatus, useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { persen, rupiah } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';
import { buatId, waktuIso } from '../../lib/waktu.js';

const JUDUL_LANGKAH = ['Produk dan hasil per batch', 'Bahan', 'Biaya lain', 'Hasil'] as const;
const TOTAL_LANGKAH = JUDUL_LANGKAH.length;

const NADA_HARGA: Record<StatusHarga, NadaStatus> = {
  rugi: 'bahaya',
  tipis: 'perhatian',
  cukup: 'aman',
};
const LABEL_HARGA: Record<StatusHarga, string> = { rugi: 'Rugi', tipis: 'Tipis', cukup: 'Cukup' };

export function teksStatusHarga(p: PenilaianHarga): string {
  if (p.status === 'rugi') return TEKS.hargaRugi;
  const untung = p.markupSekarang === null ? '' : ` ±${persen(p.markupSekarang)}`;
  return p.status === 'tipis'
    ? `Untungnya tipis:${untung} per produk.`
    : `Untung${untung} per produk.`;
}

/** `?produk=` membuka hitungan terakhir produk itu di langkah hasil; bila belum ada, namanya terisi. */
async function awalDariTautan(nama: string): Promise<{ isian: IsianHPP; langkah: number }> {
  const produk = (await db.produk.toArray()).find(
    (p) => normalisasiItem(p.nama) === normalisasiItem(nama),
  );
  const riwayat = produk
    ? await db.hpp.where('produkId').equals(produk.id).sortBy('dibuatPada')
    : [];
  const terakhir = riwayat.at(-1);
  if (produk && terakhir) {
    const isian = isianDariHpp(produk, terakhir);
    return { isian, langkah: keMasukanHPP(isian) ? TOTAL_LANGKAH : 1 };
  }
  return {
    isian: { ...isianAwal(), namaProduk: nama, hargaSekarang: produk?.hargaJual ?? null },
    langkah: 1,
  };
}

export function Hpp() {
  const [cari] = useSearchParams();
  const nama = (cari.get('produk') ?? '').trim().slice(0, 80);
  return nama ? <HppProdukTertentu key={nama} nama={nama} /> : <KalkulatorHpp />;
}

function HppProdukTertentu({ nama }: { nama: string }) {
  const awal = useLiveQuery(() => awalDariTautan(nama), [nama]);
  return awal ? <KalkulatorHpp awal={awal} /> : null;
}

/** Kalkulator HPP 4 langkah (DESIGN 8.5). Angka dari `hitungHPP`, `hargaSaran`, `nilaiHarga`. */
function KalkulatorHpp({ awal }: { awal?: { isian: IsianHPP; langkah: number } }) {
  const [langkah, setLangkah] = useState(awal?.langkah ?? 1);
  const [isian, setIsian] = useState<IsianHPP>(awal?.isian ?? isianAwal);
  const [galat, setGalat] = useState<GalatLangkah>({});
  const produk = useLiveQuery(() => db.produk.orderBy('nama').toArray(), []);
  const tampilkanToast = useToast();
  const idDaftarProduk = useId();

  const ubah = (sebagian: Partial<IsianHPP>) => setIsian((s) => ({ ...s, ...sebagian }));

  const lanjut = () => {
    const g = periksaLangkah(langkah, isian);
    setGalat(g);
    if (Object.keys(g).length > 0) return;
    if (langkah === 1 && isian.hargaSekarang === null) {
      const ada = produk?.find(
        (p) => p.nama.toLowerCase() === isian.namaProduk.trim().toLowerCase(),
      );
      if (ada?.hargaJual != null) ubah({ hargaSekarang: ada.hargaJual });
    }
    setLangkah((l) => Math.min(TOTAL_LANGKAH, l + 1));
  };

  const kembali = () => {
    setGalat({});
    setLangkah((l) => Math.max(1, l - 1));
  };

  const simpan = async (hasil: HasilHPP) => {
    const masukan = keMasukanHPP(isian);
    if (!masukan) return;
    const nama = isian.namaProduk.trim();
    const ada = await db.produk.filter((p) => p.nama.toLowerCase() === nama.toLowerCase()).first();
    const produkId = ada?.id ?? buatId();
    await db.transaction('rw', db.produk, db.hpp, async () => {
      await db.produk.put({
        ...(ada ?? { id: produkId, nama }),
        hargaJual: isian.hargaSekarang ?? ada?.hargaJual ?? null,
      });
      await db.hpp.add({
        id: buatId(),
        produkId,
        ...masukan,
        hppPerUnit: hasil.hppPerUnit,
        hargaSaran: hasil.hargaSaran,
        dibuatPada: waktuIso(),
      });
    });
    tampilkanToast({ pesan: `HPP ${nama} tersimpan.` });
  };

  return (
    <div className="tumpuk kolom-baca">
      <div className="tumpuk-rapat">
        <h2>Kalkulator HPP</h2>
        <p className="teks-muted teks-kecil">HPP = modal untuk bikin satu produk.</p>
      </div>
      <Stepper langkah={langkah} total={TOTAL_LANGKAH} judul={JUDUL_LANGKAH[langkah - 1]!} />

      {langkah === 1 && (
        <Kartu className="tumpuk">
          <Kolom label="Nama produk" galat={galat.namaProduk}>
            {(id, props) => (
              <>
                <input
                  id={id}
                  list={idDaftarProduk}
                  value={isian.namaProduk}
                  maxLength={80}
                  onChange={(e) => ubah({ namaProduk: e.target.value })}
                  {...props}
                />
                <datalist id={idDaftarProduk}>
                  {produk?.map((p) => (
                    <option key={p.id} value={p.nama} />
                  ))}
                </datalist>
              </>
            )}
          </Kolom>
          <Kolom label="Hasil per batch (jumlah produk jadi)" galat={galat.hasilPerBatch}>
            {(id, props) => (
              <KolomAngka
                id={id}
                nilai={isian.hasilPerBatch}
                onUbah={(n) => ubah({ hasilPerBatch: n })}
                {...props}
              />
            )}
          </Kolom>
        </Kartu>
      )}

      {langkah === 2 && (
        <LangkahBahan isian={isian} galat={galat} onUbah={(bahan) => ubah({ bahan })} />
      )}

      {langkah === 3 && <LangkahBiayaLain isian={isian} galat={galat} onUbah={ubah} />}

      {langkah === 4 && <LangkahHasil isian={isian} onUbah={ubah} onSimpan={simpan} />}

      {galat.bahan && <p className="galat-kolom">{galat.bahan}</p>}

      <div className="baris">
        {langkah > 1 && (
          <Tombol varian="garis" onClick={kembali}>
            Kembali
          </Tombol>
        )}
        {langkah < TOTAL_LANGKAH && <Tombol onClick={lanjut}>Lanjut</Tombol>}
        {langkah === TOTAL_LANGKAH && (
          <Tombol
            varian="teks"
            onClick={() => {
              setIsian(isianAwal());
              setLangkah(1);
            }}
          >
            Hitung produk lain
          </Tombol>
        )}
      </div>
    </div>
  );
}

type PropsAria = { 'aria-invalid'?: true; 'aria-describedby'?: string };

function Kolom({
  label,
  galat,
  children,
}: {
  label: string;
  galat?: string;
  children: (id: string, props: PropsAria) => ReactNode;
}) {
  const id = useId();
  const props: PropsAria = galat ? { 'aria-invalid': true, 'aria-describedby': `${id}-galat` } : {};
  return (
    <div className="kolom">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children(id, props)}
      {galat && (
        <p id={`${id}-galat`} className="galat-kolom">
          {galat}
        </p>
      )}
    </div>
  );
}

function KolomAngka({
  id,
  nilai,
  onUbah,
  ...rest
}: { id: string; nilai: number | null; onUbah: (n: number | null) => void } & PropsAria) {
  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      min="0"
      step="any"
      value={nilai ?? ''}
      onChange={(e) => onUbah(e.target.value === '' ? null : Number(e.target.value))}
      {...rest}
    />
  );
}

function PilihSatuan({
  label,
  nilai,
  onUbah,
}: {
  label: string;
  nilai: Satuan;
  onUbah: (s: Satuan) => void;
}) {
  return (
    <div className="kolom">
      <select aria-label={label} value={nilai} onChange={(e) => onUbah(e.target.value as Satuan)}>
        {SATUAN.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}

function LangkahBahan({
  isian,
  galat,
  onUbah,
}: {
  isian: IsianHPP;
  galat: GalatLangkah;
  onUbah: (bahan: IsianBahan[]) => void;
}) {
  const ubahBahan = (b: IsianBahan) =>
    onUbah(isian.bahan.map((x) => (x.kunci === b.kunci ? b : x)));
  return (
    <div className="tumpuk">
      {isian.bahan.map((b, i) => (
        <fieldset key={b.kunci} className="bahan-baris">
          <legend className="label">Bahan {i + 1}</legend>
          <Kolom label="Nama bahan" galat={galat[`${b.kunci}.nama`]}>
            {(id, props) => (
              <input
                id={id}
                value={b.nama}
                maxLength={80}
                onChange={(e) => ubahBahan({ ...b, nama: e.target.value })}
                {...props}
              />
            )}
          </Kolom>
          <KolomUang
            label="Harga beli"
            nilai={b.hargaBeli}
            onUbah={(n) => ubahBahan({ ...b, hargaBeli: n })}
            galat={galat[`${b.kunci}.hargaBeli`]}
          />
          <div className="kolom-satuan">
            <Kolom label="Jumlah beli" galat={galat[`${b.kunci}.jumlahBeli`]}>
              {(id, props) => (
                <KolomAngka
                  id={id}
                  nilai={b.jumlahBeli}
                  onUbah={(n) => ubahBahan({ ...b, jumlahBeli: n })}
                  {...props}
                />
              )}
            </Kolom>
            <PilihSatuan
              label={`Satuan beli bahan ${i + 1}`}
              nilai={b.satuanBeli}
              onUbah={(satuanBeli) => ubahBahan({ ...b, satuanBeli })}
            />
          </div>
          <div className="kolom-satuan">
            <Kolom label="Jumlah dipakai per batch" galat={galat[`${b.kunci}.jumlahPakai`]}>
              {(id, props) => (
                <KolomAngka
                  id={id}
                  nilai={b.jumlahPakai}
                  onUbah={(n) => ubahBahan({ ...b, jumlahPakai: n })}
                  {...props}
                />
              )}
            </Kolom>
            <PilihSatuan
              label={`Satuan pakai bahan ${i + 1}`}
              nilai={b.satuanPakai}
              onUbah={(satuanPakai) => ubahBahan({ ...b, satuanPakai })}
            />
          </div>
          {isian.bahan.length > 1 && (
            <Tombol
              varian="teks"
              ukuran="sm"
              ikon={<Trash size={18} aria-hidden="true" />}
              onClick={() => onUbah(isian.bahan.filter((x) => x.kunci !== b.kunci))}
            >
              Hapus bahan {i + 1}
            </Tombol>
          )}
        </fieldset>
      ))}
      <Tombol
        varian="garis"
        ikon={<Plus size={18} aria-hidden="true" />}
        onClick={() => onUbah([...isian.bahan, bahanKosong()])}
      >
        Tambah bahan
      </Tombol>
    </div>
  );
}

function LangkahBiayaLain({
  isian,
  galat,
  onUbah,
}: {
  isian: IsianHPP;
  galat: GalatLangkah;
  onUbah: (s: Partial<IsianHPP>) => void;
}) {
  const ubahAlat = (a: IsianAlat) =>
    onUbah({ alat: isian.alat.map((x) => (x.kunci === a.kunci ? a : x)) });
  return (
    <div className="tumpuk">
      <Kartu className="tumpuk">
        <KolomUang
          label="Tenaga kerja per batch"
          nilai={isian.tenagaKerja}
          onUbah={(n) => onUbah({ tenagaKerja: n })}
          keterangan="Kosongkan bila dikerjakan sendiri."
        />
        <KolomUang
          label="Gas, listrik, dan lain-lain per batch"
          nilai={isian.overhead}
          onUbah={(n) => onUbah({ overhead: n })}
        />
        <KolomUang
          label="Kemasan per produk"
          nilai={isian.kemasanPerUnit}
          onUbah={(n) => onUbah({ kemasanPerUnit: n })}
        />
      </Kartu>
      {isian.alat.map((a, i) => (
        <fieldset key={a.kunci} className="bahan-baris">
          <legend className="label">Alat {i + 1} (penyusutan)</legend>
          <Kolom label="Nama alat" galat={galat[`${a.kunci}.nama`]}>
            {(id, props) => (
              <input
                id={id}
                value={a.nama}
                maxLength={80}
                onChange={(e) => ubahAlat({ ...a, nama: e.target.value })}
                {...props}
              />
            )}
          </Kolom>
          <KolomUang
            label="Harga alat"
            nilai={a.hargaAlat}
            onUbah={(n) => ubahAlat({ ...a, hargaAlat: n })}
            galat={galat[`${a.kunci}.hargaAlat`]}
          />
          <Kolom label="Umur pakai (bulan)" galat={galat[`${a.kunci}.umurBulan`]}>
            {(id, props) => (
              <KolomAngka
                id={id}
                nilai={a.umurBulan}
                onUbah={(n) => ubahAlat({ ...a, umurBulan: n })}
                {...props}
              />
            )}
          </Kolom>
          <Kolom label="Batch per bulan" galat={galat[`${a.kunci}.batchPerBulan`]}>
            {(id, props) => (
              <KolomAngka
                id={id}
                nilai={a.batchPerBulan}
                onUbah={(n) => ubahAlat({ ...a, batchPerBulan: n })}
                {...props}
              />
            )}
          </Kolom>
          <Tombol
            varian="teks"
            ukuran="sm"
            ikon={<Trash size={18} aria-hidden="true" />}
            onClick={() => onUbah({ alat: isian.alat.filter((x) => x.kunci !== a.kunci) })}
          >
            Hapus alat {i + 1}
          </Tombol>
        </fieldset>
      ))}
      <Tombol
        varian="garis"
        ikon={<Plus size={18} aria-hidden="true" />}
        onClick={() => onUbah({ alat: [...isian.alat, alatKosong()] })}
      >
        Tambah alat (opsional)
      </Tombol>
    </div>
  );
}

function LangkahHasil({
  isian,
  onUbah,
  onSimpan,
}: {
  isian: IsianHPP;
  onUbah: (s: Partial<IsianHPP>) => void;
  onSimpan: (hasil: HasilHPP) => Promise<void>;
}) {
  const idMarkup = useId();
  const masukan = keMasukanHPP(isian);
  let hasil: HasilHPP | null = null;
  let pesanGalat: string | null = null;
  try {
    hasil = masukan ? hitungHPP(masukan) : null;
  } catch (err) {
    pesanGalat = err instanceof Error ? err.message : TEKS.galatUmum;
  }
  if (!hasil) {
    return (
      <p className="galat-kolom">
        {pesanGalat ?? 'Isian belum lengkap. Kembali ke langkah sebelumnya ya, Kak.'}
      </p>
    );
  }

  const penilaian =
    isian.hargaSekarang === null ? null : nilaiHarga(isian.hargaSekarang, hasil.hppPerUnit);

  return (
    <div className="tumpuk hasil-hpp">
      <Kartu>
        <dl>
          <dt>Modal per produk (HPP)</dt>
          <dd className="uang" data-testid="hpp-per-unit">
            ≈ {rupiah(hasil.hppTampil)}
          </dd>
          <dt>Total biaya per batch</dt>
          <dd className="uang" data-testid="total-batch">
            {rupiah(hasil.totalBiayaBatch)}
          </dd>
        </dl>
      </Kartu>
      <Kartu className="tumpuk">
        <div className="kolom">
          <label className="label" htmlFor={idMarkup}>
            Untung yang Kakak mau (%)
          </label>
          <input
            id={idMarkup}
            type="number"
            inputMode="numeric"
            min="0"
            max="1000"
            value={isian.markupPersen}
            onChange={(e) => onUbah({ markupPersen: Math.max(0, Number(e.target.value) || 0) })}
          />
        </div>
        <p className="baris">
          <span className="label">Harga jual disarankan</span>
          <strong className="uang" data-testid="harga-saran">
            {rupiah(hasil.hargaSaran)}
          </strong>
        </p>
        <KolomUang
          label="Harga jual sekarang"
          nilai={isian.hargaSekarang}
          onUbah={(n) => onUbah({ hargaSekarang: n })}
        />
        {penilaian && (
          <div className="status-harga" role="status">
            <LencanaStatus nada={NADA_HARGA[penilaian.status]}>
              {LABEL_HARGA[penilaian.status]}
            </LencanaStatus>
            <p>{teksStatusHarga(penilaian)}</p>
          </div>
        )}
        <div className="baris">
          <Tombol varian="aksen" onClick={() => onUbah({ hargaSekarang: hasil.hargaSaran })}>
            Pakai {rupiah(hasil.hargaSaran)}
          </Tombol>
          <Tombol onClick={() => void onSimpan(hasil)}>Simpan</Tombol>
        </div>
      </Kartu>
      <PenjelasanHpp isian={isian} hasil={hasil} status={penilaian?.status} />
    </div>
  );
}

function PenjelasanHpp({
  isian,
  hasil,
  status,
}: {
  isian: IsianHPP;
  hasil: HasilHPP;
  status?: StatusHarga;
}) {
  const ai = useAI('explain');
  const daring = useDaring();
  const minta = () =>
    ai.jalankan({
      jenis: 'hpp',
      angka: {
        hppPerUnit: hasil.hppTampil,
        totalBiayaBatch: Math.round(hasil.totalBiayaBatch),
        hasilPerBatch: isian.hasilPerBatch ?? 0,
        hargaSaran: hasil.hargaSaran,
        ...(isian.hargaSekarang === null ? {} : { hargaSekarang: isian.hargaSekarang }),
      },
      konteks: {
        namaProduk: isian.namaProduk.trim().slice(0, 80),
        ...(status ? { statusHarga: status } : {}),
      },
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

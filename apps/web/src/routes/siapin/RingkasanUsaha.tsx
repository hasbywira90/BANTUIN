import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import { CopyIcon as Copy } from '@phosphor-icons/react/dist/csr/Copy';
import { DownloadSimpleIcon as DownloadSimple } from '@phosphor-icons/react/dist/csr/DownloadSimple';
import {
  JenisUsaha,
  Kanal,
  LamaUsaha,
  ringkasUsaha,
  type AngkaRingkasan,
  type ProfilUsaha,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { ambilProfil, simpanProfil } from '../../db/profil.js';
import { useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { tandaiJejak } from '../../lib/jejak.js';
import { LABEL_JENIS_USAHA, LABEL_KANAL, LABEL_LAMA_USAHA } from '../../lib/label.js';
import { adaDataSensitif, PESAN_SENSITIF } from '../../lib/sensitif.js';
import { salinTeks, unduhTeks } from '../../lib/salin.js';
import { rupiah } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';

interface IsianProfil {
  namaUsaha: string;
  jenisUsaha: JenisUsaha | null;
  lamaUsaha: LamaUsaha | null;
  kanalJual: Kanal[];
}

const dariProfil = (p: ProfilUsaha | null): IsianProfil => ({
  namaUsaha: p?.namaUsaha ?? '',
  jenisUsaha: p?.jenisUsaha ?? null,
  lamaUsaha: p?.lamaUsaha ?? null,
  kanalJual: p?.kanalJual ?? [],
});

/** Teks lengkap untuk disalin atau diunduh: angka dari Catetin + narasi yang sudah diedit. */
export function susunTeksRingkasan(isian: IsianProfil, angka: AngkaRingkasan, narasi: string) {
  const baris = [
    `RINGKASAN USAHA${isian.namaUsaha.trim() ? `: ${isian.namaUsaha.trim()}` : ''}`,
    isian.jenisUsaha ? `Jenis usaha: ${LABEL_JENIS_USAHA[isian.jenisUsaha]}` : null,
    isian.lamaUsaha ? `Lama usaha: ${LABEL_LAMA_USAHA[isian.lamaUsaha]}` : null,
    isian.kanalJual.length
      ? `Kanal jualan: ${isian.kanalJual.map((k) => LABEL_KANAL[k]).join(', ')}`
      : null,
    `Rata-rata pemasukan per bulan: ${rupiah(angka.rataRataPemasukanBulanan)}`,
    `Jumlah bulan tercatat: ${angka.jumlahBulanTercatat}`,
    angka.produkUtama.length ? `Produk utama: ${angka.produkUtama.join(', ')}` : null,
    '',
    narasi.trim(),
    '',
    'Angka dihitung dari catatan Catetin di aplikasi BANTUIN.',
  ];
  return baris.filter((b) => b !== null).join('\n');
}

/** Ringkasan Usaha (SDD 10.4): angka dari Catetin, AI hanya menulis narasi yang bisa diedit. */
export function RingkasanUsaha() {
  const data = useLiveQuery(async () => {
    const [profil, transaksi] = await Promise.all([ambilProfil(), db.transaksi.toArray()]);
    return { profil: profil ?? null, angka: ringkasUsaha(transaksi) };
  }, []);
  if (!data) return null;
  return <IsiRingkasan profil={data.profil} angka={data.angka} />;
}

function IsiRingkasan({ profil, angka }: { profil: ProfilUsaha | null; angka: AngkaRingkasan }) {
  const [isian, setIsian] = useState<IsianProfil>(() => dariProfil(profil));
  const [narasi, setNarasi] = useState('');
  const [galat, setGalat] = useState<string | null>(null);
  const ai = useAI('siapinSummary');
  const daring = useDaring();
  const tampilkanToast = useToast();
  const id = useId();
  const sensitif = adaDataSensitif(`${isian.namaUsaha} ${narasi}`);

  const susun = async () => {
    if (!isian.jenisUsaha || !isian.lamaUsaha) {
      setGalat('Pilih jenis dan lama usaha dulu ya, Kak.');
      return;
    }
    setGalat(null);
    const namaUsaha = isian.namaUsaha.trim();
    await simpanProfil({
      jenisUsaha: isian.jenisUsaha,
      lamaUsaha: isian.lamaUsaha,
      kanalJual: isian.kanalJual,
      ...(namaUsaha ? { namaUsaha } : {}),
    });
    const res = await ai.jalankan({
      ...(namaUsaha ? { namaUsaha } : {}),
      jenisUsaha: isian.jenisUsaha,
      lamaUsaha: isian.lamaUsaha,
      produkUtama: angka.produkUtama,
      rataRataPemasukanBulanan: angka.rataRataPemasukanBulanan,
      jumlahBulanTercatat: angka.jumlahBulanTercatat,
      kanalJual: isian.kanalJual,
    });
    if (res) setNarasi(res.narasi);
  };

  const teksLengkap = () => susunTeksRingkasan(isian, angka, narasi);
  const salin = async () => {
    const ok = await salinTeks(teksLengkap());
    if (ok) tandaiJejak('ringkasanUsahaDisimpan');
    tampilkanToast({ pesan: ok ? 'Ringkasan tersalin.' : TEKS.gagalSalin });
  };
  const unduh = () => {
    unduhTeks('ringkasan-usaha.txt', teksLengkap());
    tandaiJejak('ringkasanUsahaDisimpan');
    tampilkanToast({ pesan: 'Ringkasan diunduh.' });
  };

  return (
    <>
      <Link className="tombol tombol-teks tombol-sm" to="/app/siapin">
        <ArrowLeft size={18} aria-hidden="true" />
        Siapin
      </Link>
      <h1>Ringkasan Usaha</h1>

      <Kartu className="tumpuk rekap-usaha">
        <h2>Dari catatan Catetin</h2>
        <dl className="angka-ringkasan">
          <div>
            <dt>Rata-rata pemasukan per bulan</dt>
            <dd className="uang" data-testid="rata-pemasukan">
              {rupiah(angka.rataRataPemasukanBulanan)}
            </dd>
          </div>
          <div>
            <dt>Bulan tercatat</dt>
            <dd data-testid="bulan-tercatat">{angka.jumlahBulanTercatat}</dd>
          </div>
          <div>
            <dt>Produk utama</dt>
            <dd>{angka.produkUtama.length ? angka.produkUtama.join(', ') : 'Belum ada'}</dd>
          </div>
        </dl>
        {angka.jumlahBulanTercatat < 1 && (
          <p className="teks-kecil teks-muted">
            Tambahkan penjualan agar ringkasan lebih lengkap.{' '}
            <Link className="tautan-panah" to="/app/catetin">
              Catat penjualan
            </Link>
          </p>
        )}
      </Kartu>

      <Kartu className="tumpuk profil-usaha">
        <h2>Tentang usaha Kakak</h2>
        <div className="kolom">
          <label className="label" htmlFor={`${id}-nama`}>
            Nama usaha (boleh dikosongkan)
          </label>
          <input
            id={`${id}-nama`}
            maxLength={80}
            value={isian.namaUsaha}
            onChange={(e) => setIsian({ ...isian, namaUsaha: e.target.value })}
          />
        </div>
        <div className="kolom">
          <label className="label" htmlFor={`${id}-jenis`}>
            Jenis usaha
          </label>
          <select
            id={`${id}-jenis`}
            value={isian.jenisUsaha ?? ''}
            onChange={(e) =>
              setIsian({ ...isian, jenisUsaha: (e.target.value || null) as JenisUsaha | null })
            }
          >
            <option value="">Pilih…</option>
            {JenisUsaha.options.map((j) => (
              <option key={j} value={j}>
                {LABEL_JENIS_USAHA[j]}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="pilihan-besar">
          <legend className="label">Sudah berapa lama usaha berjalan?</legend>
          {LamaUsaha.options.map((l) => (
            <label key={l} className="pilihan">
              <input
                type="radio"
                name={`${id}-lama`}
                checked={isian.lamaUsaha === l}
                onChange={() => setIsian({ ...isian, lamaUsaha: l })}
              />
              <span>{LABEL_LAMA_USAHA[l]}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="pilihan-besar">
          <legend className="label">Kanal jualan</legend>
          {Kanal.options.map((k) => (
            <label key={k} className="pilihan">
              <input
                type="checkbox"
                checked={isian.kanalJual.includes(k)}
                onChange={(e) =>
                  setIsian({
                    ...isian,
                    kanalJual: e.target.checked
                      ? [...isian.kanalJual, k]
                      : isian.kanalJual.filter((x) => x !== k),
                  })
                }
              />
              <span>{LABEL_KANAL[k]}</span>
            </label>
          ))}
        </fieldset>
        {galat && (
          <p className="galat-kolom" role="alert">
            {galat}
          </p>
        )}
        <Tombol onClick={susun} memuat={ai.status === 'memuat'} disabled={!daring}>
          Susun narasi
        </Tombol>
        {!daring && <p className="teks-kecil teks-muted">{TEKS.perluInternet}</p>}
      </Kartu>

      {ai.status === 'galat' && ai.error && (
        <GelembungChat peran="cilin" ekspresi="ragu">
          {ai.error.message} Kakak tetap bisa menulis narasi sendiri di bawah.
        </GelembungChat>
      )}

      <Kartu className="tumpuk">
        <label className="label" htmlFor={`${id}-narasi`}>
          Narasi (boleh diedit)
        </label>
        <textarea
          id={`${id}-narasi`}
          rows={6}
          maxLength={800}
          value={narasi}
          onChange={(e) => setNarasi(e.target.value)}
        />
        {ai.status === 'berhasil' && <PenandaAI demo={ai.demo} />}
        {sensitif && (
          <p className="galat-kolom" role="alert">
            {PESAN_SENSITIF}
          </p>
        )}
        <div className="baris">
          <Tombol
            varian="garis"
            ikon={<Copy size={18} aria-hidden="true" />}
            onClick={salin}
            disabled={sensitif}
          >
            Salin
          </Tombol>
          <Tombol
            varian="garis"
            ikon={<DownloadSimple size={18} aria-hidden="true" />}
            onClick={unduh}
            disabled={sensitif}
          >
            Unduh teks
          </Tombol>
        </div>
      </Kartu>
    </>
  );
}

import { MagnifyingGlassIcon as MagnifyingGlass } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { normalisasiItem, type Transaksi } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { BarisTransaksi } from '../../components/catetin/BarisTransaksi.js';
import { FormTransaksi } from '../../components/catetin/FormTransaksi.js';
import {
  drafDariTransaksi,
  drafValid,
  keTransaksi,
  type DrafTransaksi,
} from '../../components/catetin/draf.js';
import { KeadaanKosong } from '../../components/umum/KeadaanKosong.js';
import { Sheet } from '../../components/umum/Sheet.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { useToast } from '../../components/umum/Toast.js';
import { db } from '../../db/db.js';
import { tanggalPanjang } from '../../lib/format.js';
import { TEKS } from '../../lib/teks.js';

const UKURAN_HALAMAN = 40;

/** Riwayat transaksi: cari, edit, hapus dengan Urungkan 5 detik (DESIGN 6.4). */
export function Riwayat() {
  // getAll pada indeks menaik menghindari satu putaran cursor per catatan.
  const semua = useLiveQuery(
    async () => (await db.transaksi.orderBy('[tanggal+tipe]').toArray()).reverse(),
    [],
  );
  const [batas, setBatas] = useState(UKURAN_HALAMAN);
  const [cari, setCari] = useState('');
  const [diedit, setDiedit] = useState<{ asli: Transaksi; draf: DrafTransaksi } | null>(null);
  const tampilkanToast = useToast();
  const idCari = useId();

  if (!semua) return <p role="status">Membuka riwayat…</p>;
  if (semua.length === 0) {
    return (
      <KeadaanKosong
        judul="Riwayat masih kosong"
        teks={TEKS.kosongCatetin}
        aksi={
          <Link className="tombol tombol-utama" to="/app/catetin">
            Catat sekarang
          </Link>
        }
      />
    );
  }

  const kata = normalisasiItem(cari);
  const tersaring = kata ? semua.filter((t) => normalisasiItem(t.item).includes(kata)) : semua;
  const perTanggal = new Map<string, Transaksi[]>();
  for (const t of tersaring.slice(0, batas)) {
    const grup = perTanggal.get(t.tanggal);
    if (grup) grup.push(t);
    else perTanggal.set(t.tanggal, [t]);
  }

  const hapus = async (t: Transaksi) => {
    await db.transaksi.delete(t.id);
    tampilkanToast({
      pesan: `${t.item} dihapus.`,
      urungkan: () => void db.transaksi.put(t),
    });
  };

  const simpanEdit = async () => {
    if (!diedit || !drafValid(diedit.draf)) return;
    const baru = keTransaksi(diedit.draf, diedit.asli.sumber, diedit.asli.teksAsli, diedit.asli.id);
    await db.transaksi.put({ ...baru, dibuatPada: diedit.asli.dibuatPada });
    setDiedit(null);
    tampilkanToast({ pesan: 'Perubahan tersimpan.' });
  };

  return (
    <div className="tumpuk riwayat-catetin">
      <h2>Riwayat</h2>
      <div className="kolom">
        <label className="label" htmlFor={idCari}>
          Cari barang
        </label>
        <div className="baris">
          <MagnifyingGlass size={20} aria-hidden="true" />
          <input
            id={idCari}
            type="search"
            value={cari}
            onChange={(e) => {
              setCari(e.target.value);
              setBatas(UKURAN_HALAMAN);
            }}
            placeholder="mis. gula"
          />
        </div>
      </div>
      <p role="status" className="teks-kecil teks-muted">
        {tersaring.length === 0
          ? 'Tidak ada catatan yang cocok.'
          : `${Math.min(batas, tersaring.length)} dari ${tersaring.length} catatan`}
      </p>
      {[...perTanggal].map(([tanggal, daftar]) => (
        <section key={tanggal} className="tumpuk" aria-label={tanggalPanjang(tanggal)}>
          <h3 className="teks-kecil teks-muted">{tanggalPanjang(tanggal)}</h3>
          <ul className="daftar-transaksi">
            {daftar.map((t) => (
              <BarisTransaksi
                key={t.id}
                tipe={t.tipe}
                item={t.item}
                jumlah={t.jumlah}
                hargaSatuan={t.hargaSatuan}
                total={t.total}
                pribadi={t.pribadi}
                onEdit={() => setDiedit({ asli: t, draf: drafDariTransaksi(t) })}
                onHapus={() => hapus(t)}
              />
            ))}
          </ul>
        </section>
      ))}

      {batas < tersaring.length && (
        <Tombol varian="garis" onClick={() => setBatas((n) => n + UKURAN_HALAMAN)}>
          Tampilkan lagi
        </Tombol>
      )}
      <Sheet
        buka={diedit !== null}
        onTutup={() => setDiedit(null)}
        judul="Edit catatan"
        aksi={
          <>
            <Tombol lebarPenuh onClick={simpanEdit} disabled={!diedit || !drafValid(diedit.draf)}>
              Simpan perubahan
            </Tombol>
            <Tombol lebarPenuh varian="garis" onClick={() => setDiedit(null)}>
              Batal
            </Tombol>
          </>
        }
      >
        {diedit && (
          <FormTransaksi
            draf={diedit.draf}
            onUbah={(d) => setDiedit({ ...diedit, draf: d })}
            tampilGalat
            tampilTanggal
          />
        )}
      </Sheet>
    </div>
  );
}

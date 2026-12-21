import { useState } from 'react';
import { rupiah } from '../../lib/format.js';
import { PenandaAI } from '../umum/PenandaAI.js';
import { Sheet } from '../umum/Sheet.js';
import { Tombol } from '../umum/Tombol.js';
import { BarisTransaksi } from './BarisTransaksi.js';
import { FormTransaksi } from './FormTransaksi.js';
import { drafValid, ringkasDraf, totalDraf, type DrafTransaksi } from './draf.js';

export interface PropsSheetKonfirmasi {
  buka: boolean;
  drafAwal: readonly DrafTransaksi[];
  onSimpan: (daftar: DrafTransaksi[]) => void | Promise<void>;
  onBatal: () => void;
  /** Hasil berasal dari mode demo. */
  demo?: boolean;
}

/**
 * Sheet konfirmasi hasil AI (DESIGN 8.3): tiap baris bisa diedit atau dihapus, ditandai pribadi;
 * baris ragu diberi label "Cek dulu ya". Tidak ada yang tersimpan sebelum Simpan ditekan.
 */
export function SheetKonfirmasi({ buka, drafAwal, onSimpan, onBatal, demo }: PropsSheetKonfirmasi) {
  return (
    <Sheet buka={buka} onTutup={onBatal} judul="Aku catat begini, benar Kak?">
      {buka && (
        <IsiKonfirmasi drafAwal={drafAwal} onSimpan={onSimpan} onBatal={onBatal} demo={demo} />
      )}
    </Sheet>
  );
}

function IsiKonfirmasi({ drafAwal, onSimpan, onBatal, demo }: Omit<PropsSheetKonfirmasi, 'buka'>) {
  const [daftar, setDaftar] = useState<DrafTransaksi[]>(() => [...drafAwal]);
  const [diedit, setDiedit] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);

  const ubahBaris = (d: DrafTransaksi) =>
    setDaftar((s) => s.map((x) => (x.kunci === d.kunci ? d : x)));
  const hapusBaris = (kunci: string) => {
    setDaftar((s) => s.filter((x) => x.kunci !== kunci));
    if (diedit === kunci) setDiedit(null);
  };

  const semuaValid = daftar.length > 0 && daftar.every(drafValid);
  const { masuk, keluar } = ringkasDraf(daftar);

  const simpan = async () => {
    if (!semuaValid) return;
    setMenyimpan(true);
    try {
      await onSimpan(daftar.map((d) => ({ ...d, item: d.item.trim() })));
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div className="tumpuk">
      {daftar.length === 0 ? (
        <p>Semua baris sudah dihapus. Tekan Batal untuk kembali.</p>
      ) : (
        <ul className="daftar-transaksi">
          {daftar.map((d) =>
            diedit === d.kunci ? (
              <li key={d.kunci} className="baris-edit">
                <FormTransaksi draf={d} onUbah={ubahBaris} tampilGalat tampilTanggal />
                <Tombol
                  varian="garis"
                  ukuran="sm"
                  disabled={!drafValid(d)}
                  onClick={() => {
                    ubahBaris({ ...d, ragu: false });
                    setDiedit(null);
                  }}
                >
                  Selesai edit
                </Tombol>
              </li>
            ) : (
              <BarisKonfirmasi
                key={d.kunci}
                draf={d}
                onEdit={() => setDiedit(d.kunci)}
                onHapus={() => hapusBaris(d.kunci)}
                onPribadi={(pribadi) => ubahBaris({ ...d, pribadi })}
              />
            ),
          )}
        </ul>
      )}

      {daftar.length > 0 && (
        <dl className="ringkas-draf">
          <div>
            <dt>Masuk</dt>
            <dd className="uang">{rupiah(masuk)}</dd>
          </div>
          <div>
            <dt>Keluar</dt>
            <dd className="uang">{rupiah(keluar)}</dd>
          </div>
        </dl>
      )}
      {!semuaValid && daftar.length > 0 && (
        <p className="galat-kolom" role="status">
          Ada baris yang belum lengkap. Ketuk Edit untuk melengkapinya.
        </p>
      )}

      <PenandaAI demo={demo} />

      <div className="tumpuk aksi-konfirmasi">
        <Tombol
          lebarPenuh
          onClick={simpan}
          disabled={!semuaValid || diedit !== null}
          memuat={menyimpan}
        >
          Simpan {daftar.length} transaksi
        </Tombol>
        <Tombol lebarPenuh varian="garis" onClick={onBatal}>
          Batal
        </Tombol>
      </div>
    </div>
  );
}

function BarisKonfirmasi({
  draf,
  onEdit,
  onHapus,
  onPribadi,
}: {
  draf: DrafTransaksi;
  onEdit: () => void;
  onHapus: () => void;
  onPribadi: (pribadi: boolean) => void;
}) {
  return (
    <>
      <BarisTransaksi
        tipe={draf.tipe}
        item={draf.item}
        jumlah={draf.jumlah}
        hargaSatuan={draf.hargaSatuan}
        total={totalDraf(draf)}
        pribadi={draf.pribadi}
        ragu={draf.ragu || !drafValid(draf)}
        onEdit={onEdit}
        onHapus={onHapus}
      />
      <li className="baris-pribadi">
        <label className="centang">
          <input
            type="checkbox"
            checked={draf.pribadi}
            onChange={(e) => onPribadi(e.target.checked)}
          />
          Uang pribadi ({draf.item || 'baris ini'})
        </label>
      </li>
    </>
  );
}

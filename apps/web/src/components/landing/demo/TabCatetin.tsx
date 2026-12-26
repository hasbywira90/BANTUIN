import { susunLaporan, type Ekspresi, type TransaksiLaporan } from '@bantuin/shared';
import { useEffect, useRef, useState } from 'react';
import { tanggalPendek } from '../../../lib/format.js';
import { TEKS } from '../../../lib/teks.js';
import { BarisTransaksi } from '../../catetin/BarisTransaksi.js';
import { drafDariTerurai, ringkasDraf, totalDraf, type DrafTransaksi } from '../../catetin/draf.js';
import { GrafikBatang } from '../../catetin/GrafikBatang.js';
import { GelembungChat } from '../../cilin/GelembungChat.js';
import { Chip } from '../../umum/Chip.js';
import { Tombol } from '../../umum/Tombol.js';
import { rupiah } from '../../../lib/format.js';
import { AngkaAnimasi } from './AngkaAnimasi.js';
import { CONTOH_CATETIN, HARI_INI, type ContohCatetin } from './data.js';
import { KerangkaTab } from './KerangkaTab.js';

const JEDA_BERPIKIR = 700;

interface Pesan {
  peran: 'pengguna' | 'cilin';
  teks: string;
  ekspresi?: Ekspresi;
}

/**
 * Tab Catetin: kalimat contoh → Cilin berpikir 700 ms → konfirmasi → Simpan → panel Hasil.
 * Tidak memanggil AI dan tidak menyimpan apa pun (hanya state di memori).
 */
export function TabCatetin() {
  const [pesan, setPesan] = useState<Pesan[]>([
    { peran: 'cilin', teks: 'Ceritakan penjualan atau belanjamu hari ini, Kak.' },
  ]);
  const [berpikir, setBerpikir] = useState(false);
  const [draf, setDraf] = useState<DrafTransaksi[] | null>(null);
  const [tersimpan, setTersimpan] = useState<TransaksiLaporan[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const tambah = (p: Pesan) => setPesan((s) => [...s, p]);

  const pilih = (c: ContohCatetin) => {
    if (berpikir || draf) return;
    tambah({ peran: 'pengguna', teks: c.teks });
    setBerpikir(true);
    timer.current = setTimeout(() => {
      setBerpikir(false);
      setDraf(c.hasil.transaksi.map(drafDariTerurai));
      tambah({ peran: 'cilin', teks: 'Aku catat begini, benar Kak?', ekspresi: 'senang' });
    }, JEDA_BERPIKIR);
  };

  const simpan = () => {
    if (!draf) return;
    const baru: TransaksiLaporan[] = [];
    for (const d of draf) {
      const total = totalDraf(d);
      if (total !== null)
        baru.push({ tanggal: d.tanggal, tipe: d.tipe, item: d.item, total, pribadi: d.pribadi });
    }
    setTersimpan((s) => [...s, ...baru]);
    setDraf(null);
    tambah({ peran: 'cilin', teks: TEKS.berhasilSimpan, ekspresi: 'berhasil' });
  };

  const batal = () => {
    setDraf(null);
    tambah({ peran: 'cilin', teks: 'Oke Kak, tidak jadi kucatat.', ekspresi: 'senang' });
  };

  const harian = susunLaporan(tersimpan, 'harian', HARI_INI);
  const mingguan = susunLaporan(tersimpan, 'mingguan', HARI_INI);
  const ringkas = draf ? ringkasDraf(draf) : null;

  return (
    <KerangkaTab
      chat={
        <>
          {pesan.map((p, i) => (
            <GelembungChat key={i} peran={p.peran} ekspresi={p.ekspresi}>
              {p.teks}
            </GelembungChat>
          ))}
          {berpikir && (
            <GelembungChat peran="cilin" ekspresi="berpikir">
              {TEKS.memuat}
            </GelembungChat>
          )}
          {draf && (
            <section className="kartu demo-konfirmasi" aria-label="Konfirmasi catatan">
              <h3>Aku catat begini, benar Kak?</h3>
              <ul className="daftar-transaksi">
                {draf.map((d) => (
                  <BarisTransaksi
                    key={d.kunci}
                    tipe={d.tipe}
                    item={d.item}
                    jumlah={d.jumlah}
                    hargaSatuan={d.hargaSatuan}
                    total={totalDraf(d)}
                  />
                ))}
              </ul>
              {ringkas && (
                <p className="teks-kecil teks-muted uang">
                  Masuk {rupiah(ringkas.masuk)} · Keluar {rupiah(ringkas.keluar)}
                </p>
              )}
              <div className="baris">
                <Tombol ukuran="sm" onClick={simpan}>
                  Simpan {draf.length} transaksi
                </Tombol>
                <Tombol ukuran="sm" varian="garis" onClick={batal}>
                  Batal
                </Tombol>
              </div>
            </section>
          )}
        </>
      }
      chip={CONTOH_CATETIN.map((c) => (
        <Chip key={c.teks} disabled={berpikir || draf !== null} onClick={() => pilih(c)}>
          {c.teks}
        </Chip>
      ))}
      hasil={
        <div className="tumpuk">
          <p className="label-mono">HASIL</p>
          <p className="demo-hari">Hari ini · {tanggalPendek(HARI_INI)}</p>
          <dl className="demo-angka">
            <div>
              <dt>Masuk</dt>
              <dd>
                <AngkaAnimasi nilai={harian.pemasukan} testId="demo-masuk" />
              </dd>
            </div>
            <div>
              <dt>Keluar</dt>
              <dd>
                <AngkaAnimasi nilai={harian.pengeluaran} testId="demo-keluar" />
              </dd>
            </div>
            <div className="demo-untung">
              <dt>Sisa uang</dt>
              <dd>
                <AngkaAnimasi nilai={harian.selisihKas} testId="demo-sisa" />
              </dd>
            </div>
          </dl>
          <GrafikBatang data={mingguan.perHari} tanpaTabel />
          <p className="teks-kecil teks-muted">Angka dihitung kode, bukan AI.</p>
        </div>
      }
    />
  );
}

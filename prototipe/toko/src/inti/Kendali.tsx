import { ArrowCounterClockwiseIcon as Ulangi } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise';
import { PauseIcon as Jeda } from '@phosphor-icons/react/dist/csr/Pause';
import { PlayIcon as Putar } from '@phosphor-icons/react/dist/csr/Play';
import { XIcon as Tutup } from '@phosphor-icons/react/dist/csr/X';
import { useRef, type ReactNode } from 'react';
import { Cilin } from '@web/components/cilin/Cilin.js';
import { LencanaStatus } from '@web/components/umum/LencanaStatus.js';
import { Tombol } from '@web/components/umum/Tombol.js';
import { IkonModul } from '@web/ilustrasi/ikon-modul.js';
import { angka, rupiah, tanggalPendek } from '@web/lib/format.js';
import { LABEL_AREA, LABEL_STATUS, NADA_STATUS } from '@web/lib/label.js';
import { LANGKAH_CONTOH } from './contoh.js';
import { ceritakan, type Keadaan, type ObjekId } from './keadaan.js';
import { MAKS_POSTER, OBJEK } from './tata.js';
import type { Toko } from './useToko.js';

export function DeretObjek({ toko }: { toko: Toko }) {
  return (
    <div className="deret" role="group" aria-label="Benda di toko">
      {OBJEK.map((o) => (
        <button
          key={o.id}
          type="button"
          className="deret-tombol"
          aria-pressed={toko.terpilih === o.id}
          aria-label={o.benda === o.nama ? o.nama : `${o.benda}, ${o.nama}`}
          onClick={() => toko.pilih(o.id)}
        >
          {o.id === 'cilin' ? (
            <Cilin ekspresi="senang" dekoratif />
          ) : (
            <IkonModul modul={o.id} ukuran={32} />
          )}
          {o.nama}
        </button>
      ))}
    </div>
  );
}

const Baris = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

function Isi({ k, id }: { k: Keadaan; id: ObjekId }) {
  if (id === 'catetin' && k.catetin.baris.length > 0) {
    const { pemasukan, pengeluaran, selisihKas } = k.catetin.laporan;
    return (
      <>
        <ul className="rinci">
          {k.catetin.baris.slice(0, 5).map((t) => (
            <li key={t.id}>
              <span>{t.jumlah === 1 ? t.item : `${angka(t.jumlah)} ${t.item}`}</span>
              <span className="uang">
                {t.tipe === 'masuk' ? '+' : '-'}
                {rupiah(t.total)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="rinci rinci-total">
          <Baris label="Uang masuk">{rupiah(pemasukan)}</Baris>
          <Baris label="Uang keluar">{rupiah(pengeluaran)}</Baris>
          <Baris label={selisihKas < 0 ? 'Lebih banyak keluar' : 'Sisa uang hari ini'}>
            {rupiah(Math.abs(selisihKas))}
          </Baris>
        </dl>
      </>
    );
  }
  if (id === 'cekin' && k.cekin) {
    return (
      <>
        <ul className="rinci rinci-area">
          {k.cekin.area.map((a) => (
            <li key={a.area}>
              <strong>{LABEL_AREA[a.area]}</strong>
              <LencanaStatus nada={NADA_STATUS[a.status]}>{LABEL_STATUS[a.status]}</LencanaStatus>
              <p className="teks-kecil teks-muted">{a.alasan}</p>
            </li>
          ))}
        </ul>
        <p className="teks-kecil teks-muted">Dicek {tanggalPendek(k.cekin.tanggal)}</p>
      </>
    );
  }
  if (id === 'ramein' && k.ramein.poster.length > 0) {
    return (
      <ul className="rinci">
        {k.ramein.poster.slice(0, MAKS_POSTER).map((p) => (
          <li key={p.id}>
            <span>Poster {p.nama}</span>
            {p.hargaJual !== null && <span className="uang">{rupiah(p.hargaJual)}</span>}
          </li>
        ))}
      </ul>
    );
  }
  if (id === 'siapin') {
    return (
      <dl className="rinci">
        <Baris label="Siap">{k.siapin.siap} berkas</Baris>
        <Baris label="Masih diurus">{k.siapin.diurus} berkas</Baris>
        <Baris label="Ringkasan Usaha">{k.siapin.ringkasanUsaha ? 'Ada' : 'Belum ada'}</Baris>
      </dl>
    );
  }
  return null;
}

/** Panel kontekstual: isi benda yang dipilih, atau ringkasan seluruh toko. */
export function Panel({ toko }: { toko: Toko }) {
  const { keadaan: k, terpilih, sumber, langkah, cerita } = toko;
  const o = OBJEK.find((x) => x.id === terpilih);
  const contoh = sumber === 'contoh';
  const sisa = LANGKAH_CONTOH.filter((l) => l.objek === terpilih && !langkah.has(l.id));
  const [berikut] = sisa;
  const judul = useRef<HTMLHeadingElement>(null);
  const terakhir = k.catetin.tanggalTerakhir;
  return (
    <section className="panel kartu" aria-label={o ? o.benda : 'Isi toko'}>
      {o ? (
        <>
          <header className="panel-kepala">
            <h2 ref={judul} tabIndex={-1}>
              {o.benda}
            </h2>
            <button
              type="button"
              className="tombol-ikon"
              aria-label="Tutup rincian"
              onClick={() => {
                // Tombol ini hilang bersama rinciannya, jadi fokus kembali ke tombol bendanya.
                document.querySelector<HTMLElement>('.deret [aria-pressed=true]')?.focus();
                toko.pilih(null);
              }}
            >
              <Tutup size={20} aria-hidden="true" />
            </button>
          </header>
          <p>{ceritakan(k, o.id)}</p>
          <Isi k={k} id={o.id} />
          {o.id === 'catetin' && k.catetin.baris.length === 0 && terakhir && (
            <p className="teks-kecil teks-muted">Catatan terakhir {tanggalPendek(terakhir)}</p>
          )}
          <div className="panel-aksi">
            {contoh && berikut && (
              <Tombol
                varian="aksen"
                onClick={() => {
                  if (sisa.length === 1) judul.current?.focus({ preventScroll: true });
                  toko.lakukan(berikut.id);
                }}
              >
                {berikut.aksi}
              </Tombol>
            )}
            <a className="tombol tombol-garis" href={o.id === 'cilin' ? k.saran.ke : o.ke}>
              {o.id === 'cilin' ? k.saran.aksi : `Buka ${o.nama}`}
            </a>
          </div>
        </>
      ) : (
        <>
          <h2>Isi toko</h2>
          {toko.kosong ? (
            <p>
              Belum ada catatan di perangkat ini. Tokonya terisi sendiri setelah Kakak memakai
              BANTUIN di browser yang sama.
            </p>
          ) : (
            <ul className="ringkas">
              {OBJEK.filter((x) => x.id !== 'cilin').map((x) => (
                <li key={x.id}>
                  <strong>{x.benda}</strong> {ceritakan(k, x.id)}
                </li>
              ))}
            </ul>
          )}
          {toko.kosong && (
            <a className="tombol tombol-garis" href="/app">
              Buka BANTUIN
            </a>
          )}
        </>
      )}
      {contoh && (
        <div className="panel-cerita">
          <Tombol
            ukuran="sm"
            ikon={cerita ? <Jeda aria-hidden="true" /> : <Putar aria-hidden="true" />}
            onClick={toko.jalankanCerita}
          >
            {cerita ? 'Jeda cerita' : 'Jalankan cerita'}
          </Tombol>
          <Tombol
            varian="teks"
            ukuran="sm"
            ikon={<Ulangi aria-hidden="true" />}
            aria-disabled={langkah.size === 0}
            onClick={toko.ulangi}
          >
            Ulangi
          </Tombol>
        </div>
      )}
      <p className="sr-only" role="status">
        {toko.kabar?.teks}
      </p>
    </section>
  );
}

import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
import {
  DEMO_SIAPIN_ASK,
  persenKesiapan,
  Tujuan,
  type ItemChecklist,
  type SumberKb,
} from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { useId, useState } from 'react';
import { Link, useParams } from 'react-router';
import { GelembungChat } from '../../components/cilin/GelembungChat.js';
import {
  idItemChecklist,
  LABEL_TUJUAN,
  panduanPerTujuan,
  type PanduanTujuan,
} from '../../components/siapin/kb.js';
import { Chip } from '../../components/umum/Chip.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { PenandaAI } from '../../components/umum/PenandaAI.js';
import { Tombol } from '../../components/umum/Tombol.js';
import { db } from '../../db/db.js';
import { ekspresiDariStatus, useAI } from '../../hooks/useAI.js';
import { useDaring } from '../../hooks/useDaring.js';
import { tanggalPanjang } from '../../lib/format.js';
import { adaDataSensitif, PESAN_SENSITIF } from '../../lib/sensitif.js';
import { TEKS } from '../../lib/teks.js';
import { waktuIso } from '../../lib/waktu.js';

type StatusItem = ItemChecklist['status'];

export const PILIHAN_STATUS: readonly { nilai: StatusItem; label: string }[] = [
  { nilai: 'belum', label: 'Belum' },
  { nilai: 'diurus', label: 'Sedang diurus' },
  { nilai: 'siap', label: 'Siap' },
];

const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const POLA_HTTPS = /^https:\/\/\S+$/;

/** Checklist dokumen satu tujuan (DESIGN 8.7): status, persentase, panduan, Tanya Cilin. */
export function Checklist() {
  const { tujuan: param = '' } = useParams();
  const tujuan = Tujuan.safeParse(param);
  const panduan = tujuan.success
    ? panduanPerTujuan().find((p) => p.tujuan === tujuan.data)
    : undefined;

  if (!panduan) {
    return (
      <>
        <KembaliSiapin />
        <h1>Panduan berkas</h1>
        <p>Panduan untuk tujuan ini belum tersedia, Kak.</p>
        <Link className="tombol tombol-utama" to="/app/siapin/ringkasan">
          Buka Ringkasan Usaha
        </Link>
      </>
    );
  }
  return <IsiChecklist panduan={panduan} />;
}

function KembaliSiapin() {
  return (
    <Link className="tombol tombol-teks tombol-sm" to="/app/siapin">
      <ArrowLeft size={18} aria-hidden="true" />
      Siapin
    </Link>
  );
}

function IsiChecklist({ panduan }: { panduan: PanduanTujuan }) {
  const { tujuan, dokumen, entri } = panduan;
  const status = useLiveQuery(
    async (): Promise<Record<string, StatusItem>> =>
      Object.fromEntries(
        (await db.checklist.where('tujuan').equals(tujuan).toArray()).map((c) => [c.id, c.status]),
      ),
    [tujuan],
    {} as Record<string, StatusItem>,
  );
  const ids = dokumen.map((d) => idItemChecklist(tujuan, d.id));
  const persen = persenKesiapan(ids, status);
  const siap = ids.filter((id) => status[id] === 'siap').length;
  const berikut = dokumen.find((d) => status[idItemChecklist(tujuan, d.id)] !== 'siap');

  const ubah = (itemId: string, nilai: StatusItem) =>
    db.checklist.put({
      id: idItemChecklist(tujuan, itemId),
      tujuan,
      itemId,
      status: nilai,
      diperbaruiPada: waktuIso(),
    });

  return (
    <>
      <KembaliSiapin />
      <h1>{LABEL_TUJUAN[tujuan]}</h1>
      {panduan.contoh && <p className="lencana-demo">Contoh, belum diverifikasi</p>}
      <div className="tumpuk-rapat progres-berkas">
        <div className="baris" role="status">
          <p className="label" data-testid="persen-kesiapan">
            Kesiapan {persen}%
          </p>
          <span className="teks-kecil">
            {siap} dari {ids.length} siap
          </span>
        </div>
        <progress
          className="stepper-batang"
          max={100}
          value={persen}
          aria-label={`Kesiapan ${persen}%`}
        />
        {berikut ? (
          <a className="tautan-panah" href={`#dok-${idItemChecklist(tujuan, berikut.id)}`}>
            Lanjut ke {berikut.nama}
          </a>
        ) : (
          <Link className="tautan-panah" to="/app/siapin/ringkasan">
            Buka Ringkasan Usaha
          </Link>
        )}
      </div>
      <ul className="tumpuk checklist-berkas" aria-label="Checklist dokumen">
        {dokumen.map((d) => {
          const id = idItemChecklist(tujuan, d.id);
          const sekarang = status[id] ?? 'belum';
          return (
            <li key={d.id}>
              <Kartu className="tumpuk-rapat">
                <span tabIndex={-1} className="item-dokumen" id={`dok-${id}`}>
                  {d.nama}
                </span>
                <div className="baris" role="group" aria-labelledby={`dok-${id}`}>
                  {PILIHAN_STATUS.map((p) => (
                    <Chip
                      key={p.nilai}
                      aktif={sekarang === p.nilai}
                      onClick={() => ubah(d.id, p.nilai)}
                    >
                      {p.label}
                    </Chip>
                  ))}
                </div>
              </Kartu>
            </li>
          );
        })}
      </ul>
      {entri.map((e) => (
        <details key={e.id} className="kartu panduan">
          <summary>Cara mengurus: {e.judul}</summary>
          <div className="tumpuk">
            <p>{e.ringkasan}</p>
            <ol className="langkah-panduan">
              {e.langkah.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
            {e.catatan && <p className="teks-kecil teks-muted">{e.catatan}</p>}
            <DaftarSumber sumber={e.sumber} />
          </div>
        </details>
      ))}
      <TanyaCilin tujuan={tujuan} />
    </>
  );
}

function DaftarSumber({ sumber }: { sumber: readonly SumberKb[] }) {
  if (sumber.length === 0) return null;
  return (
    <div>
      <h3 className="label">Sumber resmi</h3>
      <ul className="tumpuk-rapat">
        {sumber.map((s, i) => (
          <li key={i} className="teks-kecil">
            {POLA_HTTPS.test(s.url) ? (
              <a className="tautan-panah" href={s.url} target="_blank" rel="noopener noreferrer">
                {s.judul}
              </a>
            ) : (
              <span>{s.judul}</span>
            )}
            <span className="teks-muted">
              {' '}
              · Diverifikasi{' '}
              {POLA_TANGGAL.test(s.diverifikasiPada)
                ? tanggalPanjang(s.diverifikasiPada)
                : s.diverifikasiPada}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TanyaCilin({ tujuan }: { tujuan: Tujuan }) {
  const [teks, setTeks] = useState('');
  const ai = useAI('siapinAsk');
  const daring = useDaring();
  const id = useId();
  const sensitif = adaDataSensitif(teks);
  const contoh = DEMO_SIAPIN_ASK.masukan.pertanyaan;

  const tanya = () => void ai.jalankan({ pertanyaan: teks.trim(), tujuan });

  return (
    <Kartu className="tumpuk kolom">
      <label className="label" htmlFor={id}>
        Tanya Cilin soal berkas
      </label>
      <textarea
        id={id}
        rows={2}
        maxLength={400}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="mis. dokumen apa yang perlu disiapkan?"
      />
      {tujuan === DEMO_SIAPIN_ASK.masukan.tujuan && (
        <div className="baris-gulir" role="group" aria-label="Contoh pertanyaan">
          <Chip onClick={() => setTeks(contoh)}>{contoh}</Chip>
        </div>
      )}
      {sensitif && (
        <p className="galat-kolom" role="alert">
          {PESAN_SENSITIF}
        </p>
      )}
      <Tombol
        varian="garis"
        onClick={tanya}
        memuat={ai.status === 'memuat'}
        disabled={!teks.trim() || sensitif || !daring}
      >
        Tanya
      </Tombol>
      <p className="teks-kecil teks-muted">
        Cilin hanya menjawab dari panduan resmi yang sudah dikumpulkan tim.
      </p>
      {ai.status !== 'diam' && (
        <div className="tumpuk" aria-live="polite">
          <GelembungChat
            peran="cilin"
            ekspresi={
              ai.status === 'berhasil' && ai.data && !ai.data.yakin
                ? 'ragu'
                : ekspresiDariStatus(ai.status)
            }
          >
            {ai.status === 'memuat' && TEKS.memuat}
            {ai.status === 'galat' && ai.error?.message}
            {ai.status === 'berhasil' && ai.data?.jawaban}
          </GelembungChat>
          {ai.status === 'berhasil' && ai.data && (
            <>
              {!ai.data.yakin && (
                <p className="peringatan">
                  <WarningCircle size={20} weight="bold" aria-hidden="true" />
                  {TEKS.tidakYakin}
                </p>
              )}
              <DaftarSumber sumber={ai.data.sumber} />
              <PenandaAI demo={ai.demo} />
            </>
          )}
        </div>
      )}
    </Kartu>
  );
}

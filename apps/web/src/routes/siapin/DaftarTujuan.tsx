import { CaretRightIcon as CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { NotepadIcon as Notepad } from '@phosphor-icons/react/dist/csr/Notepad';
import { persenKesiapan, type ItemChecklist } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { idItemChecklist, LABEL_TUJUAN, panduanPerTujuan } from '../../components/siapin/kb.js';
import { Kartu } from '../../components/umum/Kartu.js';
import { db } from '../../db/db.js';

type StatusItem = ItemChecklist['status'];

/** Siapin (DESIGN 8.7): pilih tujuan, lihat kesiapan, buka Ringkasan Usaha. */
export function DaftarTujuan() {
  const panduan = panduanPerTujuan();
  const status = useLiveQuery(
    async (): Promise<Record<string, StatusItem>> =>
      Object.fromEntries((await db.checklist.toArray()).map((c) => [c.id, c.status])),
    [],
    {} as Record<string, StatusItem>,
  );

  return (
    <>
      <h1>Siapin</h1>
      <h2 className="label">Mau siapin berkas untuk apa?</h2>
      {panduan.length === 0 ? (
        <Kartu>
          <p>Panduan berkas sedang disiapkan tim dari situs resmi. Cek lagi nanti ya, Kak.</p>
        </Kartu>
      ) : (
        <ul className="tumpuk">
          {panduan.map((p) => {
            const ids = p.dokumen.map((d) => idItemChecklist(p.tujuan, d.id));
            const siap = ids.filter((id) => status[id] === 'siap').length;
            const persen = persenKesiapan(ids, status);
            return (
              <li key={p.tujuan}>
                <Link className="kartu kartu-tujuan" to={`/app/siapin/${p.tujuan}`}>
                  <span className="tumpuk-rapat">
                    <strong>{LABEL_TUJUAN[p.tujuan]}</strong>
                    <span className="teks-kecil teks-muted">
                      {siap} dari {p.dokumen.length} siap · {persen}%
                    </span>
                    {p.contoh && <span className="lencana-demo">Contoh, belum diverifikasi</span>}
                  </span>
                  <CaretRight size={20} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <Link className="tombol tombol-garis tombol-penuh" to="/app/siapin/ringkasan">
        <Notepad size={20} aria-hidden="true" />
        Ringkasan Usaha
      </Link>
    </>
  );
}

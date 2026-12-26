import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { CaretRightIcon as CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { HourglassMediumIcon as HourglassMedium } from '@phosphor-icons/react/dist/csr/HourglassMedium';
import { NotepadIcon as Notepad } from '@phosphor-icons/react/dist/csr/Notepad';
import { persenKesiapan, type ItemChecklist } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { idItemChecklist, LABEL_TUJUAN, panduanPerTujuan } from '../../components/siapin/kb.js';
import { KepalaModul } from '../../components/umum/KepalaModul.js';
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
      <KepalaModul
        modul="siapin"
        eyebrow="04 · Siapin"
        judul="Berkas"
        tekan="usaha"
        lede={
          panduan.length
            ? 'Pilih tujuan untuk melanjutkan berkas yang belum siap.'
            : 'Mulai dari ringkasan usaha, Kak.'
        }
      />
      <div className={panduan.length ? 'tata-samping' : 'tata-samping tanpa-panduan'}>
        <div className="tumpuk">
          <h2 className="label">
            {panduan.length ? 'Mau siapin berkas untuk apa?' : 'Panduan dokumen'}
          </h2>
          {panduan.length === 0 ? (
            <div className="kosong-siapin">
              <span className="ikon-bulat" aria-hidden="true">
                <HourglassMedium size={24} weight="duotone" />
              </span>
              <p>
                <strong>Panduan berkas sedang disiapkan.</strong>
                <br />
                Daftar dokumen akan muncul setelah sumber resminya diperiksa.
              </p>
            </div>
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
                        <progress
                          className="stepper-batang"
                          max={100}
                          value={persen}
                          aria-label={`Kesiapan ${LABEL_TUJUAN[p.tujuan]}`}
                        />
                        {p.contoh && (
                          <span className="lencana-demo">Contoh, belum diverifikasi</span>
                        )}
                      </span>
                      <CaretRight size={20} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <aside className="tumpuk" aria-label="Ringkasan usaha">
          <Link className="kartu kartu-ringkasan warna-siapin" to="/app/siapin/ringkasan">
            <span className="ikon-bulat" aria-hidden="true">
              <Notepad size={24} weight="duotone" />
            </span>
            <span className="tumpuk-rapat">
              <strong>Ringkasan Usaha</strong>
              <span className="teks-kecil teks-muted">
                Rangkum profil dan penjualan di satu halaman siap cetak.
              </span>
            </span>
            <ArrowRight size={20} weight="bold" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </>
  );
}

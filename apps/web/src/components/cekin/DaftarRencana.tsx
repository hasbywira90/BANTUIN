import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { cariAksi, type KodeAksi, type LangkahRencana, type Minggu } from '@bantuin/shared';
import { Link } from 'react-router';

/**
 * Rencana 30 hari (PRD CEK-04): langkah dari katalog, tiap langkah punya tombol ke modulnya.
 * Langkah yang terdeteksi selesai dicentang otomatis; sisanya bisa dicentang manual.
 */
export function DaftarRencana({
  rencana,
  terdeteksi,
  alasan,
  minggu,
  onUbahSelesai,
}: {
  rencana: readonly LangkahRencana[];
  terdeteksi: ReadonlySet<KodeAksi>;
  /** Alasan pengganti (mis. dari AI); bila tidak ada, alasan tersimpan dipakai. */
  alasan?: Readonly<Record<string, string>>;
  /** Tampilkan satu minggu saja. */
  minggu?: Minggu;
  onUbahSelesai?: (aksiId: string, selesai: boolean) => void;
}) {
  const daftarMinggu = minggu ? [minggu] : ([1, 2, 3, 4] as const);
  return (
    <div className="tumpuk rencana">
      {daftarMinggu.map((m) => (
        <section key={m} aria-labelledby={minggu ? undefined : `minggu-${m}`}>
          {!minggu && (
            <h3 id={`minggu-${m}`} className="label">
              Minggu {m}
            </h3>
          )}
          <ul className="langkah-rencana" aria-label={minggu ? `Rencana minggu ${m}` : undefined}>
            {rencana
              .filter((l) => l.minggu === m)
              .map((l) => {
                const aksi = cariAksi(l.aksiId);
                if (!aksi) return null;
                const otomatis = terdeteksi.has(aksi.id);
                const selesai = otomatis || l.selesai;
                return (
                  <li key={l.aksiId} className={selesai ? 'langkah langkah-selesai' : 'langkah'}>
                    <label className="langkah-centang">
                      <input
                        type="checkbox"
                        checked={selesai}
                        disabled={otomatis || !onUbahSelesai}
                        onChange={(e) => onUbahSelesai?.(l.aksiId, e.target.checked)}
                      />
                      <span className="tumpuk-rapat">
                        <span className="langkah-judul">{aksi.judul}</span>
                        <span className="teks-kecil teks-muted">
                          {alasan?.[l.aksiId] ?? l.alasan}
                        </span>
                        {otomatis && (
                          <span className="teks-kecil teks-muted">Terdeteksi otomatis</span>
                        )}
                      </span>
                    </label>
                    <Link
                      className="tombol tombol-garis tombol-sm"
                      to={aksi.rute}
                      aria-label={`Buka: ${aksi.judul}`}
                    >
                      Buka
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

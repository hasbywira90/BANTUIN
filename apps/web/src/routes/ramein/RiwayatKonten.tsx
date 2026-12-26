import '../../components/ramein/ramein.css';
import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import type { DraftKonten } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams } from 'react-router';
import { HasilKonten } from '../../components/ramein/HasilKonten.js';
import type { KontenLengkap } from '../../components/ramein/konten.js';
import { KeadaanKosong } from '../../components/umum/KeadaanKosong.js';
import { db } from '../../db/db.js';
import { tanggalPanjang } from '../../lib/format.js';

/** Kelompokkan draf yang disimpan bersamaan (waktu sama) menjadi satu set konten lengkap. */
export function kelompokkanKonten(draf: readonly DraftKonten[]) {
  const per = new Map<string, Partial<KontenLengkap>>();
  for (const d of draf) {
    const set = per.get(d.dibuatPada) ?? {};
    (set as Record<string, unknown>)[d.jenis] = d.isi;
    per.set(d.dibuatPada, set);
  }
  return [...per.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .flatMap(([dibuatPada, k]) =>
      k.deskripsi !== undefined && k.caption && k.wa !== undefined && k.kalender
        ? [{ dibuatPada, konten: k as KontenLengkap }]
        : [],
    );
}

/** Riwayat konten per produk (PRD RAM-07). */
export function RiwayatKonten() {
  const { id = '' } = useParams();
  const data = useLiveQuery(async () => {
    const produk = await db.produk.get(id);
    const draf = await db.konten.where('produkId').equals(id).toArray();
    return { produk: produk ?? null, set: kelompokkanKonten(draf) };
  }, [id]);

  if (!data) return null;
  return (
    <div className="tumpuk">
      <Link className="tombol tombol-teks tombol-sm" to="/app/ramein">
        <ArrowLeft size={18} aria-hidden="true" />
        Ramein
      </Link>
      <h1>{data.produk?.nama ?? 'Produk'}</h1>
      {data.set.length === 0 ? (
        <KeadaanKosong teks="Belum ada konten tersimpan untuk produk ini." />
      ) : (
        data.set.map((s) => (
          <section
            key={s.dibuatPada}
            className="tumpuk"
            aria-label={`Konten ${tanggalPanjang(s.dibuatPada.slice(0, 10))}`}
          >
            <h2 className="label">Disimpan {tanggalPanjang(s.dibuatPada.slice(0, 10))}</h2>
            <HasilKonten konten={s.konten} />
          </section>
        ))
      )}
    </div>
  );
}

/** Ekspor, impor, dan hapus semua data lokal (SDD 6.3, PRD UMU-04 sampai UMU-06). */
import {
  bacaBerkasImpor,
  buatBerkasEkspor,
  type BerkasEkspor,
  type HasilImpor,
} from '@bantuin/shared';
import { waktuIso } from '../lib/waktu.js';
import { NAMA_TABEL, db as dbBawaan, type BantuinDB } from './db.js';

const KUNCI_EKSPOR_TERAKHIR = 'bantuin:eksporTerakhir';

export async function kumpulkanEkspor(db: BantuinDB = dbBawaan): Promise<BerkasEkspor> {
  const [profil, cekin, transaksi, produk, hpp, konten, checklist, chat] = await Promise.all(
    NAMA_TABEL.map((t) => db.table(t).toArray()),
  );
  return buatBerkasEkspor(
    { profil, cekin, transaksi, produk, hpp, konten, checklist, chat } as BerkasEkspor['data'],
    waktuIso(),
  );
}

export const namaBerkasEkspor = (berkas: BerkasEkspor) =>
  `bantuin-cadangan-${berkas.exportedAt.slice(0, 10)}.json`;

/** Memicu unduhan berkas cadangan di peramban. */
export async function unduhEkspor(db: BantuinDB = dbBawaan): Promise<void> {
  const berkas = await kumpulkanEkspor(db);
  const blob = new Blob([JSON.stringify(berkas, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaBerkasEkspor(berkas);
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  localStorage.setItem(KUNCI_EKSPOR_TERAKHIR, berkas.exportedAt);
}

export const eksporTerakhir = () => localStorage.getItem(KUNCI_EKSPOR_TERAKHIR);

/** Membaca berkas impor tanpa mengubah data; penggantian terjadi setelah pengguna setuju. */
export const periksaImpor = (teks: string): HasilImpor => bacaBerkasImpor(teks);

/** Mengganti seluruh data lokal dengan isi berkas (dalam satu transaksi). */
export async function gantiDenganImpor(berkas: BerkasEkspor, db: BantuinDB = dbBawaan) {
  await db.transaction(
    'rw',
    NAMA_TABEL.map((t) => db.table(t)),
    async () => {
      for (const t of NAMA_TABEL) {
        await db.table(t).clear();
        await db.table(t).bulkAdd(berkas.data[t]);
      }
    },
  );
}

export async function hapusSemua(db: BantuinDB = dbBawaan) {
  await db.transaction(
    'rw',
    NAMA_TABEL.map((t) => db.table(t)),
    async () => {
      for (const t of NAMA_TABEL) await db.table(t).clear();
    },
  );
}

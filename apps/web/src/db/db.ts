/** Basis data lokal IndexedDB lewat Dexie (SDD 6.2). Data hanya ada di perangkat (ADR-001). */
import type {
  DraftKonten,
  HasilCekin,
  ItemChecklist,
  PerhitunganHPP,
  PesanChat,
  Produk,
  ProfilUsaha,
  Transaksi,
} from '@bantuin/shared';
import { Dexie, type EntityTable } from 'dexie';

export type BantuinDB = Dexie & {
  profil: EntityTable<ProfilUsaha, 'id'>;
  cekin: EntityTable<HasilCekin, 'id'>;
  transaksi: EntityTable<Transaksi, 'id'>;
  produk: EntityTable<Produk, 'id'>;
  hpp: EntityTable<PerhitunganHPP, 'id'>;
  konten: EntityTable<DraftKonten, 'id'>;
  checklist: EntityTable<ItemChecklist, 'id'>;
  chat: EntityTable<PesanChat, 'id'>;
};

export const NAMA_DB = 'bantuin';

export function buatDb(nama: string = NAMA_DB): BantuinDB {
  const db = new Dexie(nama) as BantuinDB;
  db.version(1).stores({
    profil: 'id',
    cekin: 'id, dibuatPada',
    transaksi: 'id, tanggal, tipe, pribadi, [tanggal+tipe]',
    produk: 'id, nama',
    hpp: 'id, produkId, dibuatPada',
    konten: 'id, produkId, jenis, dibuatPada',
    checklist: 'id, tujuan, status',
    chat: 'id, modul, dibuatPada',
  });
  return db;
}

export const db = buatDb();

export const NAMA_TABEL = [
  'profil',
  'cekin',
  'transaksi',
  'produk',
  'hpp',
  'konten',
  'checklist',
  'chat',
] as const;

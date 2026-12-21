/** Profil usaha (satu baris `utama`) dan hasil Cekin terakhir (SDD 6.2). */
import type { HasilCekin, ProfilUsaha } from '@bantuin/shared';
import { waktuIso } from '../lib/waktu.js';
import { db as dbBawaan, type BantuinDB } from './db.js';

export function ambilProfil(db: BantuinDB = dbBawaan) {
  return db.profil.get('utama');
}

/** Gabungkan perubahan ke profil; profil baru butuh `jenisUsaha`. */
export async function simpanProfil(
  ubah: Partial<Omit<ProfilUsaha, 'id' | 'dibuatPada'>>,
  db: BantuinDB = dbBawaan,
): Promise<ProfilUsaha | null> {
  return db.transaction('rw', db.profil, async () => {
    const lama = await db.profil.get('utama');
    const jenisUsaha = ubah.jenisUsaha ?? lama?.jenisUsaha;
    if (!jenisUsaha) return null;
    const baru: ProfilUsaha = {
      id: 'utama',
      kanalJual: [],
      dibuatPada: waktuIso(),
      ...lama,
      ...ubah,
      jenisUsaha,
    };
    await db.profil.put(baru);
    return baru;
  });
}

export function cekinTerakhir(db: BantuinDB = dbBawaan): Promise<HasilCekin | undefined> {
  return db.cekin.orderBy('dibuatPada').last();
}

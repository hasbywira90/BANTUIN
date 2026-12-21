/** Riwayat chat per modul dengan retensi 100 pesan terakhir (SDD 6.2). */
import type { Modul, PesanChat } from '@bantuin/shared';
import { buatId, waktuIso } from '../lib/waktu.js';
import { db as dbBawaan, type BantuinDB } from './db.js';

export const RETENSI_CHAT = 100;

export async function tambahPesan(
  modul: Modul,
  peran: PesanChat['peran'],
  isi: string,
  db: BantuinDB = dbBawaan,
): Promise<PesanChat> {
  let pesan!: PesanChat;
  await db.transaction('rw', db.chat, async () => {
    const lama = await db.chat.where('modul').equals(modul).sortBy('dibuatPada');
    // Waktu selalu naik per modul agar urutan pesan pasti walau dibuat dalam milidetik yang sama.
    const terakhir = lama.length ? Date.parse(lama[lama.length - 1]!.dibuatPada) : 0;
    const sekarang = Math.max(Date.now(), terakhir + 1);
    pesan = {
      id: buatId(),
      modul,
      peran,
      isi: isi.slice(0, 2000),
      dibuatPada: waktuIso(new Date(sekarang)),
    };
    await db.chat.add(pesan);
    const semua = [...lama, pesan];
    const lebih = semua.length - RETENSI_CHAT;
    if (lebih > 0) await db.chat.bulkDelete(semua.slice(0, lebih).map((p) => p.id));
  });
  return pesan;
}

export function pesanModul(modul: Modul, db: BantuinDB = dbBawaan) {
  return db.chat.where('modul').equals(modul).sortBy('dibuatPada');
}

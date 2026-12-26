/** Langkah rencana yang terdeteksi selesai dari data lokal (DESIGN 8.2). */
import { aksiTerdeteksi, type FaktaKemajuan, type KodeAksi, type Transaksi } from '@bantuin/shared';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import { adaJejak, eksporTerakhir } from '../lib/jejak.js';

/** Beranda sudah membaca riwayat untuk pengingat cadangan. Gunakan hasil yang sama. */
export async function kumpulkanFakta(riwayat?: readonly Transaksi[]): Promise<FaktaKemajuan> {
  const [transaksi, hpp, produk, konten, checklist] = await Promise.all([
    riwayat ?? db.transaksi.toArray(),
    db.hpp.toArray(),
    db.produk.toArray(),
    db.konten.toArray(),
    db.checklist.toArray(),
  ]);
  const produkBerHpp = new Set(hpp.map((h) => h.produkId));
  const adaKonten = (jenis: string) => konten.some((k) => k.jenis === jenis);
  return {
    hariPenjualanTercatat: new Set(
      transaksi
        .filter((t) => t.tipe === 'masuk' && t.kategori === 'penjualan' && !t.pribadi)
        .map((t) => t.tanggal),
    ).size,
    adaTransaksiChat: transaksi.some((t) => t.sumber === 'chat'),
    adaTransaksiPribadi: transaksi.some((t) => t.pribadi),
    adaHpp: hpp.length > 0,
    adaHargaDibandingkan: produk.some((p) => produkBerHpp.has(p.id) && p.hargaJual !== null),
    laporanMingguanDibuka: adaJejak('laporanMingguanDibuka'),
    konten: {
      deskripsi: adaKonten('deskripsi'),
      caption: adaKonten('caption'),
      wa: adaKonten('wa'),
      kalender: adaKonten('kalender'),
    },
    checklist: {
      nib: checklist.some((c) => c.tujuan === 'nib'),
      pirtAtauHalal: checklist.some((c) => c.tujuan === 'pirt' || c.tujuan === 'halal'),
    },
    ringkasanUsahaDisimpan: adaJejak('ringkasanUsahaDisimpan'),
    terpasang: matchMedia?.('(display-mode: standalone)').matches ?? false,
    eksporPernah: eksporTerakhir() !== null,
  };
}

export function useAksiTerdeteksi(): ReadonlySet<KodeAksi> {
  return useLiveQuery(async () => aksiTerdeteksi(await kumpulkanFakta()), [], new Set<KodeAksi>());
}

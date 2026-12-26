/**
 * Keadaan toko: satu sumber untuk kedua prototype. Murni, dan semua angka dari fungsi
 * `@bantuin/shared` yang sama dengan aplikasi. Yang belum ada datanya tetap kosong.
 */
import {
  mingguBerjalan,
  susunLaporan,
  URUTAN_AREA,
  type Area,
  type DraftKonten,
  type HasilCekin,
  type ItemChecklist,
  type KodeAksi,
  type Laporan,
  type Produk,
  type StatusArea,
  type Transaksi,
} from '@bantuin/shared';
import { pesanSaran, pilihSaran } from '@web/components/beranda/saran.js';
import { rupiah } from '@web/lib/format.js';
import { LABEL_AREA } from '@web/lib/label.js';
import { MAKS_POSTER } from './tata.js';

export type ObjekId = 'catetin' | 'cekin' | 'ramein' | 'siapin' | 'cilin';

export interface DataUsaha {
  hariIni: string;
  namaUsaha?: string | undefined;
  transaksi: readonly Transaksi[];
  cekin?: Pick<HasilCekin, 'id' | 'status' | 'alasan' | 'rencana' | 'dibuatPada'> | undefined;
  produk: readonly Pick<Produk, 'id' | 'nama' | 'hargaJual'>[];
  konten: readonly Pick<DraftKonten, 'produkId' | 'dibuatPada'>[];
  checklist: readonly Pick<ItemChecklist, 'status'>[];
  ringkasanUsaha: boolean;
  terdeteksi: ReadonlySet<KodeAksi>;
}

export interface Keadaan {
  nama: string | null;
  catetin: { baris: Transaksi[]; laporan: Laporan; tanggalTerakhir: string | null };
  cekin: {
    id: string;
    tanggal: string;
    area: { area: Area; status: StatusArea; alasan: string }[];
  } | null;
  /** Satu poster per produk yang punya konten tersimpan, terbaru dulu. */
  ramein: { poster: Pick<Produk, 'id' | 'nama' | 'hargaJual'>[]; draf: number };
  siapin: { siap: number; diurus: number; ringkasanUsaha: boolean };
  saran: { teks: string; ke: string; aksi: string };
}

const terbaruDulu = (a: { dibuatPada: string }, b: { dibuatPada: string }) =>
  Date.parse(b.dibuatPada) - Date.parse(a.dibuatPada);

export function susunKeadaan(d: DataUsaha): Keadaan {
  const usaha = d.transaksi.filter((t) => !t.pribadi);
  const idPoster = new Set([...d.konten].sort(terbaruDulu).map((k) => k.produkId));
  const jumlahBerkas = (status: ItemChecklist['status']) =>
    d.checklist.filter((c) => c.status === status).length;
  const rencana = d.cekin?.rencana ?? null;
  const minggu = d.cekin ? mingguBerjalan(d.cekin.dibuatPada.slice(0, 10), d.hariIni) : 1;

  return {
    nama: d.namaUsaha?.trim() || null,
    catetin: {
      baris: usaha.filter((t) => t.tanggal === d.hariIni).sort(terbaruDulu),
      laporan: susunLaporan(d.transaksi, 'harian', d.hariIni),
      tanggalTerakhir: usaha.reduce<string | null>(
        (akhir, t) => (akhir && akhir > t.tanggal ? akhir : t.tanggal),
        null,
      ),
    },
    cekin: d.cekin
      ? {
          id: d.cekin.id,
          tanggal: d.cekin.dibuatPada.slice(0, 10),
          area: URUTAN_AREA.map((area) => ({
            area,
            status: d.cekin!.status[area],
            alasan: d.cekin!.alasan[area],
          })),
        }
      : null,
    ramein: {
      poster: [...idPoster].flatMap((id) => d.produk.find((p) => p.id === id) ?? []),
      draf: d.konten.length,
    },
    siapin: {
      siap: jumlahBerkas('siap'),
      diurus: jumlahBerkas('diurus'),
      ringkasanUsaha: d.ringkasanUsaha,
    },
    saran: pesanSaran(
      pilihSaran(rencana, d.terdeteksi, minggu),
      usaha.some((t) => t.tipe === 'masuk'),
    ),
  };
}

export function kabarUntung({ jumlahTransaksi, labaBersih }: Laporan): string {
  if (jumlahTransaksi === 0) return 'Belum ada catatan hari ini, Kak.';
  if (labaBersih > 0) return `Untung hari ini ${rupiah(labaBersih)}, Kak.`;
  if (labaBersih < 0) return `Hari ini masih minus ${rupiah(-labaBersih)}, Kak.`;
  return 'Hari ini impas, Kak.';
}

export interface Peristiwa {
  objek: Exclude<ObjekId, 'cilin'>;
  teks: string;
}

/** Yang baru terjadi di antara dua keadaan. Data yang dihapus tidak dirayakan. */
export function bandingkan(lama: Keadaan, baru: Keadaan): Peristiwa[] {
  const hasil: Peristiwa[] = [];
  if (baru.catetin.baris.length > lama.catetin.baris.length) {
    hasil.push({ objek: 'catetin', teks: `Beres! ${kabarUntung(baru.catetin.laporan)}` });
  }
  if (baru.cekin && baru.cekin.id !== lama.cekin?.id) {
    hasil.push({ objek: 'cekin', teks: 'Kondisi usahanya sudah kupasang di papan, Kak.' });
  }
  const poster = baru.ramein.poster[0];
  if (poster && baru.ramein.draf > lama.ramein.draf) {
    hasil.push({ objek: 'ramein', teks: `Poster ${poster.nama} sudah terpasang di etalase.` });
  }
  if (baru.siapin.siap > lama.siapin.siap) {
    hasil.push({ objek: 'siapin', teks: `Beres! ${baru.siapin.siap} berkas siap di rak.` });
  } else if (baru.siapin.ringkasanUsaha && !lama.siapin.ringkasanUsaha) {
    hasil.push({ objek: 'siapin', teks: 'Ringkasan usahanya sudah masuk rak, Kak.' });
  }
  return hasil;
}

/** Kabar terbaru, atau yang lama selama data bendanya tetap (ringkasan AI Cekin menyusul disimpan). */
export function kabarBerikut(
  kabar: Peristiwa | null,
  lama: Keadaan,
  baru: Keadaan,
): Peristiwa | null {
  const terbaru = bandingkan(lama, baru).at(-1);
  if (terbaru || !kabar) return terbaru ?? null;
  const isi = (k: Keadaan) => JSON.stringify(k[kabar.objek]);
  return isi(lama) === isi(baru) ? kabar : null;
}

/** Nama untuk papan dan poster: paling banyak dua baris, sisanya dipotong dengan elipsis. */
export function pecahTeks(teks: string, perBaris: number): string[] {
  const baris: string[] = [''];
  for (const kata of teks.trim().split(/\s+/)) {
    const calon = `${baris.at(-1)} ${kata}`.trim();
    if (calon.length <= perBaris || !baris.at(-1)) baris[baris.length - 1] = calon;
    else baris.push(kata);
  }
  const potong = (b: string, paksa = false) =>
    paksa || b.length > perBaris ? `${b.slice(0, perBaris - 1).trimEnd()}…` : b;
  const [satu = '', dua, ...sisa] = baris;
  return dua === undefined ? [potong(satu)] : [potong(satu), potong(dua, sisa.length > 0)];
}

/** Kalimat Cilin tentang satu benda. Dipakai juga sebagai deskripsi toko untuk pembaca layar. */
export function ceritakan(k: Keadaan, objek: ObjekId): string {
  switch (objek) {
    case 'catetin':
      return kabarUntung(k.catetin.laporan);
    case 'cekin': {
      if (!k.cekin) return 'Papannya masih kosong. Usahanya belum dicek, Kak.';
      const perlu = k.cekin.area.filter((a) => a.status === 'prioritas');
      if (perlu.length === 0) return 'Tidak ada yang mendesak di papan, Kak.';
      return `Yang perlu didahulukan: ${perlu.map((a) => LABEL_AREA[a.area]).join(', ')}.`;
    }
    case 'ramein':
      return k.ramein.poster.length > MAKS_POSTER
        ? `Ada ${k.ramein.poster.length} poster. Yang dipajang ${MAKS_POSTER} terbaru.`
        : k.ramein.poster.length
          ? `Ada ${k.ramein.poster.length} poster di etalase.`
          : 'Etalasenya masih polos. Belum ada poster, Kak.';
    case 'siapin': {
      const { siap, diurus, ringkasanUsaha } = k.siapin;
      const isi = [
        siap && `${siap} berkas siap di rak`,
        diurus && `${diurus}${siap ? '' : ' berkas'} masih diurus`,
        ringkasanUsaha && 'Ringkasan Usaha sudah ada',
      ].filter(Boolean);
      return `${isi.join(', ') || 'Raknya masih kosong. Belum ada berkas yang siap'}, Kak.`;
    }
    case 'cilin':
      return k.saran.teks;
  }
}

/** Layar mesin kasir hanya muat angka pendek (70rb, 1,2jt); angka persisnya ada di panel. */
export function rupiahRingkas(n: number): string {
  const mutlak = Math.abs(n);
  const [satuan, nama] =
    mutlak >= 1e9
      ? [1e9, 'M']
      : mutlak >= 1e6
        ? [1e6, 'jt']
        : mutlak >= 1e3
          ? [1e3, 'rb']
          : [1, ''];
  const desimal = satuan >= 1e6 && mutlak < satuan * 10 ? 10 : 1;
  const nilai = Math.floor(mutlak / (satuan / desimal)) / desimal;
  return `${n < 0 ? '-' : ''}${String(nilai).replace('.', ',')}${nama}`;
}

/** Ukuran huruf di papan, mengecil bila teksnya lebih panjang dari `muat` huruf. */
export const ukuranMuat = (teks: string, ukuran: number, muat: number) =>
  ukuran * Math.min(1, muat / teks.length);

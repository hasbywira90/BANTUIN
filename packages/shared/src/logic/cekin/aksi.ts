/**
 * Katalog aksi dan penyusun rencana 30 hari (SDD 7.4, PRD CEK-04, ADR-005, ADR-014).
 * Rencana dipilih kode; AI hanya menulis ringkasan dan alasan.
 */
import type { Area, LangkahRencana, Minggu, StatusArea } from '../../schemas/cekin/data.js';
import { urutanFokus } from './cekin.js';

export type KodeAksi =
  | 'RAM-A1'
  | 'RAM-A2'
  | 'RAM-A3'
  | 'RAM-A4'
  | 'CAT-A1'
  | 'CAT-A2'
  | 'CAT-A3'
  | 'CAT-A4'
  | 'CAT-A5'
  | 'SIA-A1'
  | 'SIA-A2'
  | 'SIA-A3'
  | 'DIG-A1'
  | 'DIG-A2'
  | 'DIG-A3';

export interface Aksi {
  id: KodeAksi;
  area: Area;
  judul: string;
  rute: string;
  /** Perkiraan menit; bila `perHari`, berlaku tiap hari. */
  menit: number;
  perHari?: true;
  /** Aksi yang harus muncul di minggu yang sama atau lebih awal. */
  prasyarat?: KodeAksi;
  /** Dipakai bila AI gagal menulis alasan (≤ 20 kata). */
  alasanBawaan: string;
}

export const KATALOG_AKSI: readonly Aksi[] = [
  {
    id: 'RAM-A1',
    area: 'pemasaran',
    judul: 'Buat deskripsi dan 3 caption untuk produk andalan',
    rute: '/app/ramein',
    menit: 10,
    alasanBawaan: 'Produk andalan yang dijelaskan dengan baik lebih mudah dilirik pembeli.',
  },
  {
    id: 'RAM-A2',
    area: 'pemasaran',
    judul: 'Salin teks promo WhatsApp dan kirim ke grup atau kontak pelanggan',
    rute: '/app/ramein',
    menit: 10,
    alasanBawaan: 'Pelanggan lama paling mudah diajak beli lagi lewat WhatsApp.',
  },
  {
    id: 'RAM-A3',
    area: 'pemasaran',
    judul: 'Buat kalender konten 7 hari dan jadwalkan di ponsel',
    rute: '/app/ramein',
    menit: 15,
    alasanBawaan: 'Dengan rencana konten, Kakak tidak bingung mau posting apa tiap hari.',
  },
  {
    id: 'RAM-A4',
    area: 'pemasaran',
    judul: 'Posting sesuai kalender, minimal 3 kali seminggu',
    rute: '/app/ramein',
    menit: 15,
    prasyarat: 'RAM-A3',
    alasanBawaan: 'Posting rutin membuat usaha Kakak tetap diingat calon pembeli.',
  },
  {
    id: 'CAT-A1',
    area: 'keuangan',
    judul: 'Catat semua penjualan selama 7 hari',
    rute: '/app/catetin',
    menit: 5,
    perHari: true,
    alasanBawaan: 'Catatan seminggu sudah cukup untuk melihat untung atau rugi.',
  },
  {
    id: 'CAT-A2',
    area: 'keuangan',
    judul: 'Tandai transaksi pribadi agar terpisah dari usaha',
    rute: '/app/catetin/riwayat',
    menit: 5,
    alasanBawaan: 'Uang usaha dan uang pribadi yang terpisah membuat laporan lebih jujur.',
  },
  {
    id: 'CAT-A3',
    area: 'keuangan',
    judul: 'Hitung HPP satu produk terlaris',
    rute: '/app/catetin/hpp',
    menit: 15,
    alasanBawaan: 'Tahu modal per produk adalah dasar menentukan harga yang aman.',
  },
  {
    id: 'CAT-A4',
    area: 'keuangan',
    judul: 'Bandingkan harga jual dengan HPP dan sesuaikan',
    rute: '/app/catetin/hpp',
    menit: 10,
    prasyarat: 'CAT-A3',
    alasanBawaan: 'Harga di bawah modal bisa bikin rugi tanpa terasa.',
  },
  {
    id: 'CAT-A5',
    area: 'keuangan',
    judul: 'Baca laporan mingguan pertama',
    rute: '/app/catetin/laporan',
    menit: 5,
    prasyarat: 'CAT-A1',
    alasanBawaan: 'Laporan mingguan menunjukkan ke mana uang usaha pergi.',
  },
  {
    id: 'SIA-A1',
    area: 'legalitas',
    judul: 'Cek checklist NIB',
    rute: '/app/siapin',
    menit: 10,
    alasanBawaan: 'NIB membuka jalan ke pembiayaan dan kerja sama yang lebih luas.',
  },
  {
    id: 'SIA-A2',
    area: 'legalitas',
    judul: 'Cek checklist halal atau PIRT sesuai produk',
    rute: '/app/siapin',
    menit: 10,
    alasanBawaan: 'Izin produk yang sesuai membuat pembeli dan toko lebih percaya.',
  },
  {
    id: 'SIA-A3',
    area: 'legalitas',
    judul: 'Unduh dan baca Ringkasan Usaha',
    rute: '/app/siapin',
    menit: 5,
    alasanBawaan: 'Ringkasan Usaha memudahkan Kakak saat mengajukan pinjaman atau izin.',
  },
  {
    id: 'DIG-A1',
    area: 'digital',
    judul: 'Pasang BANTUIN di layar utama ponsel',
    rute: '/app/pengaturan',
    menit: 2,
    alasanBawaan: 'Dengan satu ketukan, BANTUIN selalu siap saat Kakak butuh.',
  },
  {
    id: 'DIG-A2',
    area: 'digital',
    judul: 'Coba catat satu transaksi lewat chat',
    rute: '/app/catetin',
    menit: 3,
    alasanBawaan: 'Mencatat lewat chat secepat mengirim pesan ke teman.',
  },
  {
    id: 'DIG-A3',
    area: 'digital',
    judul: 'Ekspor cadangan data',
    rute: '/app/pengaturan',
    menit: 2,
    alasanBawaan: 'Cadangan data menjaga catatan Kakak aman bila ganti ponsel.',
  },
];

export const JUMLAH_MINGGU = 4;
export const AKSI_PER_MINGGU = 3;
export const JUMLAH_AKSI_RENCANA = JUMLAH_MINGGU * AKSI_PER_MINGGU;

const PETA_AKSI = new Map(KATALOG_AKSI.map((a) => [a.id, a]));

export function cariAksi(id: string): Aksi | undefined {
  return PETA_AKSI.get(id as KodeAksi);
}

/**
 * Menyusun rencana 12 aksi (4 minggu × 3) dari status area:
 * 1. Urutkan area menurut fokus; ambil aksi tiap area sesuai urutan katalog sampai 12.
 * 2. Isi bergiliran antararea (minggu 1 = aksi pertama dari tiga area teratas, dst.).
 * Karena urutan dalam satu area mengikuti katalog dan giliran mempertahankan urutan itu,
 * setiap prasyarat selalu berada di minggu yang sama atau lebih awal.
 */
export function susunRencana(status: Readonly<Record<Area, StatusArea>>): LangkahRencana[] {
  const antrean: Aksi[][] = [];
  let sisa = JUMLAH_AKSI_RENCANA;
  for (const area of urutanFokus(status)) {
    const aksiArea = KATALOG_AKSI.filter((a) => a.area === area).slice(0, sisa);
    if (aksiArea.length > 0) antrean.push(aksiArea);
    sisa -= aksiArea.length;
  }

  const urutan: Aksi[] = [];
  while (urutan.length < JUMLAH_AKSI_RENCANA) {
    for (const daftar of antrean) {
      const aksi = daftar.shift();
      if (aksi) urutan.push(aksi);
    }
  }

  return urutan.map((aksi, i) => ({
    aksiId: aksi.id,
    minggu: (Math.floor(i / AKSI_PER_MINGGU) + 1) as Minggu,
    alasan: aksi.alasanBawaan,
    selesai: false,
  }));
}

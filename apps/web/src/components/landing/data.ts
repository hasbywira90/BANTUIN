/** Teks landing (design-brief 5, DESIGN 12.2). Ditulis dari dokumen konsep BANTUIN. */
import type { ModulId } from '../../ilustrasi/ikon-modul.js';

export const NAV = [
  { id: 'modul', label: 'Modul' },
  { id: 'cara-kerja', label: 'Cara kerja' },
  { id: 'janji', label: 'Janji Cilin' },
  { id: 'tanya-jawab', label: 'Tanya jawab' },
] as const;

export interface InfoModul {
  id: ModulId;
  nama: string;
  nomor: string;
  manfaat: string;
}

/** Urutan tampil: Cekin → Catetin → Ramein → Siapin (urutan langkah alur cara kerja). */
export const MODUL: readonly InfoModul[] = [
  { id: 'cekin', nama: 'Cekin', nomor: '01', manfaat: 'Ceritakan usahamu, dapat rencana 30 hari.' },
  {
    id: 'catetin',
    nama: 'Catetin',
    nomor: '02',
    manfaat: 'Catat lewat chat, tahu untung-rugi dan harga jual yang aman.',
  },
  {
    id: 'ramein',
    nama: 'Ramein',
    nomor: '03',
    manfaat: 'Bikin deskripsi, caption, dan kalender konten dalam hitungan detik.',
  },
  {
    id: 'siapin',
    nama: 'Siapin',
    nomor: '04',
    manfaat: 'Cek dokumen yang masih kurang dan rangkum usahamu.',
  },
];

export const ANGKA_MASALAH = [
  { angka: '51%', teks: 'UMKM terkendala akses modal', sumber: 'Apindo, 2023, 1.083 responden' },
  {
    angka: '> 90%',
    teks: 'UMKM disebut belum memanfaatkan AI dalam bisnis',
    sumber: 'Menteri UMKM, Juli 2026',
  },
] as const;

export const KERTAS = [
  'utang Bu Ijah 20rb?',
  'harga naik lagi',
  'caption apa ya…',
  'NIB itu apa?',
] as const;

export const BARIS_BUKU = [
  {
    nomor: '01',
    judul: 'Cek kondisi usaha',
    catatan: 'Jawab 7 pertanyaan, dapat rencana 30 hari',
    modul: 'cekin',
  },
  {
    nomor: '02',
    judul: 'Catat penjualan lewat chat',
    catatan: '"jual 20 es teh 5 ribuan" → Rp100.000, dicek dulu baru disimpan',
    modul: 'catetin',
  },
  {
    nomor: '03',
    judul: 'Bikin konten promosi',
    catatan: 'Deskripsi, 3 caption, teks WhatsApp, kalender 7 hari',
    modul: 'ramein',
  },
  {
    nomor: '04',
    judul: 'Siapkan berkas',
    catatan: 'Checklist NIB, KUR, PIRT dan Ringkasan Usaha',
    modul: 'siapin',
  },
] as const satisfies readonly { nomor: string; judul: string; catatan: string; modul: ModulId }[];

export const JANJI = [
  {
    judul: 'Tanya dulu sebelum menyimpan.',
    isi: 'Semua hasil Cilin tampil dulu dan bisa diubah.',
  },
  { judul: 'Angka dihitung kode.', isi: 'Untung-rugi dan HPP tidak ditebak AI.' },
  {
    judul: 'Bilang kalau tidak yakin.',
    isi: 'Untuk aturan legalitas, Cilin menunjuk situs resmi.',
  },
  {
    judul: 'Data di HP-mu.',
    isi: 'Tidak ada akun. Nomor rekening, PIN, dan KTP tidak pernah diminta.',
  },
] as const;

export const PENAFIAN =
  'BANTUIN adalah alat bantu, bukan penasihat keuangan, pajak, atau hukum. Tidak menjamin pinjaman atau persetujuan apa pun. Syarat bisa berubah, periksa persyaratan resmi sebelum mengurus legalitas atau pembiayaan.';

export const FITUR = [
  {
    judul: 'Ngobrol atau ketuk',
    isi: 'Ketik seperti chat WhatsApp, atau ketuk pilihan yang sudah ada.',
    gambar: 'chat',
  },
  {
    judul: 'Bahasa sehari-hari',
    isi: '"5rb", "lima ribu", "1,5 juta" dipahami. Istilah sulit dijelaskan.',
    gambar: 'bahasa',
  },
  {
    judul: 'Tetap jalan tanpa sinyal',
    isi: 'Pencatatan manual dan laporan bisa dipakai tanpa internet.',
    gambar: 'luring',
  },
  {
    judul: 'Pasang di layar HP',
    isi: 'Bisa dipasang seperti aplikasi, tanpa toko aplikasi.',
    gambar: 'pasang',
  },
] as const;

export const TANYA_JAWAB = [
  {
    t: 'Apakah BANTUIN berbayar?',
    j: 'BANTUIN dibuat sebagai karya lomba dan bisa dicoba langsung tanpa daftar akun. Belum ada paket berbayar.',
  },
  {
    t: 'Data usahaku disimpan di mana?',
    j: 'Di HP-mu sendiri. Tidak ada akun dan tidak ada data usaha yang disimpan di server kami. Teks yang kamu ketik untuk fitur AI diproses layanan AI pihak ketiga, jadi jangan tulis nomor rekening, PIN, atau KTP.',
  },
  {
    t: 'Apakah Cilin bisa salah?',
    j: 'Bisa. Karena itu semua hasil Cilin tampil sebagai draf yang bisa kamu ubah, dan tidak ada yang tersimpan sebelum kamu menekan Simpan. Angka untung-rugi dan status Kartu Kondisi dihitung aturan, bukan ditebak AI.',
  },
  {
    t: 'Apakah BANTUIN bisa bantu dapat pinjaman?',
    j: 'BANTUIN membantu menyiapkan berkas dan ringkasan usaha. BANTUIN tidak memproses pinjaman dan tidak menjamin pinjaman disetujui.',
  },
  {
    t: 'Harus bisa pakai AI dulu?',
    j: 'Tidak. Kamu cukup bercerita dengan bahasa sehari-hari atau mengetuk pilihan yang tersedia. Tanpa perintah khusus.',
  },
  {
    t: 'Bagaimana kalau tidak ada internet?',
    j: 'Pencatatan manual dan laporan tetap bisa dipakai. Fitur yang memakai AI butuh internet.',
  },
] as const;

export const PENJELASAN_AI =
  'Fitur AI di BANTUIN memakai model bahasa pihak ketiga lewat server BANTUIN; kunci tidak ada di aplikasi. Angka, status, dan rencana dihitung kode. Pembuatan produk ini juga dibantu alat AI untuk pemrograman, dan tim memeriksa hasilnya.';

/** Ringkasan Kartu Kondisi contoh untuk mockup HP dan bagian Ngobrol. Dicocokkan dengan mesin shared di uji. */
export const AREA_CONTOH = [
  { area: 'Pemasaran', status: 'Prioritas', nada: 'bahaya' },
  { area: 'Keuangan', status: 'Perlu perhatian', nada: 'perhatian' },
  { area: 'Legalitas', status: 'Aman', nada: 'aman' },
  { area: 'Digital', status: 'Aman', nada: 'aman' },
] as const;

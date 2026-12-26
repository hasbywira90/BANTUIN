/** Kriteria, Warung 2.5D, Toko 3D. Angka dari docs/phase-d/performa-qa.md. */
export const HASIL: readonly (readonly [string, string, string])[] = [
  [
    'Kualitas visual',
    'Garis tajam di semua ukuran layar, dengan ilustrasi Cilin yang resmi',
    'Ada kedalaman dan bayangan, bisa dilihat dari sudut lain. Cilin dimodelkan ulang',
  ],
  [
    'Kemudahan interaksi',
    'Satu ketukan, dan seluruh toko tetap terlihat',
    'Satu ketukan, kamera mendekat. Toko bisa diputar, tetapi benda lain bisa keluar layar',
  ],
  [
    'Performa HP (Lighthouse)',
    '100, dan 93 di mode ketat',
    '83 sampai 84, dan 81 sampai 82 di mode ketat',
  ],
  [
    'Ukuran JavaScript (gzip)',
    '118 KB satu halaman, 14 KB bila dipasang di aplikasi',
    '261 KB satu halaman, 166 KB bila dipasang di aplikasi',
  ],
  [
    'Waktu muat, 4G lambat dan CPU 4× lebih lambat',
    'Toko tampil di detik ke-2,0',
    'Toko 2D tampil di detik ke-2,1, lalu 3D di detik ke-3,6',
  ],
  ['Memori di atas halaman kosong', '139 sampai 144 MB', '214 sampai 227 MB'],
  [
    'Aksesibilitas',
    'Bisa dipakai penuh dengan keyboard. Pemeriksaan otomatis (axe): 0 pelanggaran',
    'Sama, ditambah tombol untuk memutar toko',
  ],
  [
    'Gerak dikurangi',
    'Semua gerak diam, hasilnya langsung tampil',
    'Sama. Gambar hanya dibuat saat ada perubahan',
  ],
];

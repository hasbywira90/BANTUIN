# Arsitektur dan teknologi prototype toko

[Laporan untuk owner](README.md) · [Performa dan QA](performa-qa.md) · 24 Desember 2026

Dokumen ini untuk tim yang akan membaca atau melanjutkan kode di `prototipe/toko`.

## Justifikasi dependensi

Bagian ini ditulis sebelum pustakanya dipasang.

Prototype A tidak menambah dependensi. Prototype B butuh satu pustaka WebGL, karena menulis pencahayaan, bayangan, dan deteksi sentuhan sendiri jauh lebih panjang dan rawan salah.

Ketiganya diukur dengan adegan yang setara (perender, kamera, cahaya, bayangan, bentuk dasar, dan deteksi sentuh), tanpa React:

| Pilihan | JavaScript gzip | Catatan |
| --- | --- | --- |
| **three.js 0.188** | **144 KB** | Bagian yang tidak dipakai terbuang saat build |
| React Three Fiber 9.8 + three.js | 265 KB | Membawa seluruh three.js dan 10 dependensi lain |
| OGL 1.0 | 23 KB | Di luar dua pilihan di brief, dan bayangan serta materialnya harus ditulis sendiri |

**Keputusan: three.js langsung, tanpa React Three Fiber.** Adegannya satu, bendanya lima, dan isinya berubah hanya saat data berubah. Kemudahan React Three Fiber tidak sebanding dengan tambahan 121 KB, yang hampir seukuran seluruh JavaScript landing (153 KB).

Syarat pemakaiannya:

- Dipasang hanya di `prototipe/toko`, dengan `package.json` dan `package-lock.json` sendiri.
- Dimuat setelah halaman tampil, tidak pernah di muatan awal (syarat owner di C3).
- Lisensi MIT.

## Terpisah dari aplikasi

- `prototipe/toko` bukan bagian npm workspaces. `npm ci`, build, dan uji aplikasi tidak menyentuhnya.
- Ketergantungannya satu arah. Prototype memakai token, komponen, ikon, dan fungsi hitung aplikasi lewat alias `@web` dan `@bantuin/shared`. Aplikasi tidak pernah mengimpor dari prototype.
- Prototype hanya membaca data aplikasi. Tidak ada kode yang menulis ke IndexedDB atau localStorage.
- API tidak dipanggil sama sekali.

## Struktur

```
prototipe/toko/
├─ index.html, warung-25d.html, toko-3d.html
├─ skrip/sajikan.mjs     # server tinjauan: aplikasi di /, prototype di /prototipe/
└─ src/
   ├─ inti/              # dipakai kedua prototype
   │  ├─ keadaan.ts      # data usaha menjadi keadaan toko, kabar, dan kalimat Cilin (murni, diuji)
   │  ├─ contoh.ts       # "Warung Bu Rina" dari fixture demo aplikasi
   │  ├─ tata.ts         # letak benda dan palet, satu sumber untuk kedua adegan
   │  ├─ useToko.ts      # membaca data, benda terpilih, jalannya cerita
   │  └─ Panggung, Kendali, HalamanToko   # balon Cilin, tombol benda, panel, bingkai halaman
   ├─ warung25d/         # Prototype A: SVG isometrik
   ├─ toko3d/            # Prototype B: three.js
   └─ galeri/            # keduanya berdampingan dengan satu data
```

Kedua prototype setara karena hanya gambarnya yang berbeda. Halaman, tombol, panel, kalimat, data, dan cerita memakai kode yang sama di `inti/`.

## Dari catatan usaha ke toko

1. `useToko` membaca IndexedDB aplikasi dengan `useLiveQuery`. Catatan baru di tab lain langsung masuk tanpa memuat ulang.
2. `susunKeadaan` menghitung isi toko dengan fungsi yang sama dengan aplikasi (`susunLaporan`, `URUTAN_AREA`, `pilihSaran`). Tidak ada rumus baru.
3. `bandingkan` mencari apa yang baru terjadi. Hanya itu yang memicu gerak. Data yang dihapus tidak dirayakan.
4. Kedua adegan menerima keadaan yang sama dan menggambarnya.

| Aktivitas | Respons toko | Sumber data |
| --- | --- | --- |
| Catetin | Baris buku kas bertambah (hijau untuk uang masuk, oranye untuk uang keluar), laci kasir terbuka, layarnya menampilkan laba hari ini | Transaksi hari ini, tanpa catatan pribadi |
| Cekin | Empat kartu terpasang di papan dengan simbol, warna, dan nama area | Hasil Cekin terakhir |
| Ramein | Poster produk turun ke etalase, dan papan di depan toko menampilkan produk terbaru beserta harganya | Konten yang disimpan dan produknya |
| Siapin | Map ungu untuk berkas siap, tumpukan untuk yang masih diurus, map hijau untuk Ringkasan Usaha | Checklist dan jejak Ringkasan Usaha |
| Cilin | Balon berisi kabar terbaru, cerita benda yang dipilih, atau saran langkah berikutnya | Kalimat saran yang sama dengan Beranda |

**Bila datanya belum ada, bendanya kosong.** Papan tanpa kartu, rak tanpa map, dan Cilin mengatakannya apa adanya. Data contoh selalu diberi label "Data contoh" di gambar, dan perangkat yang sudah punya catatan otomatis memakai datanya sendiri.

![Toko sebelum ada catatan, dan setelah satu hari cerita contoh](bukti/kosong-dan-isi.webp)

## Cara menggambar

**Prototype A** menggambar toko sebagai satu SVG. Tiap bidang (dinding, lantai, permukaan meja) digambar datar lalu dimiringkan dengan matriks isometrik, jadi teks di papan dan poster tetap teks. Cilin memakai ilustrasi resmi. Gerakannya CSS `transform` dan `opacity`.

**Prototype B** menyusun toko dari bentuk dasar saat halaman dibuka, tanpa mengunduh model atau gambar. Bagian yang diam digabung per benda, warnanya disimpan di titik sudutnya, dan garis tepinya digambar supaya tetap terbaca sebagai ilustrasi Jalan Cilin. Tulisan di papan dibuat dari kanvas kecil dengan font aplikasi. Cahayanya satu matahari berbayangan, satu cahaya langit, dan satu cahaya isian.

Kamera 3D dibatasi: berputar 76 derajat mendatar dan 26 derajat tegak, dan tidak bisa menembus dinding. Di layar sentuh, geser mendatar memutar toko dan geser tegak tetap menggulir halaman.

## Kapan 3D kembali ke 2D

Halaman 3D selalu menampilkan toko 2.5D lebih dulu. Gambar 3D menggantikannya setelah siap, dan gambar 2.5D dipakai lagi bila ada masalah. Data, tombol, dan panelnya tidak berubah.

Urutan mulainya:

1. Toko 2.5D tampil. Kanvas WebGL sengaja menunggu ini, karena menyalakan kartu grafis lebih awal menunda isi halaman.
2. Kanvas WebGL dibuat. Bila gagal, three.js tidak diunduh.
3. three.js diunduh, lalu toko dirakit bertahap. Di antara tiap langkah browser sempat menanggapi sentuhan.
4. Shader disusun di latar, kemudian gambar 3D pertama tampil.

| Keadaan | Kapan diketahui | three.js diunduh? |
| --- | --- | --- |
| Browser tidak mendukung WebGL 2 | Sebelum mengunduh | Tidak |
| Mode hemat data aktif | Sebelum mengunduh | Tidak |
| Memori perangkat 2 GB atau kurang | Sebelum mengunduh | Tidak |
| Berkas 3D gagal diunduh | Saat mengunduh | Gagal |
| Gambar terlalu lambat | Saat berjalan: resolusi dan bayangan diturunkan dulu, lalu pindah ke 2D | Ya |
| Kartu grafis memutus gambar | Saat berjalan | Ya |

Safari dan Firefox tidak memberi tahu ukuran memori atau mode hemat data, jadi di sana penjaga kecepatan yang bekerja. Pengguna juga bisa memilih 2D sendiri.

## Gerak

- Gerak pelan (ekor kucing, daun) berhenti bila toko tidak terlihat, tabnya tersembunyi, atau 30 detik tanpa sentuhan.
- Tombol "Hentikan gerak" mematikannya kapan saja.
- Bila perangkat meminta gerak dikurangi, semua perubahan langsung ke hasil akhirnya, dan Prototype B hanya menggambar saat ada perubahan.

## Bila diintegrasikan nanti

Belum dikerjakan. Owner menyetujui Warung 2.5D sebagai kandidat untuk Beranda, dikerjakan setelah pengumpulan lomba. Toko 3D tetap menjadi eksplorasi dan referensi. Yang perlu diputuskan lebih dulu:

- **PRD.** Toko interaktif belum ada di daftar Must atau Should.
- **ADR baru.** ADR-012 memilih Jalan Cilin tampak depan dan menolak kota isometrik karena terlalu mirip acuannya. Satu warung isometrik adalah gambar yang berbeda, tetapi alasannya perlu dicatat.
- **Ukuran.** Kode gambarnya dimuat sebagai bagian terpisah setelah isi utama tampil, supaya halaman yang sudah ada tidak melambat.
- **Letak kode.** `inti/` dan `warung25d/` pindah ke `apps/web/src/components/beranda/toko/`, mengikuti aturan folder per modul. Bagian contoh dan galeri tidak ikut.

# Performa dan QA prototype toko

[Laporan untuk owner](README.md) · [Arsitektur dan teknologi](arsitektur.md) · 24 Desember 2026

## Hasil singkat

- **Warung 2.5D ringan di semua ukuran.** Lighthouse mobile 100 di tiga putaran, dan 93 di mode ketat.
- **Toko 3D bisa dipakai, tetapi lebih berat.** Lighthouse 83 sampai 84, dan 81 sampai 82 di mode ketat. Setelah tampil, geraknya sama mulusnya dengan 2.5D di laptop uji.
- **Tata letak dan aksesibilitas keduanya bersih.** 672 keadaan layar dari 320 sampai 1920 px tanpa temuan, dan 0 pelanggaran axe.
- **Belum ada angka dari HP sungguhan.** Semua angka di bawah berasal dari laptop yang meniru HP.

## Cara mengukur

| Hal | Keterangan |
| --- | --- |
| Yang diukur | Build produksi, disajikan server Express aplikasi di `localhost`. Data contoh "Warung Bu Rina" |
| Pasangan | Tiga putaran. Kedua prototype diukur bergantian dan urutannya dibalik di tiap putaran |
| Layar tiruan | 390 × 844 px dengan kerapatan 3, sentuhan aktif. Lighthouse memakai layar HP bawaannya |
| Pelambatan | 4G lambat (1,6 Mbps, jeda 150 ms) dan CPU 4 kali lebih lambat, kecuali disebut lain |
| Laptop | Ryzen 7 8845HS, Radeon 780M, memori 13 GB. Memakai baterai, dengan gim, Discord, dan editor tetap terbuka |
| Browser | Chromium 161 dan WebKit 27.2 lewat Playwright. Lighthouse 13.9.1 di Chrome 159 |

Profil browser kosong di tiap putaran, jadi kartu grafis selalu menyala dari awal. Di HP yang browsernya sudah terbuka, bagian itu biasanya lebih cepat.

## Waktu muat

| Ukuran | Warung 2.5D | Toko 3D |
| --- | --- | --- |
| Toko pertama tampil | 1,99 · 2,03 · 2,02 detik | 2,10 · 2,11 · 2,12 detik (gambar 2D) |
| Gambar 3D siap | tidak ada | 3,61 · 3,60 · 3,61 detik |
| Waktu halaman tidak bisa merespons | 338 · 392 · 353 ms | 624 · 629 · 633 ms |
| Tugas terpanjang | 249 · 267 · 264 ms | 310 · 287 · 313 ms |
| Yang diunduh | 141 KB, 9 berkas | 262 KB, 12 berkas |

## Lighthouse mobile

| Mode | Ukuran | Warung 2.5D | Toko 3D |
| --- | --- | --- | --- |
| Bawaan | Skor | **100 · 100 · 100** | **83 · 83 · 84** |
| | Isi utama tampil (LCP) | 0,8 · 0,8 · 0,8 detik | 2,0 · 2,7 · 2,7 detik |
| | Waktu tertahan (TBT) | 41 · 26 · 32 ms | 648 · 517 · 507 ms |
| Ketat | Skor | **93 · 93 · 93** | **82 · 81 · 81** |
| | Isi utama tampil (LCP) | 2,7 · 2,6 · 2,6 detik | 2,9 · 2,9 · 2,9 detik |
| | Waktu tertahan (TBT) | 16 · 11 · 20 ms | 389 · 410 · 395 ms |

Aksesibilitas dan praktik terbaik 100 di semua putaran. Pergeseran tata letak paling besar 0,004.

## Saat dipakai

| Ukuran | Warung 2.5D | Toko 3D |
| --- | --- | --- |
| Beban utas utama saat hanya ada gerak pelan, CPU penuh | 0,4 sampai 0,5% | 3,4 sampai 4,0% |
| Jarak antar gambar saat cerita berjalan, CPU 4× | 16,7 ms (60 per detik) | 16,7 ms (60 per detik) |
| Gambar yang terlambat selama cerita | 4 sampai 5 dari sekitar 610 | 7 sampai 9 dari sekitar 600 |
| Respons ketukan terlama, CPU 4× | 144 · 88 · 88 ms | 104 · 120 · 104 ms |
| Memori di atas halaman kosong | 139 · 140 · 144 MB | 227 · 214 · 217 MB |
| Memori JavaScript | 4,5 MB | 7,5 MB |
| Elemen halaman | 427 | 143 |

Memori dihitung dari proses halaman dan proses grafis browser. Mengganti 3D dan 2D sampai 40 kali tidak menumpuknya: hanya satu kanvas yang hidup, dan proses grafis tetap di 313 sampai 344 MB sejak kali ke-8.

Adegan 3D menggambar 30 kali per detik saat hanya ada gerak pelan, dengan 43 perintah gambar, 45.460 segitiga, dan 3.270 garis tepi. Saat diam, ia tidak menggambar sama sekali.

## Ukuran bila dipasang di aplikasi

Angka halaman prototype ikut menghitung React, Dexie, dan komponen yang sudah dimiliki aplikasi. Yang benar-benar baru, setelah kompresi gzip:

| Yang dipasang | JavaScript baru |
| --- | --- |
| Gambar 2.5D saja | 8 KB |
| **2.5D beserta panel, balon Cilin, dan pembaca data** | **14 KB** |
| **3D beserta cadangan 2.5D, panel, balon, dan pembaca data** | **166 KB** |

Sebagai pembanding, seluruh JavaScript awal landing sekarang 153 KB dari batas 170 KB.

## Perbaikan 3D sebelum diukur

Pengukuran pertama menunjukkan 3D di 67 sampai 69. Supaya perbandingannya adil, penyebabnya dicari dan diperbaiki dulu. Gambarnya tidak berubah: beda piksel paling besar 0,05%, hanya di tepi garis.

| Penyebab | Perbaikan |
| --- | --- |
| Kartu grafis dinyalakan sebelum gambar 2D sempat tampil, dan dua kali | Menunggu gambar 2D tampil, lalu satu kali di kanvas yang dipakai |
| Setiap bola, tabung, dan daun dihitung dari nol dua kali | Bentuk dasarnya dihitung sekali dan dipakai ulang |
| Titik sudut disimpan berulang | Titik dipakai bersama: 9,5 MB menjadi 3,1 MB |
| Shader disusun saat gambar pertama, menahan halaman | Disusun di latar lebih dulu |
| Bahan kaca dan buku dibuat ulang setiap data berubah | Dipakai bersama. Sentakan selama cerita turun dari 6 sampai 7 menjadi 2 |

| Ukuran, CPU 4× lebih lambat | Sebelum | Sesudah |
| --- | --- | --- |
| Skor Lighthouse | 67 · 69 · 67 | 83 · 83 · 84 |
| Waktu halaman tidak bisa merespons | 1.150 · 1.019 · 1.129 ms | 624 · 629 · 633 ms |
| Gambar 3D siap | 3,1 · 3,0 · 3,1 detik | 3,6 · 3,6 · 3,6 detik |

Gambar 3D muncul sekitar setengah detik lebih lambat, karena sengaja menunggu gambar 2D tampil. Angka "sebelum" diambil saat laptop tersambung listrik, angka "sesudah" saat memakai baterai, jadi perbaikan sebenarnya sedikit lebih besar dari yang terlihat.

Skor 90 belum tercapai karena three.js sendiri perlu dibaca browser, dan gambar pertamanya perlu dikirim ke kartu grafis. Untuk melewatinya, isi toko harus dikurangi.

## QA

| Pemeriksaan | Cakupan | Hasil |
| --- | --- | --- |
| Tata letak | 3 halaman × 14 lebar (320 sampai 1920 px) × teks 100% dan 200% × toko kosong, terisi, dan tiap panel | 672 keadaan, 0 temuan, konsol bersih |
| Aksesibilitas otomatis (axe) | 3 halaman, 390 dan 1280 px, lima keadaan | 0 pelanggaran |
| Keyboard, Chromium dan WebKit | Urutan Tab, fokus terlihat, fokus tidak hilang saat tombol atau panel berganti, toko 3D bisa diputar | Lolos |
| Klik satu per satu | Semua tombol, benda, penanda, dan tautan di ketiga halaman | 111 dari 111 berhasil |
| Sentuhan | Ketuk benda dan penandanya. Geser tegak di atas toko tetap menggulir halaman, geser mendatar memutar 3D | Lolos |
| Gerak dikurangi | Kedua prototype | 0 animasi dan 0 gambar ulang saat diam. Hasil akhirnya langsung tampil |
| Tombol "Hentikan gerak" | Kedua prototype | Semua gerak berhenti |
| Data nyata | Catetin, Cekin, Ramein, dan Ringkasan Usaha dibuat di aplikasi, toko terbuka di tab lain | Kedua toko berubah tanpa dimuat ulang |
| Data ekstrem | 400 transaksi, rugi miliaran, nama 80 huruf, 6 poster, 23 berkas | 0 temuan |
| Cadangan 2D | 8 keadaan: tanpa WebGL (dua cara), hemat data, memori kecil, gagal unduh, gambar terputus, perangkat lambat, dipilih sendiri | Lolos, pesannya sesuai |
| Alamat Wi-Fi tanpa HTTPS | Chromium dan WebKit | Ketiga halaman tampil |
| Uji Vitest prototype | Data menjadi keadaan toko, kabar, dan kalimat Cilin | 24 dari 24 |
| Repo aplikasi | Lint, typecheck, format, 518 uji Vitest, dan build produksi | Lolos. Dari 778 berkas di luar prototype, hanya peta folder SDD yang berubah |
| Cara mencoba | Semua langkah di [laporan owner](README.md#cara-mencoba), dari salinan repo yang bersih | Lolos, hasil build sama persis |

![Toko 3D mendekat ke Cekin, Ramein, dan Cilin](bukti/fokus-3d.webp)

### Cacat yang ditemukan dan diperbaiki

| Cacat | Perbaikan |
| --- | --- |
| Pesan "Kondisi usahanya sudah terpasang" langsung hilang, karena ringkasan AI disimpan tepat setelahnya | Pesan bertahan selama datanya tidak berubah |
| Cilin berkata rak kosong padahal ada Ringkasan Usaha | Kalimatnya mengikuti isi rak |
| Pada teks 200% di layar 320 sampai 360 px, tombol dan baris uang keluar dari panel | Baris boleh turun, teks panjang dipenggal |
| Harga miliaran keluar dari poster, dan layar kasir menampilkan "13037jt" | Ukuran huruf menyesuaikan, angka diringkas |
| Tulisan "Pemasaran" terpotong di papan | Ukuran huruf diturunkan |
| Fokus keyboard hilang saat tombol contoh habis | Fokus pindah ke judul panel |
| Di 3D, daun tanaman menembus rak | Tanaman dipindah ke tepi teras |
| Penjaga kecepatan 3D tidak menghitung gerak pelan | Semua gambar dihitung |

## Pemeriksaan antislop

Arah desain: prototype interaktif toko hidup untuk ditinjau owner, dengan bahasa gambar Jalan Cilin yang hangat (krem, garis tepi, hijau, oranye). Dial **ENERGY 2 / RHYTHM 2 / MOTION 2**, sama dengan [design-brief](../design-brief.md).

**Aturan wajib**

| Aturan | Status | Bukti |
| --- | --- | --- |
| R-02 tanda pisah panjang | PASS | Tidak ada di teks antarmuka |
| R-03 tampilan ponsel | PASS | 672 keadaan layar tanpa temuan. Target sentuh 44 px |
| R-17, R-36, R-38 angka dan klaim | PASS | Angka toko dihitung dari catatan, angka galeri dari pengukuran di dokumen ini. Data contoh selalu dilabeli |
| R-18, R-28 testimoni dan tanya jawab | N/A | Tidak ada |
| R-23 aset | PASS | Toko dan kelima bendanya diminta di brief. Ilustrasi 2.5D memakai Cilin resmi. Cilin 3D adalah model baru dan butuh persetujuan owner |
| R-24, R-26, R-35 tautan dan tombol | PASS | 111 dari 111 klik menghasilkan perubahan atau membuka halaman yang ada, konsol bersih |
| R-25, R-39 kontras dan semantik | PASS | axe 0 pelanggaran. Tidak ada teks putih di atas oranye |
| R-27 keadaan kosong, memuat, galat | PASS | Toko kosong, "Memuat tampilan 3D", dan enam pesan cadangan |
| R-32 keyboard | PASS | Tabel QA di atas |
| R-33 tanpa skrip penambal | PASS | Semua gaya ditulis di berkas sumbernya |
| R-34 tema | N/A | Satu tema |
| R-37 arah desain | PASS | DESIGN dan design-brief BANTUIN |
| R-40 mekanisme performa | PASS | Ruang toko sudah dipesan sebelum gambarnya tampil, pergeseran paling besar 0,004 |

**Teknik yang butuh alasan**

| Teknik | Alasan |
| --- | --- |
| Isometrik dan 3D | Diminta di brief, untuk menunjukkan ruang toko dan letak tiap aktivitas |
| Penanda di atas benda | Memberi tahu benda mana yang bisa diketuk. Ikonnya sama dengan ikon modul |
| Oranye | Penanda barang dagangan, papan nama, dan catatan uang keluar, sesuai warna aplikasi |
| Gerak | Hanya saat aktivitas baru masuk, ditambah gerak pelan yang bisa dihentikan |
| Bayangan 3D | Menunjukkan benda berdiri di lantai |

**Kehidupan tampilan.** Satu pusat perhatian per layar, yaitu toko dengan balon Cilin di atasnya. Motifnya warung Bu Rina di Jalan Cilin: atap genteng hijau, kanopi bergaris, dan gerobak es teh.

**Kunci mutu.** Tombol menyebut aksinya ("Catat 20 es teh terjual", "Jalankan cerita"). Tidak ada kata pemasaran kosong. Mengganti logo tidak membuat toko ini cocok untuk produk lain, karena isinya adalah lima modul BANTUIN.

## Copy landing yang dikembalikan

Perubahan sesudah Phase D diterima: teks hero kembali ke versi sebelum C3 ([keputusan owner](README.md#keputusan-owner)). Diperiksa pada build produksi, dibandingkan dengan build C3 dan build sebelum C3.

| Pemeriksaan | Hasil |
| --- | --- |
| Teks halaman jadi | Sama persis dengan versi sebelum C3, selain tiga hal yang dicatat di [laporan owner](README.md#copy-landing-setelah-dikembalikan) |
| Lint, typecheck, format, build | Lolos |
| Vitest | 519 dari 519 |
| Playwright | Chromium 52 dari 52. WebKit 18 dari 18 untuk uji landing; uji aplikasi tidak diulang di WebKit karena kodenya tidak berubah |
| Tata letak, 9 lebar 320 sampai 1920 px, teks 100% dan 200% | Tidak ada gulir menyamping, 0 pelanggaran axe, target sentuh minimal 44 px |
| Hero di 12 ukuran layar | Judul dua baris, kedua tombol berdampingan dan tampil tanpa menggulir |
| Klik satu per satu, 390 dan 1440 px | 101 dari 101 berhasil, konsol bersih |
| Keyboard dan gerak dikurangi | "Lihat cara kerja" memindahkan fokus ke judul bagiannya. Tidak ada yang bergerak saat gerak dikurangi |
| Lighthouse mobile, tiga putaran | C3 100, 100, 100 dan sekarang 100, 100, 100. Mode ketat: C3 84, 80, 83 dan sekarang 83, 82, 82 |
| JavaScript awal landing | Tetap 153 KB dari batas 170 KB |

Pemeriksaan antislop untuk perubahan ini: R-02, R-03, R-25, R-26, R-32, R-35, R-38, dan R-39 PASS dengan bukti di atas. Label kecil di atas judul (R-09) dan nama tombol (R-15) mengikuti copy pilihan owner. Aturan lain tidak tersentuh.

## Batas pengujian

- Belum diuji di HP Android atau iPhone, dengan pembaca layar sungguhan, atau di Firefox.
- Kecepatan 3D di HP murah belum diketahui. Penjaga kecepatannya baru diuji dengan perangkat lambat tiruan.
- Mesin Safari diuji lewat WebKit di Windows, yang tidak sama dengan iPhone.
- Uji Playwright aplikasi (51 skenario) tidak diulang di fase ini, karena kode aplikasi tidak berubah sejak terakhir lulus.
- Rak Siapin dengan panduan sungguhan belum bisa dicoba, karena isinya masih menunggu verifikasi tim. Untuk sementara rak hanya terisi oleh Ringkasan Usaha.

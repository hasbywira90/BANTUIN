# Performa dan QA toko 3D di landing (E1)

[Laporan untuk owner](README.md) · [ADR-022](../ADR.md) · [Ketentuan toko 3D](../design-brief.md#47-toko-3d-di-hero) · 24 Desember 2026

## Hasil singkat

- **Teks dan tombol tidak menjadi lebih lambat.** Di HP tiruan dengan 4G lambat keduanya tampil di detik ke-2,3, sebelumnya di detik ke-2,4 sampai ke-2,8. Posternya menyusul di detik ke-2,7, dan 3D mulai bergerak di detik ke-4.
- **Lighthouse mobile 94 sampai 97.** Target 95 tercapai di empat dari lima putaran. Di mode ketat skornya 80 sampai 81, pas di batas target.
- **Yang naik adalah waktu elemen terbesar tampil (LCP)**, karena elemen itu sekarang poster warung, bukan paragraf pembuka.
- **Memori naik selama 3D menyala**, sekitar 150 MB di HP tiruan dan 215 MB di desktop.
- **Belum ada angka dari HP sungguhan.** Semua angka di bawah berasal dari laptop yang meniru HP.

## Cara mengukur

| Hal | Keterangan |
| --- | --- |
| Yang diukur | Build produksi terakhir, disajikan server Express aplikasi di `localhost` |
| Pembanding | Build tepat sebelum E1, yaitu landing yang diterima setelah Phase D |
| Pasangan | Tiga sampai lima putaran. Kedua build diukur bergantian dan urutannya dibalik di tiap putaran |
| Laptop | Ryzen 7 8845HS, Radeon 780M, tersambung listrik, dengan Discord dan editor tetap terbuka |
| Browser | Chromium 161 lewat Playwright dengan kartu grafis sungguhan. Lighthouse 13.9.1 di Chrome 159 |

Kecepatan laptop ini berubah-ubah sepanjang hari, dan build yang sama bisa berbeda sampai 10 poin antarputaran. Karena itu yang adil dibandingkan adalah kolom "sebelum E1" dan "E1", bukan angka lama di laporan C3 atau Phase D. Sesi yang memakai baterai dicantumkan terpisah.

## Ukuran

| Ukuran, setelah gzip | Sebelum E1 | E1 | Batas |
| --- | --- | --- | --- |
| JavaScript awal landing | 153,6 KB, 17 berkas | **152,6 KB, 16 berkas** | 170 KB (ADR-021) |
| Bundel 3D, diunduh setelah poster tampil | tidak ada | **143,8 KB, 2 berkas** | 150 KB (ADR-022) |
| Model dan tekstur 3D | tidak ada | **0 KB**, semua bentuk disusun kode | |
| Poster | tidak ada | 51,7 KB, atau 110,7 KB di layar lebar yang tajam | |

JavaScript awal sedikit turun karena gambar gerobak dan jalan tidak lagi dibutuhkan saat halaman dibuka. Isi lengkap bundel bisa dicetak dengan `npm run bundel -w @bantuin/web`.

Adegannya 18 perintah gambar dan 62.554 segitiga, tanpa berkas model. Bayangannya dihitung sekali saat pertama tampil. Sebagai pembanding, prototype Phase D memakai 43 perintah gambar, 45.460 segitiga, dan 3.270 garis tepi.

## Waktu tampil

Profil browser kosong, tiga putaran, dalam detik. CPU HP tiruan diperlambat empat kali.

| Keadaan | Teks, sebelum E1 | Teks, E1 | Poster | 3D mulai tampil | 3D mulai bergerak |
| --- | --- | --- | --- | --- | --- |
| HP, 4G lambat (1,6 Mbps) | 2,75 · 2,46 · 2,44 | **2,26 · 2,32 · 2,26** | 2,63 · 2,70 · 2,65 | 3,58 · 3,51 · 3,41 | 4,08 · 3,96 · 3,86 |
| HP, 4G biasa (9 Mbps) | 1,52 · 1,51 · 1,53 | **1,32 · 1,32 · 1,28** | 1,72 · 1,72 · 1,66 | 2,62 · 2,56 · 2,51 | 3,10 · 3,02 · 2,96 |
| Desktop (30 Mbps) | 0,82 · 0,80 · 0,82 | **0,76 · 0,76 · 0,72** | 1,27 · 1,14 · 1,16 | 1,66 · 1,63 · 1,54 | 2,14 · 2,11 · 1,99 |

Teks dan tombol tidak menunggu poster, dan poster tidak menunggu 3D. Di browser yang sudah terbuka, teksnya tampil bersamaan dengan versi sebelum E1 (selisih paling besar 0,1 detik), dan 3D mulai tampil di detik ke-0,7 di desktop dan ke-1,4 sampai ke-2,9 di HP.

| Ukuran lain | Sebelum E1 | E1 |
| --- | --- | --- |
| Halaman tidak bisa merespons, HP 4G lambat | 368 · 277 · 301 ms | 344 · 450 · 324 ms |
| Halaman tidak bisa merespons, HP 4G biasa | 331 · 335 · 281 ms | 423 · 350 · 337 ms |
| Halaman tidak bisa merespons, desktop | 0 · 0 · 0 ms | 0 · 0 · 0 ms |
| Pergeseran tata letak (CLS) | 0 | 0 |
| Yang diunduh sebelum 3D | 221 KB | 270 KB |

## Lighthouse

Lima putaran untuk HP dan tiga untuk desktop. Aksesibilitas 100 dan pergeseran tata letak 0 di semua putaran.

### Mode bawaan

| Layar | Ukuran | Sebelum E1 | E1 |
| --- | --- | --- | --- |
| HP | Skor | 90 · 100 · 96 · 100 · 99 | **94 · 97 · 97 · 97 · 95** |
| | Elemen terbesar tampil (LCP) | 0,8 detik di semua putaran | 2,5 · 2,4 · 2,4 · 2,4 · 2,4 detik |
| | Waktu tertahan (TBT) | 401 · 54 · 238 · 88 · 110 ms | 223 · 118 · 112 · 137 · 183 ms |
| | Speed Index | 1,9 · 1,9 · 1,8 · 1,8 · 1,9 detik | 2,0 · 1,8 · 2,1 · 1,9 · 2,2 detik |
| Desktop | Skor | 100 · 100 · 100 | **100 · 100 · 100** |
| | Elemen terbesar tampil (LCP) | 0,3 · 0,3 · 0,2 detik | 0,6 · 0,6 · 0,6 detik |
| | Waktu tertahan (TBT) | 0 · 0 · 0 ms | 0 · 0 · 0 ms |
| | Speed Index | 0,6 · 0,6 · 0,6 detik | 0,7 · 0,6 · 0,6 detik |

Putaran pertama di HP berjalan saat laptop sedang sibuk (CPU 29%), dan di situ kedua build mendapat skor terendahnya.

**Kenapa LCP naik di HP.** Mode bawaan tidak sungguh memperlambat jaringan, tetapi memperkirakannya, dan poster 52 KB diperkirakan selesai di detik ke-2,4. Pada pengukuran langsung di atas, posternya hanya 0,4 detik di belakang teks. Batas LCP di SDD adalah 2,5 detik, jadi masih terpenuhi, tetapi hampir tanpa sisa.

### Mode ketat

Mode ini sungguh memperlambat jaringan dan CPU.

| Ukuran, HP | Sebelum E1 | E1 |
| --- | --- | --- |
| Skor | 84 · 79 · 80 · 83 · 80 | **80 · 81 · 81 · 80 · 80** |
| Teks pertama tampil | 3,4 · 3,5 · 3,5 · 3,4 · 3,4 detik | 3,4 · 3,3 · 3,3 · 3,3 · 3,4 detik |
| Elemen terbesar tampil (LCP) | 3,4 · 3,5 · 3,5 · 3,4 · 3,4 detik | 3,9 · 3,8 · 3,8 · 3,7 · 3,9 detik |
| Waktu tertahan (TBT) | 137 · 245 · 232 · 145 · 232 ms | 140 · 113 · 126 · 200 · 135 ms |
| Speed Index | 2,9 · 3,0 · 3,2 · 2,9 · 2,9 detik | 3,1 · 3,0 · 2,9 · 3,0 · 3,0 detik |

Rata-rata skornya turun sekitar satu poin di kedua mode.

### Keadaan lain, tiga putaran

| Keadaan | Mode | Sebelum E1 | E1 |
| --- | --- | --- | --- |
| Laptop memakai baterai | Bawaan | 96 · 95 · 94 | 97 · 94 · 93 |
| | Ketat | 76 · 76 · 75 | 75 · 74 · 72 |
| Tanpa kartu grafis, jadi hanya poster | Bawaan | 99 · 99 · 98 | 96 · 96 · 96 |
| | Ketat | 68 · 74 · 79 | 76 · 71 · 77 |

Prosesor laptop lebih lambat saat memakai baterai, dan kedua build turun ke bawah 80. Jadi target mode ketat memang tercapai, tetapi tidak ada sisa untuk perangkat yang lebih lambat.

### Dibanding C3 dan Phase D

| Ukuran, HP tiruan | C3 | Setelah copy dikembalikan | Toko 3D Phase D | E1 |
| --- | --- | --- | --- | --- |
| Skor bawaan | 98 · 97 · 95 | 100 · 100 · 100 | 83 · 83 · 84 | **94 · 97 · 97 · 97 · 95** |
| Skor ketat | 82 · 81 · 83 | 83 · 82 · 82 | 82 · 81 · 81 | **80 · 81 · 81 · 80 · 80** |
| Waktu tertahan, mode bawaan | 185 ms (nilai tengah) | tidak dicatat | 507 sampai 648 ms | **112 sampai 223 ms** |
| JavaScript awal | 173 KB | 153 KB | halaman terpisah | **153 KB** |
| Bundel 3D | tidak ada | tidak ada | 166 KB | **144 KB** |
| 3D mulai tampil, 4G lambat | tidak ada | tidak ada | 3,6 detik | **3,4 sampai 3,6 detik** |
| Memori di atas halaman kosong | tidak dicatat | tidak dicatat | 214 sampai 227 MB | **251 sampai 259 MB** |

Tiga kolom pertama diambil di sesi lain, jadi pakailah untuk melihat besarannya saja. Bundel Phase D sudah termasuk panel dan interaksi, yang di landing baru ditambahkan di E2.

## Memori

Tambahan di atas halaman kosong, tiga putaran. Dihitung dari proses halaman dan proses grafis browser, sama dengan cara di Phase D.

| Keadaan | HP tiruan | Desktop |
| --- | --- | --- |
| Sebelum E1 | 103 · 104 · 102 MB | 129 · 134 · 140 MB |
| E1, poster saja | 83 · 87 · 83 MB | 111 · 109 · 106 MB |
| E1, 3D menyala | **252 · 251 · 259 MB** | **351 · 349 · 349 MB** |

Prototype 3D Phase D memakai 214 sampai 227 MB di HP tiruan. E1 sekitar 30 MB lebih besar, kemungkinan karena adegannya lebih rinci dan bayangannya lebih halus. Perangkat dengan memori 2 GB atau kurang hanya mendapat poster.

Memorinya tidak menumpuk. Berpindah antara landing dan aplikasi 24 kali tanpa memuat ulang membuat proses grafis naik dari 254 ke 410 MB sampai kunjungan ke-6, lalu tetap di 411 sampai 434 MB. Setiap kali landing ditinggalkan, pekerja 3D-nya dihentikan.

## Saat dipakai

| Pemeriksaan di kartu grafis sungguhan | Hasil |
| --- | --- |
| Laju gambar | 60 per detik selama kamera bergerak masuk, lalu sekitar 30 per detik saat hanya ada gerak pelan |
| Di luar layar, tab tersembunyi, atau dijeda | Tidak menggambar sama sekali |
| Pekerja 3D | Satu di landing, nol setelah pindah ke aplikasi |
| Perangkat agak lambat (tiruan, 50 ms per gambar) | Ketajaman diturunkan, 3D tetap jalan |
| Perangkat terlalu lambat (tiruan, 85 ms per gambar) | Kembali ke poster |

## QA

![Delapan lebar layar dengan 3D menyala](bukti/delapan-lebar.webp)

| Pemeriksaan | Hasil |
| --- | --- |
| Lint, typecheck, format, build | Lolos |
| Vitest | 530 dari 530 |
| Playwright, Chromium | 55 dari 55 |
| Playwright, WebKit (mesin Safari) | 23 lolos dan 2 dilewati, untuk uji landing, toko, dan Tutup Toko. Yang dilewati adalah dua uji 3D |
| Tata letak dengan 3D menyala, 9 lebar 320 sampai 1920 px, teks 100% dan 200% | Tidak ada gulir menyamping, 0 pelanggaran axe, target sentuh minimal 44 px, konsol bersih, 0 permintaan ke AI |
| Pergeseran tata letak | 0 saat dimuat, paling besar 0,014 saat digulir |
| Warung di layar pertama | Terlihat utuh mulai lebar 360 px, dan 65% di 320 px. Judul dan kedua tombol selalu terlihat tanpa menggulir |
| Klik satu per satu, 390 dan 1440 px | 105 dari 105 berhasil, konsol bersih |
| Keyboard | Urutan Tab di hero: Coba BANTUIN, Lihat cara kerja, Hentikan gerakan warung. Fokusnya terlihat |
| Mode kontras paksa | Tombol jeda tetap terlihat, 44 × 44 px |
| Alamat Wi-Fi tanpa HTTPS | 3D tampil |
| Copy | Sama dengan build sebelum E1, kecuali tulisan hiasan di gambar lama yang diganti dan keterangan gambar baru untuk pembaca layar |

### Cadangan yang dicoba

Semuanya kembali ke poster, dan teks serta tombolnya tetap bekerja.

| Cara mencoba | Keadaan |
| --- | --- |
| Di browser dengan kartu grafis sungguhan | Gerak dikurangi sejak awal; gerak dikurangi saat halaman terbuka; mode hemat data; memori 2 GB; browser tanpa kanvas pekerja; berkas 3D gagal diunduh; pekerjanya gagal diunduh; gambar terlalu lambat; proses kartu grafis dimatikan |
| Di browser tanpa kartu grafis | WebGL dimatikan; WebGL hanya lewat prosesor |
| Uji unit saja | Jaringan 2G |

Bila gerak diizinkan lagi saat halaman masih terbuka, 3D menyala kembali.

### Yang ditemukan dan diperbaiki selama E1

| Temuan | Perbaikan |
| --- | --- |
| Poster diminta sebelum kode halaman, sehingga teks menunggu sekitar setengah detik di jaringan lambat | Poster diminta bersama render pertama. Teks tidak lagi menunggunya |
| Gambar pertama menunggu satu berkas gaya tambahan | Gaya itu ikut berkas gaya utama |
| Browser tanpa kartu grafis tetap menggambar 3D dengan prosesor, sangat lambat | Dikenali dari nama penggambarnya sebelum three.js diunduh |
| Di HP, kotak warung melebarkan kolom teks | Lebar kolom dikunci |
| Uji lama "Beranda dari kosong ke rugi" sesekali gagal di laptop yang sibuk, karena menekan tombol berikutnya sebelum halaman terbuka. Sudah terjadi sebelum E1 | Ujinya menunggu halaman terbuka dulu |

## Pemeriksaan antislop

Dibaca sebagai: landing produk untuk pemilik usaha mikro, dengan bahasa gambar Jalan Cilin yang hangat (miniatur warung, hijau, krem, oranye). Dial **ENERGY 2 / RHYTHM 2 / MOTION 2**, sama dengan [design-brief](../design-brief.md).

Perubahannya hanya di hero, jadi yang dilaporkan adalah aturan yang tersentuh.

| Aturan | Status | Bukti |
| --- | --- | --- |
| R-02 tanda pisah panjang | PASS | Tidak ada di teks baru: keterangan gambar, nama tombol, dan tulisan di warung |
| R-03 tampilan ponsel | PASS | Tabel QA di atas, 320 sampai 1920 px |
| R-17, R-36, R-38 angka dan klaim | PASS | Harga dan untung di papan warung diuji sama dengan contoh di demo. Tidak ada klaim baru |
| R-19 gerak | PASS | Kamera, Cilin, dan kucing saja. Bisa dijeda, dan diam saat gerak dikurangi |
| R-22, R-23 ilustrasi dan aset | PASS | Toko 3D dan Cilin diminta di brief. Bentuk dasarnya dari prototype Phase D yang sudah diterima |
| R-24, R-26, R-35 tautan dan tombol | PASS | 105 dari 105 klik berhasil, konsol bersih |
| R-25, R-39 kontras dan semantik | PASS | axe 0 pelanggaran. Gambarnya punya keterangan, tombol jedanya punya nama |
| R-27 keadaan memuat dan gagal | PASS | Posternya menjadi tampilan selama memuat dan saat 3D gagal |
| R-32 keyboard | PASS | Tabel QA di atas |
| R-33 tanpa skrip penambal | PASS | Semua gaya ditulis di berkas sumbernya |
| R-34 tema | N/A | Satu tema |
| R-37 arah desain | PASS | [DESIGN](../DESIGN.md) dan [design-brief](../design-brief.md) |
| R-40 mekanisme performa | PASS | Ukuran poster ditulis di HTML-nya, diprioritaskan, dan tidak ditunda. Semua angka di dokumen ini hasil pengukuran |

**Teknik yang butuh alasan**

| Teknik | Alasan |
| --- | --- |
| 3D di hero | Diminta owner. Menunjukkan sekaligus apa yang diurus BANTUIN: kasir, papan kondisi, papan promosi, dan rak berkas dalam satu warung |
| Warna | Palet BANTUIN. Oranye dipakai di kanopi, pot, dan barang dagangan, bukan di bidang besar, supaya teks dan tombol tetap paling menonjol |
| Bayangan lembut | Menunjukkan benda berdiri di lantai dan memberi kedalaman tanpa garis tepi |
| Kamera berayun ± 2,4° | Cukup untuk memperlihatkan kedalaman di HP yang tidak punya tetikus, terlalu kecil untuk membuat pusing |
| Cilin dan kucing bergerak kecil | Tanda bahwa warungnya hidup. Tidak ada gerak lain di hero |
| Label kecil di atas judul | Bagian dari copy yang dikunci owner |

**Kehidupan tampilan.** Pusat perhatian tetap judul dan tombol; warung menjadi gambar utamanya. Motifnya Warung Bu Rina di Jalan Cilin, yang juga muncul di demo dan di "Cara kerja". Ruang kosong memisahkan teks dari warung di semua ukuran, dan tidak ada teks di atas gambar.

**Kunci mutu.** Tidak ada bagian, tombol, atau klaim baru. Mengganti logo tidak membuat hero ini cocok untuk produk lain, karena isi warungnya adalah modul BANTUIN dan angkanya sama dengan demo.

## Batas pengujian

- Belum diuji di HP Android atau iPhone, dengan pembaca layar sungguhan, atau di Firefox. Semua angka HP berasal dari laptop yang meniru HP.
- Angka memori dan laju gambar berasal dari kartu grafis laptop. Di HP bisa berbeda jauh.
- Safari dan Firefox tidak memberi tahu ukuran memori HP, jadi aturan 2 GB tidak berlaku di sana. Yang menjaga hanya pengukur kecepatannya.
- Panas dan pemakaian baterai HP belum diketahui. Warung berhenti menggambar saat tidak terlihat, tetapi tetap bekerja selama hero di layar.
- Di Windows, mesin Safari (WebKit) tidak bisa menggambar 3D di pekerja, jadi yang diuji di sana hanya posternya.

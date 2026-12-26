# Performa C3

[Laporan untuk owner](README.md) · [Pengujian](pengujian.md) · [Semua hasil Lighthouse per putaran](lighthouse.csv)

## Hasil singkat

- **Target tercapai.** Pada build akhir, Lighthouse mobile Cekin dan Ramein 100 di ketiga putaran. Di C2-B keduanya naik turun antara 76 dan 100.
- **Pengukuran yang lebih ketat belum 90.** Saat jaringan dan CPU benar-benar diperlambat, Cekin mendapat 81 sampai 87 (dulu 55 sampai 61) dan Ramein 78 sampai 83 (dulu 44 sampai 53). Isi utamanya tampil sekitar detik ke-4, dulu detik ke-8 sampai ke-10.
- **Sebabnya pengiriman berkas, bukan tampilan.** Warna, bayangan, dan tata letak yang sudah disetujui tidak diubah.

![Pemuatan Ramein detik demi detik, sebelum dan sesudah](bukti/ramein/pemuatan.webp)

## Istilah

| Istilah | Arti |
| --- | --- |
| FCP | Waktu sampai teks atau gambar pertama tampil |
| LCP | Waktu sampai isi terbesar di layar tampil. Batas baik 2,5 detik |
| TBT | Jumlah waktu halaman tidak bisa merespons sentuhan setelah FCP. Batas baik 200 ms |
| Speed Index | Seberapa cepat layar terisi secara keseluruhan |
| CLS | Pergeseran tata letak. Batas baik 0,1 |

## Cara mengukur

Semua angka memakai build produksi yang disajikan server Express (`NODE_ENV=production`, mode demo), bukan server pengembangan. C2-B dijalankan dari salinan build dan servernya sendiri. Kedua versi diukur bergantian, dan urutannya dibalik di tiap putaran.

| Mode | Yang dilakukan | Kegunaan |
| --- | --- | --- |
| Bawaan Lighthouse | Halaman dimuat normal, lalu Lighthouse menghitung perkiraan di 4G lambat dan CPU 4 kali lebih lambat | Dasar target ≥ 90 |
| Ketat (`devtools`) | Jaringan dan CPU sungguh diperlambat selama halaman dimuat | Lebih dekat ke pengalaman pengguna |
| Rekaman utas utama | CPU 4 kali lebih lambat, jaringan normal, 5 putaran | Mencari pekerjaan yang berat |

Lighthouse 13.9.1, Chrome 159, layar 412 × 823 px, profil browser kosong di tiap putaran. Aplikasi berisi dua transaksi contoh dan satu hasil Cekin.

| Sesi di CSV | Waktu | Isi |
| --- | --- | --- |
| `patch` | 23 Des, 21.54 sampai 22.00 | Cekin dan Ramein, 3 pasang per mode, setelah patch performa |
| `final` | 23 Des, 23.14 sampai 23.27 | Tujuh halaman, 3 pasang. Cekin, Ramein, dan landing juga dalam mode ketat |
| `tahap2` | 23 Des 23.59 sampai 24 Des 00.00 | Landing, 3 pasang, setelah optimasi landing |
| **`c3`** | 24 Des, 05.15 sampai 05.28 | **Build akhir.** Tujuh halaman, 3 pasang. Cekin, Ramein, dan landing juga dalam mode ketat |

Tabel di bawah memakai sesi `c3`, kecuali disebut lain. Sesi sebelumnya tetap ada di CSV: di sana Cekin dan Ramein versi C3 mendapat 98 sampai 99 di mode bawaan.

## Cekin dan Ramein

Median dari tiga pasang. Aksesibilitas 100 di semua putaran.

### Bawaan Lighthouse

| Halaman | Versi | Skor tiap putaran | FCP | LCP | TBT | Speed Index | CLS | Terkirim |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cekin | C2-B | 78, 78, 99 | 1,1 dtk | 5,9 dtk | 109 ms | 1,4 dtk | 0,000 | 761 KB |
| Cekin | **C3** | **100, 100, 100** | **0,8 dtk** | **0,8 dtk** | **13 ms** | **0,9 dtk** | **0,000** | **241 KB** |
| Ramein | C2-B | 76, 76, 100 | 1,1 dtk | 6,1 dtk | 145 ms | 1,5 dtk | 0,000 | 814 KB |
| Ramein | **C3** | **100, 100, 100** | **0,8 dtk** | **0,8 dtk** | **11 ms** | **1,0 dtk** | **0,000** | **250 KB** |

Skor C2-B melompat antara 70-an dan 90-an karena teks "sedang dimuat" kadang tampil lebih dulu daripada isi. Bila itu terjadi, Lighthouse memperkirakan LCP di detik ke-6. Di C3, pada mode ini isinya selalu tampil bersama cat pertama.

### Ketat

| Halaman | Versi | Skor tiap putaran | FCP | LCP | TBT | Speed Index | CLS | Terkirim |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cekin | C2-B | 61, 55, 58 | 7,7 dtk | 8,4 dtk | 190 ms | 5,7 dtk | 0,000 | 688 KB |
| Cekin | **C3** | **85, 87, 81** | **2,6 dtk** | **3,8 dtk** | **56 ms** | **2,8 dtk** | **0,000** | **241 KB** |
| Ramein | C2-B | 53, 44, 44 | 4,2 dtk | 9,6 dtk | 610 ms | 7,3 dtk | 0,000 | 779 KB |
| Ramein | **C3** | **83, 79, 78** | **2,7 dtk** | **4,3 dtk** | **117 ms** | **3,5 dtk** | **0,000** | **237 KB** |

Kecepatan laptop turun di tengah sesi ini, dan satu pasangan Cekin (putaran 2) terukur saat kecepatannya berbeda. Dua pasangan lainnya seimbang dan selisihnya searah: 61 menjadi 85, dan 58 menjadi 81.

## Yang diinvestigasi

### 1. JavaScript per halaman

Waktu muat pada mode ketat:

| Halaman | Versi | Berkas JS | Ukuran terkirim | Permintaan terakhir mulai | Selesai diunduh |
| --- | --- | --- | --- | --- | --- |
| Cekin | C2-B | 27 | 632 KB | 3,8 dtk | 6,8 dtk |
| Cekin | **C3** | **16** | **164 KB** | **1,5 dtk** | **3,1 dtk** |
| Ramein | C2-B | 31 | 682 KB | 3,8 dtk | 8,2 dtk |
| Ramein | **C3** | **15** | **171 KB** | **1,5 dtk** | **3,3 dtk** |

JavaScript awal per halaman pada build akhir, gzip, 1 KB = 1.000 byte:

| Halaman | C2-B | C3 | Anggaran | Status |
| --- | --- | --- | --- | --- |
| Cekin | 195 KB | 174 KB | 200 KB | Terpenuhi |
| Ramein | 209 KB | 184 KB | 200 KB | Terpenuhi, sebelumnya lewat |
| Beranda | 195 KB | 176 KB | 200 KB | Terpenuhi |
| Catetin | 204 KB | 174 KB | 200 KB | Terpenuhi, sebelumnya lewat |
| Cilin | 190 KB | 168 KB | 200 KB | Terpenuhi |
| Siapin | 185 KB | 196 KB | 200 KB | Terpenuhi, naik 11 KB karena pengelompokan berkas |
| Landing | 144 KB | 160 KB | 100 KB | **Belum terpenuhi** |

C2-B mengirim semua berkas tanpa kompresi, jadi yang sampai ke HP waktu itu sekitar tiga kali angka di atas.

### 2. Render awal React

Aplikasi dirender di browser, jadi tidak ada tahap *hydration*. Render React memakan sekitar 230 sampai 240 ms pada CPU 4 kali lebih lambat dan tersebar tipis. Komponen termahal adalah tautan router (12 sampai 25 ms), `Ramein` (14 ms), dan `Cekin` (11 ms). Tidak ada satu komponen yang layak dirombak.

### 3. Tugas panjang dan render ulang

Median 5 putaran setelah patch performa, CPU 4 kali lebih lambat, jaringan normal:

| Halaman | Versi | Isi utama tampil | Skrip | Tata letak | Jumlah tugas panjang |
| --- | --- | --- | --- | --- | --- |
| Cekin | C2-B | 1.112 ms | 486 ms | 278 ms | 607 ms |
| Cekin | **C3** | **832 ms** | **422 ms** | **154 ms** | **449 ms** |
| Ramein | C2-B | 1.292 ms | 540 ms | 355 ms | 816 ms |
| Ramein | **C3** | **864 ms** | **404 ms** | **208 ms** | **504 ms** |

Cekin dan Ramein hanya dirender dua kali saat dibuka. Mengetik di Ramein memakan paling lama 32 ms per huruf (C2-B 64 ms), menjawab di Cekin paling lama 88 ms (C2-B 112 ms).

Render ulang yang berlebihan justru ada di landing: seluruh isinya dirender tiga kali sebelum tampil lengkap. Sekarang sekali.

### 4. Efek visual, font, gambar, dan CSS

- **Font berpengaruh.** Lima berkas (60 KB) datang satu per satu, dan tiap kedatangan membuat teks disusun ulang. Sekarang satu berkas (27 KB) yang diminta sejak awal. Lebar hurufnya sama persis.
- **Gradasi sedikit berpengaruh**, dan hanya di kunjungan pertama saat browser menyiapkan kartu grafis: 148 ms di Cekin, 412 ms di landing. Dibiarkan karena tampilannya sudah disetujui.
- **Tidak berpengaruh:** bayangan, garis, sudut membulat, dan ilustrasi SVG. Aplikasi tidak memakai gambar bitmap.

### 5. Pengambilan data dan keadaan memuat

- Cekin dulu menampilkan "Membuka Cekin…" selagi membaca data di HP, padahal pembacaannya hanya beberapa puluh milidetik. Sekarang data dibaca sambil halaman diunduh. Tulisan memuat baru muncul bila prosesnya lebih lama dari 200 ms.
- Bila berkas halaman gagal diunduh, layar tidak lagi kosong. Ada pesan dan tombol Muat ulang.

### 6. Penyebab dominan tiap metrik

| Metrik | Penyebab dominan di C2-B |
| --- | --- |
| LCP | Berkas tanpa kompresi dan unduhan berantai: halaman baru diminta setelah React selesai diunduh |
| Speed Index | Layar kosong selama rantai itu, lalu tulisan memuat |
| TBT | Kode yang dijalankan terlalu dini (zod, format angka) dan teks yang disusun ulang saat font datang |

## Yang diperbaiki

| Perbaikan | Bukti |
| --- | --- |
| Berkas dikompresi saat build, dikirim sesuai kemampuan browser | Cekin 761 KB menjadi 241 KB, Ramein 814 KB menjadi 250 KB |
| Halaman tujuan diunduh bersamaan dengan React | Permintaan terakhir mulai di 1,5 detik, dulu 3,8 detik |
| Berkas kecil dikelompokkan | Ramein dari 31 menjadi 15 berkas JavaScript |
| Pemeriksa skema (zod) dimuat saat ada jawaban yang perlu diperiksa | Tidak lagi ikut di cat pertama. Pemeriksaannya sendiri tidak dikurangi |
| Satu berkas font | 60 KB menjadi 27 KB |
| Data Cekin dibaca sebelum halaman ditampilkan | Tidak ada lagi tulisan memuat yang berkedip |
| Format rupiah dan tanggal disiapkan saat dipakai | Menjalankan berkas bersama turun dari 151 ms menjadi 5 ms di setiap halaman (CPU 4 kali lebih lambat) |

Tidak ada dependensi baru. Paket font lama diganti dengan versi satu berkas dari penerbit yang sama. Keputusannya tercatat di [ADR-020](../ADR.md).

## Landing

Bawaan Lighthouse:

| Halaman | Versi | Skor tiap putaran | FCP | LCP | TBT | Speed Index | CLS | Terkirim |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Landing | C2-B | 96, 91, 98 | 1,1 dtk | 1,1 dtk | 220 ms | 3,0 dtk | 0,000 | 668 KB |
| Landing | **C3** | **98, 97, 95** | **0,8 dtk** | **0,8 dtk** | **185 ms** | **2,3 dtk** | **0,000** | **252 KB** |

Ketat:

| Halaman | Versi | Skor tiap putaran | FCP | LCP | TBT | Speed Index | CLS | Terkirim |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Landing | C2-B | 56, 58, 60 | 6,9 dtk | 6,9 dtk | 218 ms | 5,5 dtk | 0,000 | 550 KB |
| Landing | **C3** | **82, 81, 83** | **3,5 dtk** | **3,5 dtk** | **138 ms** | **3,1 dtk** | **0,000** | **232 KB** |

Optimasi khusus landing: isinya tidak lagi dirender tiga kali, dan bagian di bawah demo ditata setelah hero tampil. Ditambah format angka yang disiapkan saat dipakai, hero tampil di 1,0 detik, dari 1,5 detik (CPU 4 kali lebih lambat).

JavaScript awal landing 160 KB, di atas anggaran 100 KB. React dan router saja sudah 98 KB, jadi anggaran itu baru bisa dicapai bila landing dibuat tanpa React.

## Halaman lain

Bawaan Lighthouse, median 3 pasang:

| Halaman | Skor C2-B | Skor C3 | LCP C2-B | LCP C3 | TBT C2-B | TBT C3 |
| --- | --- | --- | --- | --- | --- | --- |
| Beranda | 100, 100, 100 | 100, 100, 100 | 1,1 dtk | 0,8 dtk | 81 ms | 35 ms |
| Catetin | 100, 99, 78 | 100, 97, 97 | 1,1 dtk | 2,6 dtk | 94 ms | 17 ms |
| Siapin | 99, 100, 99 | 100, 100, 100 | 1,1 dtk | 0,8 dtk | 109 ms | 15 ms |
| Cilin | 100, 79, 99 | 97, 97, 97 | 1,1 dtk | 2,6 dtk | 94 ms | 4 ms |

Catetin dan Cilin kadang mendapat perkiraan LCP 2,6 detik karena gelembung chat terhitung tampil sesudah cat pertama. Akibatnya Cilin 97 di tiap putaran, sementara C2-B bergantian antara 99 sampai 100 dan 79.

## Mengapa mode ketat belum 90

Urutan waktu Cekin di mode ketat: HTML tiba di 0,6 detik, seluruh JavaScript selesai diunduh di 3,1 detik, lalu React butuh hampir satu detik lagi untuk menampilkan isi karena CPU diperlambat 4 kali. Skor 90 butuh isi utama tampil sekitar detik ke-3, padahal di detik itu JavaScript baru selesai diunduh.

Untuk menembusnya, server harus mengirim halaman yang sudah jadi (*prerender* atau *server-side rendering*). Itu mengubah arsitektur yang diputuskan di ADR-013 dan menambah risiko menjelang rilis, jadi tidak dipaksakan di C3.

## Dicoba, lalu tidak dipakai

| Pilihan | Alasan |
| --- | --- |
| Memuat komponen hasil Ramein belakangan | Hanya hemat sekitar 5% ukuran, tetapi menambah titik gagal setelah draf pengguna jadi |
| Middleware `compression` | Dependensi baru, dan mengompres ulang di tiap permintaan |
| Server menyebut berkas tiap halaman di header | Hemat satu putaran jaringan, tetapi server harus menyimpan daftar halaman yang mudah usang |
| Mengelompokkan berkas lebih longgar | Dexie dan zod ikut terunduh di halaman yang tidak memakainya |
| Mengelompokkan berkas per halaman | Hemat 7 KB di landing, tetapi berkasnya naik dari 12 menjadi 28 |
| Menghapus `:has()`, *container query*, atau `text-wrap` | Diduga berat, ternyata bedanya di bawah 10% dan tertelan variasi mesin |

## Batas pengukuran

- **Satu laptop, tiga putaran per sesi**, memakai daya baterai. Kecepatan mesin berubah antar sesi, jadi yang bisa dipegang adalah selisih antarpasangan, bukan angka mutlaknya.
- **Satu sesi dibuang.** Percobaan pukul 00.48 dihentikan karena mode hemat daya Windows membuat kecepatan mesin berubah dua kali lipat.
- **Mode bawaan Lighthouse cenderung optimistis** untuk aplikasi yang dirender di browser. Karena itu mode ketat ikut dilaporkan.
- **Profil browser selalu kosong.** Kunjungan berikutnya lebih cepat karena berkas sudah tersimpan di HP.
- Server lokal memakai HTTP/1.1 tanpa HTTPS. Hosting dengan HTTP/2 akan berbeda.
- Belum ada data INP dari pengguna sungguhan, dan belum diukur di HP fisik.

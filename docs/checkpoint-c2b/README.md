# BANTUIN · C2-B — Buku Warung

[Uji aplikasi lokal](http://localhost:4320/app) · [Bandingkan dua versi](banding.html) · [Galeri 56 gambar](galeri.md) · [Cara uji dan daftar berkas](pengujian.md) · [Lighthouse](lighthouse.csv)

**Rekomendasi · C2-B siap ditinjau dengan catatan performa.** C2-B berhenti di sini untuk review owner. Landing B, 3D, backend, kontrak API, skema dan rumus bisnis tetap di luar perubahan ini.

Branch `develop` · HEAD `bfd8009fb398e11ecde8bc574af2076985dd658e` · 23 Desember 2026. Perubahan tetap lokal bersama hasil checkpoint sebelumnya. Tidak ada commit, push, merge atau deploy.

![C2-A dan C2-B pada viewport 390 px](bukti/umum/perbandingan.webp)

## Perubahan pada aplikasi

| Modul | Hasil dan pertimbangan |
| --- | --- |
| [Catetin](http://localhost:4320/app/catetin) | Enam tujuan ditampilkan dalam dua baris di ponsel, satu baris di layar lebar, serta dua kolom saat teks sangat besar. Seluruh tujuan terlihat tanpa menggeser subtab. Chat menjelaskan tiga langkah. Draf tetap perlu diperiksa dan dikonfirmasi. Jenis transaksi, total, bahan HPP dan rekap Tutup Toko lebih mudah dipindai. |
| [Laporan](http://localhost:4320/app/catetin/laporan) dan [Riwayat](http://localhost:4320/app/catetin/riwayat) | Sampul Buku Warung yang sama dengan Beranda menyatukan laba, pemasukan dan pengeluaran. Laporan memakai indeks tanggal sesuai periode dan tetap dihitung oleh `susunLaporan`. Riwayat merender 40 baris per tahap. Pencarian menjangkau seluruh data. Pembacaan daftar lengkap masih membutuhkan memori sebanding jumlah transaksi. |
| [Cekin](http://localhost:4320/app/cekin) | Langsung mulai menjawab atau isi lewat cerita. Setelah konfirmasi, Cilin memperjelas sisa pertanyaan. Tombol Lihat hasil mengikuti urutan pertanyaan yang benar-benar tersisa. Hasil per area menempatkan label dan alasan di satu baris kartu yang dapat dibuka. Rencana tetap tersedia tanpa menunggu AI. |
| [Ramein](http://localhost:4320/app/ramein) | Nama dan harga didahulukan. Tambahan opsional tetap tersedia. Proses, kesalahan, coba lagi dan hasil salin memiliki umpan balik. Hasil lama bertahan jika pembuatan ulang gagal. Deskripsi, tiga caption, WhatsApp dan kalender dapat dicapai lewat tab atau keyboard. Penyimpanan tetap melalui Simpan ke riwayat. |
| [Siapin](http://localhost:4320/app/siapin) | Jumlah berkas siap, persentase dan tautan ke berkas berikutnya memakai status aktual. Setelah semua siap, tautan mengarah ke Ringkasan Usaha. Ketika belum ada panduan terverifikasi, produksi mengutamakan Ringkasan Usaha. [Contoh checklist](bukti/siapin/akhir-dokumen-390.webp) berasal dari mode pengembangan. |
| [Cilin](http://localhost:4320/app/cilin) | Chat kosong menyediakan empat pintasan. Panel desktop menyesuaikan sapaan dengan modul aktif. Ekspresi berubah mengikuti jawaban, proses dan hasil. Pesan terbaru mendapat satu transisi pendek. Konten utama tetap langsung dapat digunakan. |

Judul, bidang input, sasaran sentuh dan navigasi internal menggunakan token yang sama. Gaya khusus Catetin, Siapin dan Ramein dimuat bersama rute yang membutuhkannya. Komponen yang dipakai demo tetap memiliki gaya bersama. Navigasi bawah lima tab dan indikator geser 250 ms tetap dipertahankan.

## Performa Beranda

Median tiga pengukuran berpasangan per profil. Angka di kiri adalah C2-A dan di kanan C2-B. Satuan waktu milidetik. Semua 24 pemeriksaan aksesibilitas Beranda memperoleh 100.

| Profil | Performa | LCP simulasi | LCP teramati | TBT |
| --- | ---: | ---: | ---: | ---: |
| Sapaan pertama | 93 → 96 | 1.070 → 1.068 | 1.235 → 1.137 | 317 → 207 |
| Kosong setelah sapaan | 95 → 95 | 1.066 → 1.067 | 1.334 → 1.246 | 270 → 247 |
| Dua transaksi | 95 → 96 | 1.067 → 1.068 | 1.360 → 1.353 | 241 → 219 |
| 7.300 transaksi | 92 → 93 | 1.065 → 1.069 | 1.377 → 1.244 | 334 → 320 |

C2-B memuat 205.552 byte JS dan CSS gzip pada Beranda setelah sapaan, bertambah 20 byte. CLS maksimum Beranda akhir 0,00192. Selisih LCP simulasi median berada dalam 4 ms. Variasi antarputaran lebih besar daripada beberapa selisih median. Sampel ini mendukung kesimpulan bahwa performa Beranda terjaga.

**Investigasi skor 77.** Pada sesi awal, gejala muncul lagi pada C2-A dengan skor 79, 74 dan 75 dari enam pengukuran kosong. Teks saran Cilin masuk satu frame setelah tampilan awal. Lighthouse memperkirakan LCP sekitar 5,7 detik meskipun selisih waktu tampil teks di browser hanya 16–17 ms dari FCP. Pemeriksaan awal dua tabel kini membuat saran bisa tampil bersamaan dengan buku jika keduanya kosong. Pada tiga pasangan akhir, LCP teks kosong dan FCP bertepatan pada kedua versi. Gejala tidak muncul lagi di profil kosong C2-B selama pengujian, tetapi jumlah sampel belum cukup untuk memastikan masalah hilang di semua perangkat.

Sesi awal terpisah juga mencatat satu skor 73 pada build antara dengan 7.300 transaksi. Dalam pasangan akhir, C2-A mendapat satu skor 71 pada profil besar. Keduanya menunjukkan perbedaan waktu FCP dan LCP. [Analisis simulator dan variasi mesin](pengujian.md) menjelaskan alasan menggunakan pasangan berurutan. Seluruh hasil termasuk pencilan tetap tersedia di CSV.

## Pemeriksaan per modul

Ketiga pasangan per rute memakai profil dua transaksi dengan hasil Cekin. Waktu dalam milidetik. Perubahan isi dan saat teks terbesar muncul memengaruhi skor, khususnya saat pembukaan langsung melalui URL.

| Rute | Performa | Aksesibilitas | LCP simulasi | LCP teramati | TBT |
| --- | ---: | ---: | ---: | ---: | ---: |
| Catetin | 68 → 95 | 100 → 100 | 6.157 → 1.079 | 1.200 → 944 | 395 → 255 |
| Cekin | 77 → 75 | 100 → 100 | 5.585 → 5.997 | 1.130 → 895 | 300 → 218 |
| Ramein | 72 → 71 | 100 → 100 | 6.306 → 6.175 | 1.250 → 1.134 | 280 → 291 |
| Siapin | 95 → 95 | 100 → 100 | 1.065 → 1.067 | 921 → 761 | 270 → 270 |
| Cilin | 97 → 95 | 100 → 100 | 1.065 → 1.069 | 1.102 → 1.035 | 204 → 226 |

Cekin dan Ramein belum mencapai sasaran performa 90. Median waktu tampil lokal keduanya membaik, tetapi hasil simulasi masih sensitif terhadap kemunculan status memuat sebelum teks utama. LCP simulasi Cekin naik 412 ms sementara waktu teramati turun 235 ms. Pada Ramein, LCP simulasi turun 131 ms sementara TBT bertambah 11 ms. [Cuplikan pemuatan dan analisis](pengujian.md) memperlihatkan perbedaan tersebut. Angka dari tiga pasang pengukuran adalah indikasi awal. Setiap simulasi hanya menguji pembukaan langsung, sementara perpindahan di dalam aplikasi diperiksa lewat Playwright.

Catetin meningkat ke median 95 dengan satu putaran di 74. Cilin turun dua poin ke 95 dengan satu putaran di 76. Siapin tetap 95. Variasi waktu dan indeks mesin antarputaran membatasi kesimpulan tentang besarnya dampak dari perubahan visual.

## Hasil pengujian

| Pemeriksaan | Hasil akhir |
| --- | --- |
| `npm run lint` dan `npm run typecheck` | Lulus |
| `npm test` | 475 tes lulus, terdiri dari 294 shared, 86 API dan 95 web |
| `npm run build` | Build produksi ketiga workspace lulus |
| `npm run e2e -w @bantuin/web` | 34 dari 34 skenario Playwright Chromium lulus |
| [Responsivitas](layar.csv) | 19 tampilan × 9 lebar dari 320 hingga 1920 px × 2 ukuran teks. Nol overflow horizontal. Kotak tombol, tautan dan summary yang diukur pada skala normal memenuhi 44 × 44 px. |
| [Aksesibilitas](aksesibilitas.csv) | 32 pemeriksaan axe tanpa pelanggaran terdeteksi. Fokus, Escape, Enter, tombol panah, sentuhan, inset bawah dan reduced motion diuji terpisah. |

## Hal yang perlu ditinjau owner

1. Tinjau [menu Catetin dan empat tab Ramein](banding.html) di ponsel. Susunan dua baris memakai ruang vertikal lebih banyak agar seluruh pilihan langsung terlihat.
2. Tentukan apakah selisih skor modul dapat diterima. Prioritas verifikasi berikutnya adalah menelusuri waktu pembacaan Cekin dan biaya layout rencana, lalu membandingkan pemuatan CSS dan formulir Ramein lewat jaringan seluler pada Android. Pertahankan pesan pemuatan selama pengujian. Pengujian lokal belum mencakup Android fisik kelas menengah ke bawah, pembaca layar, IME perangkat, INP lapangan atau layanan AI langsung.
3. Basis pengetahuan Siapin menunggu verifikasi tim sebelum daftar berkas dapat terlihat di produksi. Tidak ada persyaratan baru yang ditambahkan.
4. Persetujuan owner atas C2-B diperlukan sebelum memulai C3. Tidak ada perubahan pada desain landing dalam checkpoint ini.

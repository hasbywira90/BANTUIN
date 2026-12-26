# BANTUIN · C2-A · Buku Warung

[Buka Beranda lokal](http://localhost:4320/app) · [Metode dan berkas yang berubah](pengujian.md) · [Pengukuran Lighthouse](lighthouse.csv) · [Profil IndexedDB](profil.csv) · [Tata letak](layar.csv) · [Interaksi](interaksi.csv)

**Status untuk owner** — siap ditinjau dengan catatan waktu tampil. C2-B dan landing C3 menunggu persetujuan. Di localhost, pengguna baru tetap melewati sapaan. Angka pada tangkapan layar berasal dari profil uji terpisah. Membuka aplikasi tidak akan mengisikan data uji ke perangkat pengguna.

[![Sebelum dan sesudah di 390 × 844 px dengan dua transaksi dan rencana aktif.](bukti/beranda/perbandingan.webp)](bukti/beranda/perbandingan.webp)

## Perubahan yang bisa dicoba

- Buku Warung mengelompokkan laba atau rugi, pemasukan, pengeluaran dan tautan laporan. **Catat transaksi** dan **Tutup toko** bisa dijangkau tanpa menggulir pada sampel 320 × 568 dengan teks normal. Setelah toko ditutup, pintasan berubah menjadi **Lihat rekap**.
- **Rencana minggu ini** menampilkan jumlah langkah dari rencana Cekin. Enter, Spasi atau ketukan membuka daftar. Langkah otomatis terkunci, centang manual disimpan. Pada contoh uji, setelah menandai tugas konten, saran Cilin beralih dari Ramein ke Siapin. Pengguna tetap bisa membuka rencana lengkap, mengulang pemeriksaan dan melihat empat area kondisi usaha.
- Cilin mendampingi dengan satu saran singkat yang mengikuti tugas dari katalog. Saat belum ada hasil Cekin, ajakannya membuka Cekin. Setelah langkah selesai, Cilin mengajak mencatat penjualan. Ikon Cilin, empat pintasan modul, lima tab dengan indikator geser serta panel desktop tetap tersedia.
- Saat data belum tersedia, kerangka buku menampilkan status memuat. Kegagalan baca memberi jalan untuk memuat ulang. Minggu tanpa transaksi usaha memiliki pesan tersendiri. Tidak ada angka atau progres contoh di kode produksi.

## Bukti visual

| Profil          | Sebelum                                                                                                                                                                         | Sesudah                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Terisi          | [320 px](bukti/beranda/awal-isi-320.webp) · [390 px](bukti/beranda/awal-isi-390.webp) · [430 px](bukti/beranda/awal-isi-430.webp) · [1440 px](bukti/beranda/awal-isi-1440.webp) | [320 px](bukti/beranda/akhir-isi-320.webp) · [390 px](bukti/beranda/akhir-isi-390.webp) · [430 px](bukti/beranda/akhir-isi-430.webp) · [1440 px](bukti/beranda/akhir-isi-1440.webp) |
| 7.300 transaksi | [320 px](bukti/beranda/awal-besar-320.webp) · [390 px](bukti/beranda/awal-besar-390.webp) · [1440 px](bukti/beranda/awal-besar-1440.webp)                                       | [320 px](bukti/beranda/akhir-besar-320.webp) · [390 px](bukti/beranda/akhir-besar-390.webp) · [1440 px](bukti/beranda/akhir-besar-1440.webp)                                        |
| Pengguna baru   | [390 px](bukti/beranda/awal-baru-390.webp)                                                                                                                                      | [390 px](bukti/beranda/akhir-baru-390.webp)                                                                                                                                         |
| Tanpa transaksi | [390 px](bukti/beranda/awal-kosong-390.webp)                                                                                                                                    | [390 px](bukti/beranda/akhir-kosong-390.webp)                                                                                                                                       |

[Memuat](bukti/beranda/akhir-memuat-390.webp) · [Gagal baca](bukti/beranda/akhir-galat-390.webp) · [Rugi](bukti/beranda/akhir-rugi-390.webp) · [Tanpa Cekin](bukti/beranda/akhir-tanpacekin-390.webp) · [Rencana terbuka](bukti/beranda/akhir-isi-390-rencana.webp) · [Semua langkah selesai](bukti/beranda/akhir-selesai-390.webp) · [Teks 200%](bukti/beranda/akhir-isi-320-zoom.webp)

## Performa

Acuan historis Checkpoint B untuk sapaan adalah 97/100. C1 mencatat 79/96 pada Beranda dengan transaksi. Tabel ini membandingkan dua build aplikasi dengan profil yang sama, termasuk IndexedDB dan pemeriksaan Cekin. Setiap angka adalah median tiga putaran baru. Waktu dalam milidetik.

| Kondisi                   | Performa | Aksesibilitas |  LCP simulasi |  LCP teramati |       TBT |
| ------------------------- | -------: | ------------: | ------------: | ------------: | --------: |
| Sapaan awal               |  93 → 97 |     100 → 100 | 1.065 → 1.065 |   1.288 → 980 | 295 → 194 |
| Beranda kosong            |  93 → 97 |     100 → 100 | 1.064 → 1.064 |     961 → 984 | 282 → 153 |
| 2 transaksi dan Cekin     |  73 → 96 |      96 → 100 | 5.990 → 1.064 | 1.073 → 1.057 | 269 → 225 |
| 7.300 transaksi dan Cekin |  77 → 97 |      96 → 100 | 5.944 → 1.067 |   1.157 → 923 | 360 → 196 |

**Beranda berisi data.** Pada enam putaran akhir, nominal laba menjadi elemen LCP dan tampil pada pengecatan konten pertama. Di versi awal, elemen LCP adalah teks saran Cilin. Pada profil besar, [pengamatan DOM dengan CPU 4×](profil.csv) mencatat nominal pada median 809 ms, sebelumnya 1.283 ms. Indeks tanggal membaca 60 entri untuk minggu ini, kemudian aplikasi memeriksa ulang rentang dan membaca seluruh riwayat untuk progres serta cadangan. Halaman terisi memuat 205.532 B JS dan CSS gzip, berkurang 630 B. Sapaan memuat tambahan 2.764 B.

**Catatan regresi dan batas pengukuran.** FCP teramati pada profil terisi mundur dari 507 ke 1.057 ms, dan pada profil besar dari 490 ke 923 ms. Sebelumnya kerangka navigasi dapat muncul lebih dulu selama isi Beranda masih kosong. Pada uji CPU 4× dengan riwayat besar, saran Cilin muncul pada median 1.641 ms, sebelumnya 1.283 ms. Saran kini menunggu fakta progres sebelum muncul sehingga pengguna langsung mendapat tautan yang sesuai. Pengingat dan saran masih perlu pembacaan lintas minggu. Tahap optimasi berikutnya dapat mengukur pemisahan pembacaan fakta dari pengingat sambil memverifikasi hasil yang sama untuk riwayat lama.

**Beranda kosong.** Skor akhir 99, 77, dan 97. Pada putaran kedua, LCP simulasi 5.671 ms meskipun LCP teramati 984 ms, hanya 16 ms setelah FCP. Median LCP teramati naik 23 ms. Perlu uji ulang di Android untuk menilai dampaknya. CLS tertinggi pada 12 pengukuran akhir di bawah 0,001. TBT median profil dua transaksi masih 225 ms. Belum ada pengukuran INP lapangan.

## Pemeriksaan alur

- Playwright Chromium memeriksa 320, 360, 390, 430, 768, 1024, 1280, 1440 dan 1920 px. Semua 44 tampilan akhir bebas luapan horizontal dan elemen melebihi lebar wadah di area utama. Pemeriksaan meliputi empat kondisi di sembilan ukuran, ditambah rugi, riwayat lama, rencana selesai dan tanpa Cekin pada 320 dan 390 px.
- Rencana terbuka diuji pada 24 tampilan dan teks 200% pada 28 tampilan. Tidak ada luapan pada sampel tersebut. Label navigasi Checkpoint B membungkus pada pembesaran 200% di 320 px. Tautan, tombol, ringkasan dan label kotak centang yang terlihat di area utama mencapai 44 × 44 px.
- Pada 320, 390 dan 1440 px, pintasan ke Ramein, Catetin, Tutup Toko, laporan, ulang Cekin dan pengaturan bisa dibuka lalu kembali. Enter dan Spasi membuka rencana serta mengubah centang. Setelah refresh, centang manual tersimpan. Indikator progres dan navigasi mobile memakai 250 ms, menjadi 0 ms saat gerak dikurangi.
- Axe tidak menemukan pelanggaran WCAG A/AA yang diuji pada sembilan kondisi dan tiga pemeriksaan tambahan dengan rencana terbuka. Simulasi koneksi IndexedDB tertunda atau gagal dapat dipulihkan lewat muat ulang. Dua transaksi uji tetap menghasilkan Rp70.000. Cadangan yang diunduh memuat 7.300 transaksi dan pengingat tidak muncul lagi setelah refresh.
- Uji lokal tidak mencakup pembaca layar, perangkat fisik atau semua kombinasi data pengguna.

| Pemeriksaan proyek                     | Hasil                                                        |
| -------------------------------------- | ------------------------------------------------------------ |
| `npm run lint` dan `npm run typecheck` | Lulus                                                        |
| `npm test`                             | 471 lulus, terdiri dari shared 294, API 86, web 91           |
| `npm run e2e -w @bantuin/web`          | 33 lulus di Chromium, termasuk 2 skenario baru untuk Beranda |
| `npm run build`                        | Lulus, termasuk PWA                                          |
| `git diff --check`                     | Lulus                                                        |

**Menunggu tinjauan C2-A.** Mohon tinjau posisi ringkasan dan pintasan, keterbacaan progres serta porsi saran Cilin. Belum ada commit, push, merge atau deploy.

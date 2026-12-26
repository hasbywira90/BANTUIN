# C1 · Catatan pengujian

[Perbandingan visual](README.md) · [36 tampilan](layar.csv) · [Interaksi](interaksi.csv) · [18 pengukuran Lighthouse](lighthouse.csv)

Diuji pada 23 Desember 2026 di Windows, branch `develop`, HEAD `bfd8009fb398e11ecde8bc574af2076985dd658e`. Versi awal memakai hasil lokal Checkpoint B, termasuk perubahan yang belum di-commit. Working tree tetap memuat pekerjaan A dan B. C1 hanya menambah direktori ini serta entri peta di [SDD bagian 4](../SDD.md#4-struktur-repositori). Tidak ada commit, push, merge atau deploy.

## Hasil dan batas perbandingan

Acuan [Checkpoint B](../checkpoint-b/performa.md) adalah performa landing 99 dan layar **sapaan** `/app` 97, dengan aksesibilitas 100 pada keduanya. Pengukuran tambahan berikut memakai Beranda setelah sapaan. Angka pada setiap kolom adalah median tiga pengukuran baru.

| Tampilan                 | Performa | Aksesibilitas | LCP simulasi | LCP teramati |     CLS |   TBT | JS + CSS gzip |
| ------------------------ | -------: | ------------: | -----------: | -----------: | ------: | ----: | ------------: |
| Landing awal             |       99 |           100 |     1.059 ms |       615 ms | 0,00036 | 76 ms |     208.121 B |
| Landing A                |      100 |           100 |     1.059 ms |       448 ms | 0,02403 | 56 ms |     211.298 B |
| Landing B                |      100 |           100 |     1.059 ms |       529 ms | 0,00155 | 48 ms |     211.837 B |
| Beranda awal berisi data |       79 |            96 |     5.912 ms |       560 ms | 0,00007 | 53 ms |     206.162 B |
| Beranda A dengan contoh  |      100 |           100 |     1.058 ms |       508 ms | 0,00008 | 25 ms |     166.364 B |
| Beranda B dengan contoh  |      100 |           100 |     1.058 ms |       387 ms | 0,00008 | 19 ms |     166.707 B |

**Landing.** Skor awal 99–100, A 99–100, B 98–100. Pada putaran ketiga B, TBT mencapai 159 ms. Lighthouse menandai pergeseran area `#demo` pada dua putaran A. Besar pergeseran masih di bawah 0,1. Catatan untuk integrasi adalah memeriksa tinggi hero saat font dan demo selesai dimuat. Data ini belum cukup untuk mengaitkan variasi skor dengan animasi. A memuat 539 B kode terkompresi lebih sedikit daripada B. Kedua build menambah tiga permintaan JS/CSS dibanding awal. Perhitungan mencakup pembagian berkas oleh Vite dan impor bersama. Tidak ada dependensi baru.

**Beranda.** Pada versi awal, elemen LCP di ketiga pengukuran adalah teks saran Cilin (`.saran-gelembung`). Tampilan ini membaca IndexedDB dan menampilkan rencana serta komponen bersyarat. Lighthouse memperkirakan LCP 5,912 detik pada simulasi seluler, jauh di atas target 2,5 detik. Pengamatan langsung pada mesin uji berkisar 493–631 ms. Selisih antara simulasi dan pengamatan perlu ditelusuri dengan profil jaringan dan waktu munculnya saran pada perangkat nyata. Data ini belum mengisolasi penyebabnya.

Beranda A dan B menghitung untung dan progres dari contoh di memori. Keduanya tidak memuat seluruh alur sapaan, kueri langsung dan panel kondisi. Elemen LCP berganti menjadi laba pada A dan judul ajakan pada B. Selisih JS/CSS A dan B hanya 343 B. **Skor contoh tidak membuktikan peningkatan kecepatan Beranda aplikasi.** Setelah persetujuan, uji ulang dengan alur data lengkap dan pisahkan hasil sapaan, Beranda kosong dan Beranda berisi data.

**Aksesibilitas.** Lighthouse pada versi awal mendeteksi `definition-list` di [Beranda.tsx](../../apps/web/src/routes/beranda/Beranda.tsx). Tautan “Lihat laporan” berada di dalam kelompok `div` pada `dl.statistik-minggu`. Di kedua opsi, tautan ditempatkan di luar daftar definisi. Versi awal masih perlu diperbaiki saat integrasi.

### Kondisi pengukuran

- Lighthouse 13.9.1, Chrome headless 159, emulasi mobile 412 × 823, DPR 1,75. Simulasi RTT 150 ms, 1.638,4 Kbit/detik dan CPU 4×. Tiga putaran berurutan dengan urutan awal/A/B, A/B/awal, B/awal/A untuk tiap rute. Profil Chrome baru setiap kali. Ketiganya memakai hasil Vite dengan server lokal mode demo.
- Landing dibuka dari profil kosong. Untuk `/app`, Playwright menyiapkan profil terisolasi melalui Cekin dan konfirmasi dua transaksi demo. Data contoh di IndexedDB dan penyimpanan lokal disalin sesuai origin sebelum tiap pengukuran, dengan penghapusan penyimpanan Lighthouse dimatikan untuk rute itu. Kedua prototipe menyajikan contoh ekuivalen langsung dari data demo proyek.
- LCP teramati berasal dari rekaman langsung di mesin uji. LCP simulasi memakai model jaringan dan CPU Lighthouse. Kolom gzip menjumlahkan ukuran setiap berkas JS dan CSS yang diminta selama audit setelah dikompresi lokal dengan `gzipSync`. Kolom transfer di CSV memuat total transfer yang dilaporkan Lighthouse, termasuk aset lain.
- Pengujian laboratorium belum mencakup INP lapangan, pembaca layar, Safari atau Android fisik. Tiga putaran berguna untuk memilih arah. Angka ini belum menjadi jaminan performa produksi.

## Pemeriksaan browser

- Playwright 1.66.1 dengan Chromium menguji kedua opsi pada 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900 dan 1920 × 1080. Sebanyak 36 dari 36 tampilan bebas luapan horizontal halaman. Pemeriksaan isi Beranda dan hero tidak mendapati elemen HTML meluap atau tautan, tombol dan ringkasan terlihat di bawah 44 × 44 px. Posisi Y pada [CSV](layar.csv) dihitung dari tepi atas layar. Pada desktop, kolom navigasi merujuk ke rel kiri.
- Pada 320 px dengan pengurangan gerak dan 390 px dengan gerak biasa, axe tidak menemukan pelanggaran WCAG A/AA yang diuji di area kedua prototipe. Teks 200% tidak menimbulkan luapan horizontal pada sampel tersebut. Enter dan Spasi membuka serta menutup rencana. Ketukan membuka Ramein, lalu Back mengembalikan tab Beranda. Pintasan pencatatan, laporan dan tutup toko membuka rute masing-masing pada 320 px.
- Transisi indikator navigasi berlangsung 250 ms, atau 0 ms saat gerak dikurangi. Lenis hanya aktif di landing saat gerak diizinkan. Tautan kedua A mengarah ke cara kerja. Pada B, memilih Cekin lalu menekan **Coba hitung** memindahkan pilihan dan fokus ke Catetin. Konfirmasi demo menghasilkan Rp70.000 pada empat pengujian, tanpa panggilan AI. **Coba BANTUIN** membuka Beranda tiap opsi.
- Galeri lokal diuji pada 320, 390, 768, 1024, 1280 dan 1440 px. Kedua tampilan dan empat pilihan ukuran gambar termuat beserta tautan versi awal. Axe pada galeri 320 dan 1440 px tidak menemukan pelanggaran yang diuji.

## Verifikasi proyek

| Perintah                                                             | Hasil                                           |
| -------------------------------------------------------------------- | ----------------------------------------------- |
| `npm run lint`                                                       | Lulus                                           |
| `npm run typecheck`                                                  | Lulus di tiga workspace                         |
| `node_modules/.bin/tsc --noEmit -p docs/checkpoint-c1/tsconfig.json` | Lulus untuk prototipe                           |
| `npm test`                                                           | 467 lulus, meliputi shared 294, API 86, web 87  |
| `npm run e2e -w @bantuin/web`                                        | 31 lulus di Chromium pada aplikasi Checkpoint B |
| `npm run build`                                                      | Lulus, termasuk PWA                             |
| `node docs/checkpoint-c1/umum/pratinjau.mjs --build`                 | Kedua build pratinjau berhasil                  |

## Membuka kembali pratinjau

Dari akar repositori dengan dependensi terpasang, jalankan perintah berikut jika server lokal sudah berhenti.

```sh
npm run build
node docs/checkpoint-c1/umum/pratinjau.mjs
```

Buka [galeri](http://localhost:4322/), [A](http://localhost:4323/) atau [B](http://localhost:4324/). Masing-masing opsi juga menyediakan `/app`. Pratinjau hanya mendengarkan pada loopback dan menjalankan mode demo. Gunakan data contoh. Modul lain tetap memiliki penyimpanan lokal masing-masing sesuai port.

### Berkas C1

- [beranda/](beranda/) memuat `a.tsx`, `a.css`, `b.tsx`, `b.css`, `bagian.tsx`, `beranda.css`, `contoh.ts`.
- [landing/](landing/) memuat `a.tsx`, `a.css`, `b.tsx`, `b.css`, `bersama.tsx`, `hero.css`, `Teras.tsx`.
- [umum/](umum/) memuat `Lapak.tsx`, `tinjau.html` dan `pratinjau.mjs`. Skrip hanya mengganti impor Beranda dan Hero pada build terpisah di `test-results/checkpoint-c1/dist`. Proyek utama tidak mengimpor berkas C1.
- [tsconfig.json](tsconfig.json), [README.md](README.md), laporan ini, tiga CSV dan [27 tangkapan serta perbandingan](bukti/) melengkapi bahan tinjauan. Peta folder tercantum di [SDD](../SDD.md).

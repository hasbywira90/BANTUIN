# Cara menguji Checkpoint B

[Ringkasan dan gambar](README.md) · [Performa dan profil](performa.md) · [Matriks layar](layar.csv) · [Sebelum dan sesudah](perbandingan.csv)

## Lingkungan

Pengujian lokal 23 Desember 2026 memakai Windows, Node 24.13, npm 11.6.2 dan build produksi Vite. Express menyajikan aplikasi dengan `DEMO_MODE=true`. Tidak ada data pengguna atau permintaan AI live. Pengukuran menggunakan profil browser sementara. Pengujian intersepsi memblokir service worker di konteks browser supaya kegagalan jaringan bisa dipicu dengan pasti.

Jalankan dari akar repo, dengan port 4319 bebas untuk server Playwright.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run e2e -w @bantuin/web
```

| Pemeriksaan | Hasil |
| --- | --- |
| ESLint dan TypeScript | Lulus, termasuk ketiga workspace untuk typecheck |
| Vitest | 467/467 dalam 58 berkas. Shared 294, API 86, web 87 |
| Build | Lulus, termasuk pembuatan service worker |
| Playwright | 31/31. Chromium dengan profil Pixel 7 serta skenario desktop. Server membangun ulang aplikasi |
| Regresi baru | 7 skenario untuk demo, angka, HPP, Ramein, navigasi, keyboard dan teks besar |

Seluruh 24 skenario lama tetap dijalankan, termasuk konfirmasi dan simpan transaksi, laporan, Tutup Toko, Promo Aman, mode luring, Cekin → Catetin, salin konten Ramein, ringkasan Siapin, panel Cilin serta Lenis di landing. Pada pengembangan uji, persiapan data nominal sempat ikut memakai kuota AI demo dan menyebabkan uji Promo Aman gagal. Persiapan kini memakai tiga transaksi manual. Batas API dan uji lama tetap berlaku.

## Tata letak dan data

| Browser | Ukuran dalam piksel CSS | Layar awal | Subtab Catetin seluruhnya tampak |
| --- | --- | --- | --- |
| Chromium | 320×568, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 | 135/135 tanpa luapan dokumen | 54/54 pilihan aktif |
| WebKit | 320×568, 390×844, 1024×768 | 45/45 tanpa luapan dokumen | 18/18 pilihan aktif |

Setiap ukuran mencakup landing, sapaan, Beranda, enam layar Catetin, Cekin, Ramein, Siapin, Ringkasan Usaha, Cilin dan Pengaturan. Ukur `scrollWidth - clientWidth` pada elemen dokumen. Daftar tab dan contoh pesan tetap boleh bergulir di dalam wadah. Untuk subtab bandingkan tepi tautan aktif dengan tepi menu, toleransi satu piksel. Uji di luar matriks juga memeriksa isi kartu karena dokumen bisa tetap muat ketika angka terpotong.

- **Demo.** Buka [Jalan Cilin](http://localhost:4320/#demo), gulir ke contoh pertama, periksa titik tengahnya, lalu gunakan sentuhan atau klik. Pindah demo dengan panah kanan. Catetin menghasilkan Rp70.000 sesudah konfirmasi, Cekin empat area, Ramein tiga tombol Salin, dan Siapin 20% setelah satu centang. Pada [81 keadaan](demo.csv) tidak ada tumpang tindih panel atau luapan halaman. Pusat 36/36 tombol contoh awal terjangkau dan tak ada akses ke `/api/ai`.
- **Nominal.** Masukkan 20 es teh × Rp5.000, gula Rp30.000 sebagai pengeluaran, dan 100 paket × Rp100.000 lewat formulir manual. Periksa masuk Rp10.100.000, keluar Rp30.000 dan untung Rp10.070.000. Di Beranda dan Tutup toko, setiap angka harus muat di dalam elemen, daftar dan kartu. Periksa pula batas antarangka.
- **HPP.** Buka [tautan langsung](http://localhost:4320/app/catetin/hpp). Isi Es teh dan hasil 20, pilih Lanjut. Coba satuan panjang seperti bungkus. Pada 320 px, lebar dokumen berubah dari 348 menjadi 320 px dan tinggi kedua pemilih dari 25 menjadi 44 px. Pilih Catat, lalu Back. Tab HPP kembali terlihat. Saat Catat kosong, posisi gulir awal kembali ke 0.
- **Kegagalan Ramein.** Putuskan unduhan `Ramein-*.js` satu kali dari sapaan. Pada 320, 390 dan 1440 px, alert dan tombol Muat ulang mengembalikan formulir. Uji terpisah menunda lalu memutus unduhan, memeriksa alert sampai sekitar detik ketujuh dan membuka Catetin. Pada tautan langsung ke modul serta `/app/ramein/produk/id-uji`, tunda unduhan 1,3 detik, lalu putus sekali. [Status memuat](bukti/ramein/memuat.webp) diikuti alert. Muat ulang membuka formulir atau riwayat kosong sesuai rute. Ke Beranda kembali ke sapaan pada profil baru. Kegagalan berulang karena jaringan tetap mati masih memerlukan pemulihan koneksi.

## Navigasi dan aksesibilitas

[Rekaman interaksi](bukti/umum/navigasi.webm) · [Posisi per bingkai](geser.csv) · [Ukuran dan riwayat](navigasi.csv)

- Beranda → Siapin → Back → Forward → Cilin → Ramein → Catetin → refresh. Uji tautan langsung Laporan dan Ringkasan Usaha, lalu buka Cekin dan Pengaturan. URL dan `aria-current` menentukan pilihan. Di bawah 1024 px, rute di luar lima tab tidak menandai tab lain. Pada 1024 px ke atas, rel juga berisi Pengaturan.
- Pada 390 px, pusat pil bergerak dari x 39 ke 273. Daftar dan kotak tiap tab tetap. Di Chromium, `PerformanceObserver` tidak menangkap pergeseran yang bersumber dari navigasi. Target terkecil 64 × 56 px. Dengan gerak dikurangi, durasi 0 ms dan pengukuran pertama setelah pindah sudah di x 273. Mode tanpa dukungan `:has()` atau `cqw` mempertahankan indikator statis.
- Dengan mouse, hover di Catetin mengubah warna ikon sementara Beranda tetap aktif. Sentuhan menekan ikon dan label ke skala 0,94, lalu kembali saat dilepas atau dibatalkan. Saat gerak dikurangi, garis bawah tetap tampak tanpa perubahan skala. Tab dan Enter memindahkan fokus dan membuka Ramein. [Fokus](bukti/umum/fokus.webp) dan [warna kontras](bukti/umum/kontras.webp) diperiksa. Axe tidak menemukan pelanggaran di sampel Catetin Chromium 320, 390 dan 1280 px serta WebKit 390 px.
- Uji papan ketik memakai dua simulasi. Pertama, kurangi tinggi `visualViewport` saja. Kedua, ubah ukuran viewport. Tinggi tersisa 275, 380, 420 dan 480 px untuk lebar 320, 360, 390 dan 430 px. Di [320 × 275](bukti/umum/keyboard-320.webp) batas bawah kolom y 207, sedangkan tab mulai y 219. Uji E2E memastikan isi dan fokus bertahan saat tinggi kembali ke 568 px.
- [Inset bawah 34 px](bukti/umum/aman.webp), [layar pendek dengan inset](bukti/umum/pendek.webp) dan [teks akar 200%](bukti/umum/besar.webp) diuji terpisah. Pada 320 px dengan teks 200% dan inset 34 px sekaligus, semua tautan masih berada di atas area aman. Label panjang dapat terpecah ke dua baris.

## Batas pengujian

WebKit di Windows mengalihkan permintaan aset HTTP lokal ke HTTPS saat memakai kebijakan keamanan server produksi. Pengujian WebKit memakai Vite preview dari hasil build yang sama. Kebijakan server tetap utuh. Uji ini mencakup tampilan dan navigasi WebKit, dengan integrasi API diuji di Chromium. Peringatan WebKit terkait jalur SVG awan dari audit A masih ada. Belum ada uji langsung dengan Android kelas bawah, Safari iOS, papan ketik fisik ponsel, TalkBack atau VoiceOver.

Hasil axe bergantung pada layar dan waktu pemuatan. Uji landing bawaan memeriksa dampak serius atau kritis. Temuan A pada nama aksesibel tombol panorama setelah konten lazy tampil, fokus dialog, toast, lencana Cekin dan validasi Ramein tetap perlu ditangani terpisah.

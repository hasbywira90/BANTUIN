# BANTUIN · Checkpoint A

**Rekomendasi untuk owner** — pertahankan lima tab dan lanjutkan penanda geser ke B setelah persetujuan. Dahulukan keterbacaan uang, demo ponsel dan pemulihan dari galat. Prototipe masih melewati anggaran waktu muat pada pengujian mobile.

[Bandingkan navigasi di localhost](http://localhost:4321/tinjau) · [Aplikasi saat ini](http://localhost:4320/app) · [Landing saat ini](http://localhost:4320/) · [Sketsa dan arah desain](arah-desain.md) · [QA dan cara menjalankan](pengujian.md)

## 1. Posisi pekerjaan

Pada 23 Desember 2026, `git pull --ff-only origin develop` melaporkan branch sudah mutakhir. Branch `develop` sama dengan `origin/develop` pada `bfd8009fb398e11ecde8bc574af2076985dd658e`. Working tree awal bersih. Sesudah audit ada perubahan lokal di `docs/SDD.md` dan berkas baru di `docs/checkpoint-a/`. Tidak ada commit, push, merge atau deploy.

## 2. Temuan yang dapat diulang

Gambar berikut berasal dari build saat ini dalam mode demo. Setiap gambar bisa dibuka untuk melihat ukuran aslinya.

| Demo di 390 px | Beranda di 320 px | Tutup toko di 320 px |
| --- | --- | --- |
| [![Pesan Cilin dan hasil bertumpuk](bukti/landing/tab0-390.webp)](bukti/landing/tab0-390.webp) | [![Pengeluaran terpotong di kanan](bukti/beranda/beranda-besar-320.webp)](bukti/beranda/beranda-besar-320.webp) | [![Nominal pemasukan dan pengeluaran bertabrakan](bukti/catetin/ringkas-besar.webp)](bukti/catetin/ringkas-besar.webp) |

P1 berarti tugas utama, keterbacaan nominal atau akses ke konten terganggu. P2 berarti ada hambatan dengan cara lain untuk melanjutkan. P3 menyangkut konsistensi dan detail visual. Lokasi kode relatif terhadap [apps/web/src](../../apps/web/src/). Kolom terakhir merupakan usulan perbaikan.

| Prioritas dan bukti | Reproduksi dan dampak teramati | Lokasi dan usulan |
| --- | --- | --- |
| **P1 · Demo** [Catetin](bukti/landing/tab0-320.webp), [Cekin](bukti/landing/tab1-390.webp), [Ramein](bukti/landing/tab2-390.webp), [Siapin](bukti/landing/tab3-390.webp), [WebKit](bukti/landing/webkit.png) | Buka `/#demo`, ganti empat pilihan pada 320–430 px. Tinggi chat 0 px pada 16 dari 16 kombinasi. Pesan menimpa hasil dan titik uji di tengah chip pertama tidak mengenai tombol. Sebagian area Catetin masih bisa diklik. Di [768 px](bukti/landing/tab0-768.webp) chat setinggi 440 px dan pilihan terjangkau. | `components/landing/landing.css` bagian `.demo-isi` dan `.demo-chat` sekitar 498–535. Batasi `contain: size` ke dua kolom. Pada ponsel biarkan chat, draf, konfirmasi dan hasil mengikuti tinggi isi. |
| **P1 · Uang** [Beranda](bukti/beranda/beranda-besar-320.webp), [rekap biasa](bukti/catetin/ringkas.webp), [rekap panjang](bukti/catetin/ringkas-besar.webp) | Simpan contoh es teh dan gula. Tambah transaksi manual 100 × Rp100.000. Pada 320 px hero menyembunyikan 29 px isi dan digit Rp30.000 hilang. Tiga kolom Tutup toko bertabrakan. Luapan seluruh halaman hanya 1 px pada rekap panjang. | `components/beranda/beranda.css` bagian `.beranda-hero` dan `.statistik-minggu`, `components/catetin/catetin.css` bagian `.ringkas-hari`, `styles/base.css` bagian `.uang`. Susun label dan nominal per baris bila sempit. Jaga semua digit tetap utuh. |
| **P1 · HPP** [Langkah Bahan](bukti/catetin/bahanHpp-320.webp), [pemilih satuan](bukti/catetin/satuan.webp) | Di `/app/catetin/hpp` isi Es teh, hasil 20, lalu Lanjut. Pada 320 px lebar dokumen 348 px. Pemilih satuan tampil jauh lebih pendek dari kolom angka. | `routes/catetin/Hpp.tsx` sekitar 240 dan 265, `components/catetin/catetin.css` sekitar 258–273. Uji `min-inline-size: 0` pada fieldset, kolom `minmax(0, 1fr)`, dan susun satuan di bawah saat perlu. Gunakan tinggi `--sentuh`. |
| **P1 · Rute gagal dimuat** [Saat menunggu](bukti/umum/tunggu.webp), [setelah gagal](bukti/umum/galat-3.webp) | Dari sapaan, tunda unduhan `Ramein-*.js` selama 1,6 detik lalu gagalkan sekali. Pada sekitar detik ke-7, URL dan tab Ramein aktif, `main` kosong, tanpa alert atau tombol Muat ulang. Catetin tetap dapat dibuka. Ini kegagalan jaringan yang disimulasikan. | `app/router.tsx`, `app/GalatRute.tsx` dan `app/Shell.tsx`. Telusuri kegagalan impor lazy pada batas galat induk, beri status menunggu dan jalur coba lagi. Konfirmasi penyebab dengan uji pemutusan unduhan. |
| **P1 · Pembesaran teks** [Saat ini](bukti/umum/besar.webp), [prototipe](bukti/umum/usulan-besar.webp) | Pada 320 px dengan ukuran font akar 200%, Beranda memakai 98 px dan Cilin keluar layar. Lebar dokumen sendiri tidak bertambah. | `components/umum/umum.css` sekitar 424–511. Lima kolom yang bisa menyusut dan ruang dua baris untuk label besar. Uji kembali keterbacaan pecahan kata. |
| **P2 · Orientasi** [HPP 320](bukti/catetin/hpp-320.webp), [HPP 1024](bukti/catetin/hpp-1024.webp), [Catat 320](bukti/catetin/catetin-320.webp) | Buka langsung HPP di 320 px. Tab aktif ada di x 482–542 sedangkan area tampak hanya x 16–304. Di Catat kosong, `scrollY` sudah 170 px dan judul di atas layar. | `routes/catetin/Catetin.tsx`, `app/shell.css` bagian `.tab-modul` dan `routes/catetin/CatatChat.tsx` baris 61. Geser wadah tab ke pilihan, batasi gulir pesan ke pembaruan obrolan. |
| **P2 · Umpan balik** [Sukses](bukti/catetin/success.webp), [galat](bukti/catetin/error.webp), [luring](bukti/catetin/offline.webp) | Sesudah Simpan, toast melapisi input selama 4 detik. Saat contoh tidak dikenali, respons dan aksi coba lagi berada di balik bilah input sampai pengguna menggulir. | `components/umum/umum.css` bagian `.toast-wadah`, `app/shell.css` bagian `.halaman-chat` dan `components/cilin/cilin.css`. Sisakan tinggi bilah aktual di akhir pesan dan letakkan status di atasnya. |
| **P2 · Fokus** [Menu](bukti/landing/keyboard-menu.webp), [sheet](bukti/catetin/sheet.webp), [setelah lapak dipilih](bukti/landing/keyboard-link.webp) | Escape dari tautan menu dan dari konfirmasi Catetin meninggalkan fokus pada `body`. Pilih lapak terakhir di panorama 390 px. Siapin aktif namun tepi kanan tab x 479 melewati wadah x 373 dan fokus tertinggal di lapak. | `components/landing/KepalaLanding.tsx`, `routes/landing/Landing.tsx`, `components/umum/Sheet.tsx` dan `routes/catetin/CatatChat.tsx`. Kembalikan fokus ke pemicu yang masih aktif atau ke input. Fokuskan tab tujuan setelah perpindahan dari panorama. |
| **P2 · Nama aksesibel** [Panorama](bukti/landing/keyboard-panorama.webp) | Setelah konten lazy muncul, axe menemukan `label-content-name-mismatch` pada 3 tombol di 360 px dan 4 di 1280 px. Nama menyisipkan tanda baca dan nama usaha di antara bagian teks yang terlihat. | `ilustrasi/GelembungUsaha.tsx` sekitar 28. Pertahankan urutan teks tampak sebagai nama tombol. Tempatkan konteks tambahan di deskripsi. Ulangi axe dan pembaca layar. |
| **P2 · Cekin** [Status Legalitas](bukti/cekin/legalitas.webp) | Pada hasil 320 px, “Perlu perhatian” melampaui kartu sekitar 10 px. Ikon peringatan tak terlihat. | `components/cekin/cekin.css` bagian `.kartu-kondisi` dan `components/umum/umum.css` bagian `.lencana`. Izinkan baris tambahan, lindungi ukuran ikon dan beralih ke satu kolom bila perlu. |
| **P2 · Ramein** [Validasi](bukti/ramein/validasi.webp), [hasil awal](bukti/ramein/draf-awal.webp), [caption 320](bukti/ramein/isi-captionHasil-320.webp) | Kirim formulir kosong di 390 px. Fokus tetap pada Bikin konten di posisi gulir 597 px, galat pertama di luar layar. Setelah memakai contoh dan membuat draf, fokus kembali ke `body`. Kalender tidak terlihat pada posisi awal 320 px. | `routes/ramein/Ramein.tsx` sekitar 256–309, `components/ramein/HasilKonten.tsx` dan `components/umum/DaftarTab.tsx`. Fokuskan kolom pertama yang salah atau judul hasil. Beri petunjuk bahwa ada tab lanjutan. |
| **P2 · Target sentuh** [Header dan footer](bukti/landing/lengkap-390.webp), [manual](bukti/catetin/manual-320.webp) | Kotak logo 96 × 29 px, tautan Cekin 39 × 44 dan Siapin 41 × 44 di footer, Lihat riwayat setinggi 24 px. | `components/landing/landing.css`, `routes/catetin/CatatManual.tsx` baris 39. Perluas area aksi ke 44 × 44 px. Chip dan tombol kecil sudah punya perluasan lewat pseudo-elemen, uji titik sentuh aktualnya. |
| **P3 · Isian dan ilustrasi** [Cerita Cekin](bukti/cekin/cekin-390.webp), [Jalan Cilin](bukti/landing/panorama-1440.webp) | Textarea cerita dan pilihan satuan HPP tampil dengan gaya browser. Pada WebKit muncul galat penguraian jalur awan SVG. | `routes/cekin/Cekin.tsx` sekitar 184, `styles/base.css` bagian `.kolom`. Pakai aturan isian yang sama. Di `ilustrasi/primitif.tsx` sekitar 189 pisahkan koordinat akhir dan berikutnya pada fungsi `Awan`, lalu verifikasi gambarnya. |

### Hipotesis desain yang perlu diuji

- **Beranda** — pada [kondisi kosong](bukti/beranda/beranda-390.webp) tiga aksi hijau berdekatan. Uji apakah satu saran utama membantu pemilik usaha memilih langkah berikutnya lebih cepat. Jangan menghilangkan pintasan.
- **Landing** — [halaman lengkap ponsel](bukti/landing/lengkap-390.webp) dan [desktop](bukti/landing/lengkap-1440.webp) memperlihatkan beberapa bagian penjelasan setelah demo. Uji apakah satu cerita penjualan, draf dan hasil membantu orang menjelaskan manfaatnya. Pertahankan empat demo dan akses ke semua bagian.
- **Gerak** — empat kertas memiliki animasi berulang. CSS juga menetapkan gerak Cilin berulang di alur. Uji penyingkapan satu kali saat langkah berubah. Pengaruhnya pada baterai dan pemahaman belum diukur.
- **Enam subtab Catetin** — bukti menunjukkan pilihan aktif bisa tersembunyi. Belum ada bukti bahwa jumlahnya harus dikurangi. Dahulukan perbaikan visibilitas, lalu uji pencarian Riwayat, Laporan dan HPP.

## 3. Yang dibuat

- [Laman pembanding](umum/tinjau.html), [gaya](umum/tinjau.css), [kontrol](umum/tinjau.js) dan [server lokal](umum/pratinjau.mjs) memakai build asli, ikon Phosphor, aset Cilin dan token yang sudah ada.
- [CSS navigasi](umum/nav.css), [respons sentuh dan viewport](umum/nav.js) dan [uji Playwright](umum/uji-nav.mjs) terisolasi di dokumentasi.
- [Arah desain](arah-desain.md), [QA](pengujian.md), [matriks](matriks.csv), [data gerak](umum/hasil-nav.csv), [Lighthouse](lighthouse.csv) dan [bukti per modul](bukti/). [SDD bagian 4](../SDD.md) mencatat lokasi folder.
- Berkas di `apps/`, `packages/`, kontrak API, penyimpanan, logika dan dependensi tetap sama. Prototipe menggunakan data contoh di origin terpisah. Tidak ada perubahan UI produksi atau pengerjaan Toko Kakak.

## 4. Sebelum dan sesudah pada prototipe

| Catetin saat ini | Catetin usulan | Penanda saat menuju Siapin | Setelah berhenti |
| --- | --- | --- | --- |
| ![Sebelum](bukti/catetin/catetin-390.webp) | ![Sesudah](bukti/umum/usulan-catetin-390.webp) | ![Saat meluncur](bukti/umum/usulan-bergerak-390.webp) | ![Siapin aktif](bukti/umum/usulan-siapin-390.webp) |

Versi awal mewarnai latar tiap ikon secara terpisah. Usulan memakai satu pil pada daftar tetap, garis hijau, ikon terisi dan label tebal. `NavLink` tetap menentukan pilihan. Pada 390 px, perpindahan Beranda ke Siapin melewati x 39 → 198,5 → 273 px dalam transisi 250 ms. Dengan gerak dikurangi indikator langsung di x 273. [Tampilan pembanding desktop](bukti/umum/usulan-review-1440.webp).

## 5. Hasil QA

[Detail pengukuran dan reproduksi](pengujian.md) mencakup sembilan lebar, 342 pemeriksaan tata letak dan interaksi demo, bukti keadaan penting serta keterbatasan pengukuran.

- Seluruh 135 keadaan awal Chromium bebas luapan dokumen. Dua kondisi lanjutan di 320 px meluap. Ada pula konten terpotong di dalam komponen tanpa mengubah lebar dokumen.
- Pada uji navigasi, target terkecil 64 × 56 px. Tidak terdeteksi layout shift yang bersumber dari navigasi. Mode kurangi gerak, hover, tekan, Escape, Tab, Enter, Back, Forward, refresh dan tautan langsung diuji.
- Lighthouse mobile median performa dan aksesibilitas pada build utama mencapai 97/100 untuk landing dan 100/100 untuk sapaan aplikasi. Pada server pratinjau tanpa service worker, kontrol memperoleh 89/100 dan usulan akhir 86/100. LCP simulasi usulan 3,27 detik, target 2,5 detik belum tercapai.

## 6. Uji dan build

`npm run lint`, `npm run typecheck`, `npm test` dan `npm run build` lulus. Vitest mencakup 467 uji dalam 58 berkas. Seluruh 24 skenario E2E bawaan dan uji navigasi lokal lulus. Lihat [cakupan pengujian](pengujian.md).

## 7. Batas keyakinan

Simulasi browser belum menggantikan Android fisik, iOS Safari, papan ketik asli, pembaca layar atau INP lapangan. Siapin hanya menampilkan checklist yang belum terverifikasi pada mode pengembangan. AI live, pengiriman data riil, penghapusan data, dan pengujian pengguna langsung berada di luar sesi ini. Penanda pada browser tanpa dukungan CSS yang diperlukan kembali ke gaya semula. Uji ulang performa diperlukan pada build terintegrasi jika B disetujui.

## 8. Keputusan owner

1. **Setujui atau revisi arah navigasi untuk B.** Rekomendasi mempertahankan Beranda, Catetin, Ramein, Siapin dan Cilin, rel mulai 1024 px, dan tanpa penanda pada rute di luar lima tab. Pengaturan tetap aktif pada rel desktop.
2. **Tentukan prioritas B.** Rekomendasi menangani fondasi isian, fokus, angka dan kegagalan rute bersama navigasi. Jadwalkan koreksi demo dan layar per modul di awal C. Nilai kembali LCP dan keterbacaan teks besar sebelum penggabungan.
3. **Tinjau sketsa Jalan Cilin dan Beranda** di [arah desain](arah-desain.md). Keputusan tentang toko interaktif terpisah di D.

Pekerjaan berhenti di A sambil menunggu keputusan owner.

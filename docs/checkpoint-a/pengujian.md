# Catatan pengujian · Checkpoint A

[Ringkasan audit](README.md) · [Matriks 342 pemeriksaan](matriks.csv) · [Gerak dan input](umum/hasil-nav.csv) · [15 pengukuran Lighthouse](lighthouse.csv)

## Meninjau di localhost

Dari akar repo dengan dependensi npm sudah terpasang dan Node 24, jalankan `npm run build`. Untuk versi asli gunakan terminal PowerShell tersendiri.

```powershell
$env:NODE_ENV = 'production'
$env:DEMO_MODE = 'true'
$env:PORT = '4320'
node apps/api/dist/index.js
```

Buka [landing](http://localhost:4320/) dan [aplikasi](http://localhost:4320/app). Jalankan `node docs/checkpoint-a/umum/pratinjau.mjs` dari terminal lain, lalu buka [pembanding](http://localhost:4321/tinjau) atau [aplikasi dengan prototipe](http://localhost:4321/app).

1. Di pembanding pilih 320, 360, 390 atau 430 px. Pada ponsel bingkai mengikuti lebar layar. Pilih **Saat ini** dan **Usulan** pada rute yang sama. Gunakan data contoh.
2. Ketuk Beranda → Siapin, gunakan Back dan Forward, lalu ketuk Cilin → Ramein → Catetin dengan cepat. Muat ulang. Buka [laporan](http://localhost:4321/app/catetin/laporan) dan [ringkasan](http://localhost:4321/app/siapin/ringkasan) langsung. Coba Tab, Enter dan pengaturan kurangi gerak.
3. Jalankan `node docs/checkpoint-a/umum/uji-nav.mjs` untuk mengulang uji Chromium. Playwright membutuhkan Chromium terpasang. Proses keluar dengan kode 0 bila semua pemeriksaan lolos.
4. Untuk kontrol performa tersendiri, jalankan `node docs/checkpoint-a/umum/pratinjau.mjs --kontrol` dan buka `http://localhost:4324/app`. Port ini hanya diperlukan untuk pengukuran. Kontrol memuat HTML asli tanpa pendaftaran service worker, dengan server statis setara. Sakelar visual di pembanding masih memuat CSS dan JS prototipe, sehingga tidak dipakai sebagai kontrol performa.

Pratinjau hanya mendengarkan pada loopback. Server membaca hasil build tanpa menulis ulang `dist`. Ia menyajikan aset, bukti, dan API dengan penyedia demo nonaktif untuk panggilan live. Port 4320 dan 4321 memiliki ruang simpan browser masing-masing. Pratinjau tidak mendaftarkan service worker agar cache PWA tidak mencampur versi. Jalankan ulang proses setelah build berubah.

## Perangkat dan metode

Windows 11, AMD Ryzen 7 8845HS, Node 24.13.0, npm 11.6.2. Playwright Chromium 161.0.8219.4, WebKit 27.2, lokal `id-ID`, Asia/Jakarta. Konteks sementara tanpa service worker untuk audit tata letak. DPR 1, emulasi sentuh sampai 1024 px, mouse pada lebar lainnya. Untuk hover pada navigasi bawah digunakan juga jendela mouse 430 px. E2E bawaan memakai profil Pixel 7 terpisah dengan PWA.

- **135** pengamatan Chromium berasal dari 15 keadaan awal × 9 ukuran. Meliputi landing, sapaan pertama, Beranda kosong, enam halaman Catetin, Cekin, Ramein, Siapin, Ringkasan Usaha, Cilin dan Pengaturan. Beranda kosong memakai penanda sapaan selesai hanya pada profil uji.
- **45** pengamatan WebKit berasal dari 15 keadaan × 320, 390 dan 1024 px. Di mesin ini WebKit gagal mengambil aset pada HTTP lokal dengan instruksi upgrade HTTPS dari server produksi. Tata letak diuji lewat Vite preview untuk build yang sama di port 4322. Header keamanan produksi tidak diubah. Verifikasi terpisah menunjukkan chat demo WebKit juga setinggi 0 px di 390.
- **36** pengamatan demo mencakup empat panel pada setiap ukuran. Ganti tab lewat panah, ukur tinggi chat, periksa elemen di titik tengah chip pertama yang tampak dengan `elementFromPoint`. Gulir hingga panorama agar komponen lazy dimuat.
- **108** pengamatan memakai 12 kondisi lanjutan yang diubah ukurannya ke sembilan viewport. Termasuk laporan, tutup toko, hasil Cekin, Beranda berisi, caption, riwayat konten, langkah Bahan, hasil HPP dan empat tampilan transaksi besar.
- **18** pengamatan tambahan untuk tautan NIB di build utama dan contoh mode pengembangan. Masing-masing di sembilan viewport. Pengembangan memakai sumber KB bawaan tanpa mengubah isinya.

Kolom kosong pada CSV berarti pengukuran atau gambar itu tidak dicatat untuk baris tersebut. Luapan dokumen dihitung sebagai `scrollWidth − clientWidth` pada elemen akar. Periksa juga batas kartu, tab aktif, titik sentuh dan gambar. Hanya melihat lebar dokumen akan melewatkan banyak masalah.

| Ukuran | Landing awal | Catetin awal | Subtab aktif yang tidak seluruhnya tampak saat dibuka langsung | Luapan dokumen lanjutan |
| --- | --- | --- | --- | --- |
| 320 × 568 | [Lihat](bukti/landing/landing-320.webp) | [Lihat](bukti/catetin/catetin-320.webp) | Riwayat, Laporan, HPP | Bahan +28 px, rekap besar +1 px |
| 360 × 800 | [Lihat](bukti/landing/landing-360.webp) | [Lihat](bukti/catetin/catetin-360.webp) | Riwayat, Laporan, HPP | 0 |
| 390 × 844 | [Lihat](bukti/landing/landing-390.webp) | [Lihat](bukti/catetin/catetin-390.webp) | Riwayat, Laporan, HPP | 0 |
| 430 × 932 | [Lihat](bukti/landing/landing-430.webp) | [Lihat](bukti/catetin/catetin-430.webp) | Laporan, HPP | 0 |
| 768 × 1024 | [Lihat](bukti/landing/landing-768.webp) | [Lihat](bukti/catetin/catetin-768.webp) | Semua tampak | 0 |
| 1024 × 768 | [Lihat](bukti/landing/landing-1024.webp) | [Lihat](bukti/catetin/catetin-1024.webp) | HPP melewati batas 6 px | 0 |
| 1280 × 800 | [Lihat](bukti/landing/landing-1280.webp) | [Lihat](bukti/catetin/catetin-1280.webp) | Semua tampak | 0 |
| 1440 × 900 | [Lihat](bukti/landing/landing-1440.webp) | [Lihat](bukti/catetin/catetin-1440.webp) | Semua tampak | 0 |
| 1920 × 1080 | [Lihat](bukti/landing/landing-1920.webp) | [Lihat](bukti/catetin/catetin-1920.webp) | Semua tampak | 0 |

## Alur yang dicoba

| Area | Bukti dan hasil |
| --- | --- |
| Landing | [Halaman penuh 390](bukti/landing/lengkap-390.webp) dan [1440](bukti/landing/lengkap-1440.webp) diambil dengan gerak dikurangi sesudah gulir. Header, hero, pilihan modul, Masalah, Cara kerja, contoh manfaat, Janji Cilin, kartu fitur, FAQ, CTA, panorama dan footer ditinjau. Contoh Catetin sampai [konfirmasi](bukti/landing/simpan-390.webp) dan [hasil Rp70.000](bukti/landing/hasil-390.webp) tanpa permintaan AI. Tes E2E dapat mengeklik bagian chip yang masih bisa dijangkau. |
| Beranda | [Sapaan](bukti/beranda/sapaan-390.webp), [kosong](bukti/beranda/beranda-390.webp), [angka dan saran](bukti/beranda/isi-beranda-390.webp), [desktop](bukti/beranda/isi-beranda-1440.webp). Perbedaan struktur sapaan dan dasbor sesuai keadaan data. |
| Catetin | Tunda respons demo 1,2 detik untuk [status menunggu](bukti/catetin/loading.webp). Periksa [draf](bukti/catetin/sheet.webp), Batal lewat Escape, [edit](bukti/catetin/edit.webp), Simpan, [laporan](bukti/catetin/isi-laporan-390.webp), HPP sampai [hasil](bukti/catetin/isi-hpp-390.webp). Jumlah record `transaksi` di IndexedDB adalah 0 sebelum konfirmasi, 0 setelah Escape dan 2 setelah Simpan. Catatan chat terpisah. |
| Cekin | [Pertanyaan](bukti/cekin/pertanyaan.webp) satu per langkah sudah berjalan. Fokus masuk ke H1 pada ketujuh pertanyaan, [hasil](bukti/cekin/hasil-cekin.webp) menampilkan empat area. |
| Ramein | Formulir kosong, Pakai contoh, Bikin konten, [caption](bukti/ramein/caption.webp), [kalender](bukti/ramein/kalender.webp), simpan dan [buka kembali](bukti/ramein/isi-riwayat-konten-390.webp). Salin juga diuji oleh E2E bawaan. |
| Siapin | [Tujuan kosong](bukti/siapin/siapin-390.webp), [tautan langsung](bukti/siapin/siapin-terbatas-390.webp), [Ringkasan dari transaksi](bukti/siapin/ringkasan.webp). Hanya pada mode pengembangan, satu [item contoh](bukti/siapin/siapin-contoh-320.webp) menghasilkan 0% → 0% → [100%](bukti/siapin/siapin-progres.webp) untuk Belum → Sedang diurus → Siap. Ini pengujian UI dengan placeholder, tanpa verifikasi persyaratan legal. |
| Cilin dan Pengaturan | [Percakapan demo](bukti/cilin/cilin-balas.webp), [Cilin desktop](bukti/cilin/cilin-1440.webp) dan [Pengaturan](bukti/pengaturan/pengaturan-390.webp). Panel desktop dapat diciutkan. Escape pada dialog Hapus semua mengembalikan fokus ke tombol pemicu. Penghapusan tidak dijalankan. |

## Navigasi, fokus dan aksesibilitas

[NavUtama](../../apps/web/src/components/umum/NavUtama.tsx) sudah berada di luar `Outlet` pada [Shell](../../apps/web/src/app/Shell.tsx). Prototipe membaca `aria-current="page"` melalui `:has()`, menghitung jarak satu kolom dari lebar daftar dalam `cqw`, dan menggerakkan `ul::before` dengan `transform` dan `--t-sheet`. Tidak ada daftar kedua atau penyimpan indeks aktif. Jika fitur CSS tidak tersedia, aturan awal tetap berlaku. Urutan lima item merupakan asumsi prototipe. Uji harus diperbarui bila urutan itu berubah.

- Baris DOM dan kotak kelima tautan stabil selama navigasi. Chromium tidak mencatat sumber `layout-shift` pada navigasi. [WebKit 390 dan Chromium](umum/hasil-nav.csv) mencapai titik akhir yang sama. Dalam mode [gerak dikurangi](bukti/umum/usulan-catetin-390-diam.webp) durasi 0 ms. Mulai [1024 px](bukti/umum/usulan-catetin-1024.webp) rel kiri tetap menampilkan enam tautan.
- Mouse memberi pratinjau pasir tanpa mengubah URL. Sentuhan memberi garis bawah serta skala 0,94 pada ikon dan label. Pembatalan gestur menghapus status tekan. Saat gerak dikurangi, garis bawah tetap ada tanpa skala. [Tab](bukti/umum/usulan-fokus.webp) memberi garis fokus 3 px, Enter membuka Ramein. [Warna paksa](bukti/umum/usulan-kontras.webp) tetap membedakan pilihan.
- Simulasi `--safe-bottom: 34px` dan tinggi 390 × 420 pada [versi awal](bukti/umum/pendek.webp) serta [usulan](bukti/umum/usulan-pendek.webp) menjaga input di atas tab. Pada [simulasi overlay](bukti/umum/usulan-keyboard.webp), tinggi `visualViewport` diatur 420 px pada halaman 844 px. Input berakhir di y 352 dan tab menempati y 363–420. Bagian putih menggambarkan ruang yang akan tertutup. Perlu perangkat asli untuk menguji IME serta perubahan bilah alamat.
- [Teks 200% setelah input difokuskan](bukti/umum/usulan-fokus-besar-usulan.webp) mempertahankan lima target. Pemenggalan label masih kasar. Bila teks diperbesar ketika input sudah aktif, kolom dapat keluar layar sampai difokuskan ulang.
- axe dijalankan untuk WCAG 2 A/AA, 2.1 A/AA dan 2.2 AA pada 15 keadaan di 360 dan 1280 px sesudah konten lazy muncul. Hanya aturan nama gelembung panorama yang dilaporkan. Tidak ada pelanggaran terdeteksi pada sheet, hasil Cekin, caption, checklist contoh, maupun sampel prototipe Catetin 320, 390 dan 1280. Pengujian manual tetap menemukan masalah fokus. Belum ada uji TalkBack atau VoiceOver.
- Lenis terdeteksi pada landing dalam mode biasa dan mati pada mode kurangi gerak. Tautan lewati konten dan tujuan Cara kerja memindahkan fokus. Tidak ada animasi aktif berdurasi positif atau bagian yang tertinggal transparan dalam sampel kurangi gerak. Lenis tidak terdeteksi di aplikasi.

## Performa

Lighthouse 13.9.1, Headless Chrome 159, mode mobile simulasi 412 × 823, DPR 1,75, CPU 4×, RTT 150 ms, 1638,4 kbps. Tiga proses terpisah per seri. Metrik waktu dan CLS di tabel berupa median, kolom skor menunjukkan semua putaran. Perintah yang dipakai untuk tiap URL mengikuti contoh ini.

```powershell
npx.cmd --yes lighthouse http://localhost:4320/app --only-categories=performance,accessibility --chrome-flags="--headless --disable-extensions" --output=json --output-path="./test-results/app.json" --quiet
```

| Halaman | Skor performa | Median | Aksesibilitas | LCP simulasi | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- |
| Landing asli | 73, 100, 97 | 97 | 100 | 1,06 dtk | 0 | 181 ms |
| Aplikasi asli, sapaan | 100, 100, 100 | 100 | 100 | 1,06 dtk | 0,001 | 51 ms |
| Kontrol statis, sapaan tanpa pendaftaran SW | 89, 89, 89 | 89 | 100 | 2,89 dtk | 0,001 | 110 ms |
| Prototipe pertama | 88, 86, 87 | 87 | 100 | 3,14 dtk | 0,001 | 85 ms |
| Prototipe akhir, termasuk hover untuk mouse | 85, 86, 86 | 86 | 100 | 3,27 dtk | 0,001 | 71 ms |

**Interpretasi.** Kontrol statis dan prototipe akhir merupakan pasangan terdekat. Selisih median LCP simulasi +380 ms, skor −3. Target LCP ≤2,5 detik dan performa ≥90 belum tercapai pada keduanya. Target CLS ≤0,1 dan aksesibilitas ≥95 tercapai untuk URL yang diukur. Tidak ada perubahan landing untuk dibandingkan sesudah A.

- Build awal dan akhir memakai entri JS yang sama sebesar 372,26 kB, gzip 115,38 kB. Entri itu sendiri melewati sasaran awal 100 kB gzip di DESIGN. Estimasi gzip berkas skrip unik pada jejak Lighthouse sekitar 193 kB di landing dan 196 kB di sapaan, termasuk modul lazy yang terambil selama sesi. Precache PWA 97 entri, 1122,81 KiB. Ukuran precache bukan biaya render pertama.
- Pratinjau akhir menambah dua permintaan terpisah di head, 3484 byte CSS dan 1059 byte JS, sekitar 1747 byte gzip bila dikompresi terpisah. Transfer Lighthouse bertambah 5220 byte dengan header dibanding kontrol. CSS ikut menahan render. Halaman asli, kontrol dan pratinjau memiliki pola permintaan berbeda. LCP teramati tanpa simulasi pada kontrol dan pratinjau akhir sekitar 0,77 detik median. Selisih simulasi belum dapat dikaitkan sepenuhnya dengan animasi atau aturan hover.
- Pada putaran landing bernilai 73 terdapat tugas panjang sekitar 1020 ms terkait entri utama dan TBT 1518 ms. Dua putaran berikutnya jauh lebih ringan. Telusuri profil CPU, kode yang terbawa ke entry, waktu muat ilustrasi dan batas lazy sebelum memutuskan pemisahan bundle. Dalam B gabungkan aturan navigasi ke CSS dan siklus hidup komponen yang sudah ada, lalu ukur ulang pada server produksi yang sama.
- Event Timing Chromium untuk sampel klik tab 320, 390 dan 768 px mencatat 32–48 ms pada versi awal dan 32 ms pada usulan. Hanya event klik yang tercatat dengan ambang 16 ms pada mesin lokal. **INP lapangan belum diukur.** Angka klik dan TBT tidak memvalidasi target INP ≤200 ms.

## Verifikasi repo

| Perintah | Hasil |
| --- | --- |
| `npm run lint` | Lulus setelah mendeklarasikan global browser di skrip uji lokal. Aturan lint tetap. |
| `npm run typecheck` | Lulus untuk shared, api dan web. |
| `npm test` | Lulus 294 shared, 86 api dan 87 web. Total 467 uji di 58 berkas. |
| `npm run build` | Lulus sebelum dan sesudah audit, termasuk pembuatan PWA. |
| `npm run e2e -w @bantuin/web` | Lulus 24/24 di Chromium, termasuk manual luring, HPP, Cekin, Ramein, Siapin, panel desktop dan landing. |
| `node docs/checkpoint-a/umum/uji-nav.mjs` | Lulus untuk sembilan ukuran dan 390 px dengan gerak dikurangi. |

Skill `UI/UX Pro Max` dipakai untuk meninjau prioritas aksi, sasaran sentuh dan fokus. `modern-web-guidance` dipakai untuk semantik navigasi, indikator dan gerak. Keputusan produk mengacu pada [PRD](../PRD.md), [SDD](../SDD.md), [API](../API.md), [DESIGN](../DESIGN.md), [brief](../design-brief.md), [ADR](../ADR.md) dan [AGENTS](../../AGENTS.md).

# BANTUIN · Checkpoint B

**Siap ditinjau owner.** Lima tab asli dan keenam subtab Catetin tetap ada. Perbaikan menangani seluruh P1 dari audit A, termasuk pembesaran teks. C belum dimulai.

[Coba aplikasi](http://localhost:4320/app) · [Coba demo](http://localhost:4320/#demo) · [Putar rekaman](bukti/umum/navigasi.webm) · [Pengujian](pengujian.md) · [Lighthouse](performa.md)

## 1. Posisi pekerjaan

Pada 23 Desember 2026, branch `develop` dan `origin/develop` berada di `bfd8009fb398e11ecde8bc574af2076985dd658e`. Perubahan lokal A di `docs/checkpoint-a/` dan `docs/SDD.md` dipertahankan. Perubahan B ada di working tree, belum di-stage atau di-commit. Tidak ada push, merge ataupun deploy.

## 2. Sebelum dan sesudah

Gambar berasal dari build lokal dengan data contoh yang sama pada tiap pasangan. Kolom desktop membuka tangkapan penuh viewport 1440 × 900. [Data per ukuran](perbandingan.csv) mencakup sembilan lebar.

| Perbaikan | Sebelum · 320 px | Sesudah · 320 px | Desktop · 1440 px |
| --- | --- | --- | --- |
| **Demo** mengikuti tinggi chat. Sebelumnya panel chat setinggi 0 px pada ponsel. | [![Pesan Cilin menutupi hasil](bukti/landing/demo-sebelum-320.webp)](bukti/landing/demo-sebelum-320.webp) | [![Chat, pilihan dan hasil berurutan](bukti/landing/demo-sesudah-320.webp)](bukti/landing/demo-sesudah-320.webp) | [Sebelum](bukti/landing/demo-sebelum-1440.webp) · [Sesudah](bukti/landing/demo-sesudah-1440.webp) |
| **Konfirmasi** menempatkan total di bawah nama barang bila sempit. | [![Draf bertumpuk dengan hasil](bukti/landing/draf-sebelum-320.webp)](bukti/landing/draf-sebelum-320.webp) | [![Draf dan tombol Simpan terpisah dari hasil](bukti/landing/draf-sesudah-320.webp)](bukti/landing/draf-sesudah-320.webp) | [Sebelum](bukti/landing/draf-sebelum-1440.webp) · [Sesudah](bukti/landing/draf-sesudah-1440.webp) |
| **Beranda** menata ulang Masuk dan Keluar sesuai ruang. Nominal utuh di semua ukuran. | [![Digit pengeluaran terpotong](bukti/beranda/ringkasan-sebelum-320.webp)](bukti/beranda/ringkasan-sebelum-320.webp) | [![Nominal masuk dan keluar terlihat penuh](bukti/beranda/ringkasan-sesudah-320.webp)](bukti/beranda/ringkasan-sesudah-320.webp) | [Sebelum](bukti/beranda/ringkasan-sebelum-1440.webp) · [Sesudah](bukti/beranda/ringkasan-sesudah-1440.webp) |
| **Tutup toko** mengubah tiga kolom menjadi baris saat wadah sempit. Luapan nominal 34 → 0 px. | [![Nominal rekap bertabrakan](bukti/catetin/tutup-sebelum-320.webp)](bukti/catetin/tutup-sebelum-320.webp) | [![Nominal berjajar di kanan](bukti/catetin/tutup-sesudah-320.webp)](bukti/catetin/tutup-sesudah-320.webp) | [Sebelum](bukti/catetin/tutup-sebelum-1440.webp) · [Sesudah](bukti/catetin/tutup-sesudah-1440.webp) |
| **Bahan HPP** membatasi lebar fieldset. Luapan halaman 28 → 0 px. Pemilih satuan 25 → 44 px. | [![Formulir melebar di luar layar](bukti/catetin/bahan-sebelum-320.webp)](bukti/catetin/bahan-sebelum-320.webp) | [![Formulir dan pemilih satuan muat](bukti/catetin/bahan-sesudah-320.webp)](bukti/catetin/bahan-sesudah-320.webp) | [Sebelum](bukti/catetin/bahan-sebelum-1440.webp) · [Sesudah](bukti/catetin/bahan-sesudah-1440.webp) |
| **Subtab** bergulir hanya di dalam menu. HPP semula tersembunyi pada 320–430 dan 1024 px. | [![Pilihan HPP di luar wadah](bukti/catetin/subtab-sebelum-320.webp)](bukti/catetin/subtab-sebelum-320.webp) | [![HPP terlihat dan ditandai](bukti/catetin/subtab-sesudah-320.webp)](bukti/catetin/subtab-sesudah-320.webp) | [Sebelum](bukti/catetin/subtab-sebelum-1440.webp) · [Sesudah](bukti/catetin/subtab-sesudah-1440.webp) |
| **Ramein** mempertahankan penanganan galat di rute anak ketika impor modul gagal. | [![Isi utama kosong](bukti/ramein/gagal-sebelum-320.webp)](bukti/ramein/gagal-sebelum-320.webp) | [![Pesan galat dan dua pilihan untuk pulih](bukti/ramein/gagal-sesudah-320.webp)](bukti/ramein/gagal-sesudah-320.webp) | [Sebelum](bukti/ramein/gagal-sebelum-1440.webp) · [Sesudah](bukti/ramein/gagal-sesudah-1440.webp) |
| **Navigasi** mempertahankan kelima tab pada ponsel dan rel pada desktop. | [![Sapaan dan indikator sebelumnya](bukti/umum/sapaan-sebelum-320.webp)](bukti/umum/sapaan-sebelum-320.webp) | [![Sapaan dengan pil baru](bukti/umum/sapaan-sesudah-320.webp)](bukti/umum/sapaan-sesudah-320.webp) | [Sebelum](bukti/umum/sapaan-sebelum-1440.webp) · [Sesudah](bukti/umum/sapaan-sesudah-1440.webp) |

## 3. Navigasi yang mengikuti rute

| Beranda | Sedang bergerak | Siapin |
| --- | --- | --- |
| ![Awal di Beranda](bukti/umum/awal.webp) | ![Pil bergerak sementara Siapin sudah aktif](bukti/umum/tengah.webp) | ![Pil berhenti di Siapin](bukti/umum/akhir.webp) |

[Rekaman WebM](bukti/umum/navigasi.webm) · [Posisi per bingkai](geser.csv) · [Ukuran target dan status rute](navigasi.csv)

Pada lebar 390 px, satu pil pada daftar tautan bergerak dari x 39 ke x 273 dengan `transform` selama 250 ms. Ikon terisi dan label menebal sesuai `aria-current` dari router. Saat disentuh, ikon dan label langsung merespons. Hover dengan mouse hanya menyorot ikon tujuan. Jika gerak dikurangi, durasi menjadi 0 ms. Pada 1024 px ke atas, aplikasi tetap memakai rel kiri.

Beranda, Catetin, Ramein, Siapin dan Cilin memakai wadah yang sama sepanjang pergantian rute. Tidak terdeteksi pergeseran tata letak dari navigasi. Tab terkecil berukuran 64 × 56 px. Di 320 px dengan teks 200%, [sebelumnya Cilin keluar layar](bukti/umum/besar-sebelum.webp) dan [kini kelimanya terlihat](bukti/umum/besar-sesudah.webp).

## 4. Verifikasi

- **Responsif.** Chromium pada 320, 360, 390, 430, 768, 1024, 1280, 1440 dan 1920 px. WebKit pada 320, 390 dan 1024 px. Seluruh [180 keadaan awal](layar.csv) bebas luapan dokumen. [81 keadaan demo](demo.csv) bebas tumpang tindih. Semua pilihan aktif Catetin terlihat pada tautan langsung.
- **Akses.** Back, Forward, refresh, aktivasi cepat, keyboard, hover, pembatalan sentuhan, kurangi gerak, teks besar, inset 34 px dan simulasi keyboard ponsel diuji. [Cara uji dan batas cakupan](pengujian.md).
- **Otomatis.** Lint, typecheck, build, 467/467 Vitest dan 31/31 Playwright lulus. Konfirmasi transaksi tetap diperlukan. Tidak ada perubahan pada data, perhitungan, backend, kontrak API, dependensi, merek atau perilaku Lenis.
- **Lighthouse mobile.** Median performa landing 95 → 99 dan sapaan `/app` 98 → 97. Aksesibilitas tetap 100 di keduanya. LCP simulasi akhir 1.063 ms dan 1.064 ms. [Profil dan langkah tindak lanjut](performa.md) membahas TBT, Speed Index, perubahan prototipe dan [40 putaran](lighthouse.csv).

## 5. Berkas yang berubah di B

Semua jalur frontend relatif terhadap [apps/web](../../apps/web/).

| Bagian | Berkas |
| --- | --- |
| Kerangka dan pemulihan rute | `src/app/Shell.tsx`, `src/app/shell.css`, `src/app/router.tsx` |
| Navigasi dan token | `src/components/umum/NavUtama.tsx`, `src/components/umum/umum.css`, `src/styles/tokens.css` |
| Demo dan ringkasan | `src/components/landing/landing.css`, `src/components/beranda/beranda.css` |
| Catetin | `src/components/catetin/catetin.css`, `src/routes/catetin/Catetin.tsx`, `src/routes/catetin/CatatChat.tsx`, `src/routes/catetin/Hpp.tsx` |
| Regresi Playwright | `e2e/alur.spec.ts`, `e2e/catetin.spec.ts`, `e2e/landing.spec.ts`, `e2e/tutup-toko.spec.ts`, `e2e/umum/navigasi.spec.ts` |
| Dokumentasi | [SDD bagian 4](../SDD.md), laporan, QA, performa, CSV dan [bukti per modul](bukti/) dalam `docs/checkpoint-b/` |

## 6. Keputusan owner

**Rekomendasi saya adalah menerima B dengan catatan performa aplikasi.** Seluruh P1 yang diminta sudah teratasi pada kasus uji. Sasaran Lighthouse 90/95 tercapai. Selisih satu poin pada aplikasi masih perlu dipantau karena uji berpasangan tambahan juga menunjukkan selisih dua poin. Batas pengujian paling penting adalah papan ketik dan area aman yang disimulasikan, WebKit melalui Vite preview, serta belum adanya pengukuran INP lapangan. Pada teks sangat besar, beberapa label perlu dua baris. Temuan P2 lain dari [audit A](../checkpoint-a/README.md) tetap terpisah.

Pekerjaan berhenti di B. Tidak ada redesign modul, perubahan arsitektur informasi atau integrasi 3D.

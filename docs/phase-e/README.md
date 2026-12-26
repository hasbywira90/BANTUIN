# BANTUIN · Phase E: toko 3D di landing

[Performa dan QA](performa-qa.md) · [ADR-022](../ADR.md) · [Ketentuan toko 3D](../design-brief.md#47-toko-3d-di-hero)

**E1 selesai dan menunggu review owner.** Gambar utama di hero landing sekarang Warung Bu Rina dalam 3D, dengan Cilin di meja kasir. Copy landing tidak berubah. E2 dan E3 belum dikerjakan. Belum ada commit, push, merge, atau deploy. Dua keputusan yang ditunggu ada di [bagian akhir](#keputusan-yang-dibutuhkan).

Branch `develop`, HEAD `bfd8009`, 24 Desember 2026.

![Landing di desktop, 3D sedang tampil](bukti/hero-desktop.webp)

![Landing di HP: sebelum E1, sesudah E1, dan setelah digulir sedikit](bukti/hero-hp.webp)

## Rekaman

![Di desktop: 3D menggantikan poster, kamera mengikuti tetikus, lalu dijeda dan dijalankan lagi](bukti/rekaman-desktop.webp)

Versi tajam: [desktop](bukti/rekaman-desktop.mp4) · [HP](bukti/rekaman-hp.mp4). Titik oranye di rekaman desktop menandai letak tetikus dan tidak ada di halamannya.

## Mencoba sendiri

Di PowerShell, dari folder proyek. Di komputer lain, jalankan `npm ci` dulu karena ada satu dependensi baru.

```powershell
npm run build
$env:DEMO_MODE='true'; $env:NODE_ENV='production'; $env:PORT='4340'
node apps/api/dist/index.js
```

Buka `http://localhost:4340`.

1. **Tunggu sebentar di atas.** Gambar diam warung berganti menjadi 3D, lalu bergerak pelan.
2. **Gerakkan tetikus.** Kamera ikut sedikit, paling banyak 4,5 derajat.
3. **Tekan tombol jeda** di sudut kanan bawah warung.
4. **Lihat cadangannya.** Matikan "Efek animasi" di Setelan Windows (Aksesibilitas, Efek visual). Warungnya tetap tampil sebagai gambar diam.

## Yang berubah

![Hero di desktop, sebelum dan sesudah E1](bukti/sebelum-sesudah.webp)

| Bagian | Sebelum E1 | Sekarang |
| --- | --- | --- |
| Gambar hero | Gerobak kecil di atas judul dan jalan samar di belakangnya | Warung 3D: di bawah tombol pada HP, di kanan teks pada desktop |
| Gerak hero | Gerobak bergeser saat digulir | Kamera berayun pelan, Cilin bernapas dan berkedip, ekor kucing bergoyang. Bisa dijeda |
| Isi warung | Tidak ada | Kasir dan buku kas, etalase es teh, papan kondisi usaha, rak berkas, papan promosi, gerobak, papan nama Jl. Cilin |
| Copy, tombol, dan urutan bagian | Versi sebelum C3 | Sama. Teks halamannya dibandingkan otomatis dengan build sebelum E1 |
| Dependensi | Tidak ada 3D | three.js, hanya untuk landing |

Gerobak yang berjalan di "Cara kerja" dan Jalan Cilin di bagian penutup tidak berubah.

## Hasil dibanding target

| Target di brief | Hasil | Status |
| --- | --- | --- |
| JavaScript awal paling besar 170 KB | 152,6 KB, sebelumnya 153,6 KB | Tercapai |
| 3D terpisah dari JavaScript awal | 143,8 KB, diunduh setelah poster tampil | Tercapai |
| Lighthouse mobile minimal 95 | 94 · 97 · 97 · 97 · 95. Sebelum E1: 90 · 100 · 96 · 100 · 99 | Tercapai di 4 dari 5 putaran |
| Mode ketat minimal 80 | 80 · 81 · 81 · 80 · 80. Sebelum E1: 84 · 79 · 80 · 83 · 80 | Tercapai, pas di batas |
| Tata letak tidak bergeser saat 3D dimuat | Pergeseran 0 | Tercapai |
| Tidak ada gulir menyamping | 0 px di 9 lebar, 320 sampai 1920 px, juga pada teks 200% | Tercapai |
| Tetap bisa dipakai tanpa 3D | Semua keadaan di tabel berikutnya kembali ke poster | Tercapai |

Di HP tiruan dengan 4G lambat, teks dan tombol tampil di detik ke-2,3, poster di detik ke-2,7, dan 3D mulai bergerak di detik ke-4. Di desktop, 3D bergerak di detik ke-2.

Lint, typecheck, build, 530 uji Vitest, dan 55 skenario Playwright di Chromium lulus. Di mesin Safari, 23 uji lulus dan dua uji 3D dilewati.

Semua angka, cara mengukur, dan perbandingannya dengan C3 dan Phase D ada di [laporan performa dan QA](performa-qa.md).

## Bila 3D tidak bisa dijalankan

Posternya tetap tampil, beserta semua teks dan tombol. Pengunjung tidak pernah melihat ruang kosong.

| Keadaan | Yang terjadi |
| --- | --- |
| Gerak dikurangi, mode hemat data, memori 2 GB atau kurang, atau jaringan 2G | 3D tidak diunduh |
| Browser belum mendukung (misalnya Safari sebelum versi 17) atau tidak ada kartu grafis | 3D tidak diunduh |
| Unduhan 3D gagal atau kartu grafis memutusnya | Kembali ke poster |
| Gambarnya terlalu lambat | Ketajamannya diturunkan dulu. Bila tetap lambat, kembali ke poster |

![Poster cadangan, lalu 3D saat tetikus di tengah, di kiri atas, dan di kanan bawah](bukti/poster-dan-3d.webp)

## Audit prototype Phase D

| Hal | Hasil audit | Di landing |
| --- | --- | --- |
| Susunan toko dan benda | Memadai, kelima aktivitas punya bendanya | Dipakai ulang |
| Teknologi | three.js langsung sudah terbukti, tanpa React Three Fiber | Dipakai ulang |
| Model | Bersudut tajam dengan garis tepi, masih tampak seperti gambar teknik | Kode bentuknya dipakai, sudutnya dibuat membulat tanpa garis tepi. Ditambah barang khas warung: tabung gas melon, karung beras, galon, renceng saset, bangku plastik, dan kalender |
| Cahaya dan bahan | Satu matahari, bayangan bertepi tegas | Bayangan lembut dan celah yang lebih gelap, supaya ada kedalaman |
| Kamera | Bisa diputar pengunjung dan mendekat ke benda | Sudutnya tetap, hanya berayun kecil, supaya tidak mengganggu gulir dan judul |
| Interaksi | Benda bisa diketuk, ada panel dan balon Cilin | Ditahan untuk E2 |
| Beban | Menahan halaman sekitar 0,6 detik di HP tiruan | Digambar di pekerja terpisah, jadi halaman tidak menunggunya |

Warung 2.5D tidak dipasang karena brief meminta adegan 3D yang benar-benar tampil. Prototype di `prototipe/toko` tidak diubah.

## Yang perlu diketahui

- **Cadangannya bukan Warung 2.5D dari Phase D**, melainkan poster 2.5D yang dipotret dari adegan 3D yang sama. Dengan begitu pergantiannya ke 3D tidak terlihat meloncat. Gaya Phase D bergaris tepi, jadi gambarnya akan tampak berganti.
- **Elemen terbesar di layar HP tampil lebih lambat (LCP)**, dari 0,8 menjadi 2,4 detik di mode bawaan, karena elemen itu sekarang gambar warung. Batas di SDD 2,5 detik. Teks dan tombolnya tidak ikut melambat.
- **Memori naik selama 3D menyala**, sekitar 150 MB di HP tiruan dan 215 MB di desktop. Angkanya tidak menumpuk saat berpindah halaman.
- **Skor mode ketat tidak punya sisa.** Saat laptop memakai baterai, skornya turun ke 72 sampai 75. Landing sebelum E1 juga turun, ke 75 sampai 76.
- **PRD belum diubah.** Baris kebutuhan untuk toko 3D baru akan kuusulkan setelah E2, saat interaksinya sudah lengkap.
- **Belum diuji di HP sungguhan.** Kecepatan dan panas di HP murah belum diketahui, begitu juga Firefox dan pembaca layar. Di Windows, mesin Safari hanya bisa menampilkan posternya. [Naskah uji HP](../release-readiness/uji-perangkat.md) sudah memuat langkah untuk warung 3D.

## Tahap berikutnya

E2 menambahkan benda yang bisa diketuk (kasir, papan kondisi, papan promosi, rak berkas), respons Cilin, panel penjelasan modul, dan perubahan adegan saat digulir. Teks panelnya akan diambil dari copy landing yang sudah ada.

## Keputusan yang dibutuhkan

1. **Apakah tampilan E1 disetujui**, sehingga E2 boleh dimulai? Bila ada yang ingin diubah (sudut kamera, isi warung, warna, ukuran), lebih murah sekarang daripada setelah E2.
2. **Apakah ADR-022 disahkan?** Isinya ada di [ADR](../ADR.md). Yang berubah dari ADR-021: 3D boleh ada di landing asalkan tidak ikut JavaScript awal, dan punya batas sendiri 150 KB.

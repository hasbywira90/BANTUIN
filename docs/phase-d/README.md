# BANTUIN · Phase D: toko interaktif

[Arsitektur dan teknologi](arsitektur.md) · [Performa dan QA](performa-qa.md)

**Phase D diterima owner pada 24 Desember 2026.** Warung 2.5D menjadi kandidat untuk Beranda setelah pengumpulan lomba, dan Toko 3D disimpan sebagai eksplorasi dan referensi. Keduanya belum dipasang di aplikasi produksi. Rinciannya ada di [Keputusan owner](#keputusan-owner).

Fungsi keduanya sama. Warung 2.5D lebih ringan di HP dan hanya menambah sekitar 14 KB JavaScript bila dipasang di aplikasi, sedangkan Toko 3D sekitar 166 KB.

Keduanya berdiri sendiri di folder `prototipe/toko`, dan pembuatannya tidak mengubah aplikasi atau API. Di luar folder itu dan laporan ini, hanya peta folder di [SDD](../SDD.md) yang bertambah dua baris. Belum ada commit, push, merge, atau deploy.

Branch `develop`, HEAD `bfd8009`, 24 Desember 2026.

![Warung 2.5D dan Toko 3D berdampingan, dengan data contoh yang sama](bukti/galeri.webp)

## Cara mencoba

Jalankan satu per satu dari folder repo:

```
npm ci
npm run build
cd prototipe/toko
npm ci
npm run tinjau
```

Buka `http://localhost:4350/prototipe/index.html`. Dari HP di Wi-Fi yang sama, pakai alamat berlabel "Wi-Fi" yang muncul di terminal.

1. **Jalankan cerita.** Dalam 18 detik toko terisi mengikuti satu hari Bu Rina.
2. **Ketuk bendanya.** Rincian muncul di panel, dan Cilin menanggapi.
3. **Pakai catatan sendiri.** Buka `http://localhost:4350/app` di tab lain, catat penjualan, lalu kembali ke prototype. Toko ikut berubah tanpa dimuat ulang.

## Aktivitas menjadi isi toko

| Aktivitas | Yang berubah di toko |
| --- | --- |
| Catetin | Baris buku kas bertambah, laci kasir terbuka, layar kasir menampilkan laba hari ini |
| Cekin | Empat kartu hasil terpasang di papan kondisi usaha |
| Ramein | Poster produk turun ke etalase, papan di depan toko menampilkan produk dan harganya |
| Siapin | Map tersusun di rak: ungu untuk berkas siap, hijau untuk Ringkasan Usaha |
| Cilin | Menanggapi kabar terbaru, benda yang dipilih, atau memberi saran berikutnya |

Isinya dihitung dari catatan yang sungguh ada di perangkat. Bila belum ada, papan dan raknya kosong dan Cilin mengatakannya. Data contoh selalu diberi label "Data contoh".

![Kedua toko terisi dari catatan yang dibuat di aplikasi, bukan data contoh](bukti/data-aplikasi.webp)

## Perbandingan

| Kriteria | Warung 2.5D | Toko 3D |
| --- | --- | --- |
| Kualitas visual | Garis tajam di semua ukuran layar, dengan ilustrasi Cilin yang resmi | Ada kedalaman dan bayangan, bisa dilihat dari sudut lain. Cilin dimodelkan ulang |
| Kemudahan interaksi | Satu ketukan, dan seluruh toko tetap terlihat | Satu ketukan, kamera mendekat. Toko bisa diputar, tetapi benda lain bisa keluar layar |
| Performa HP (Lighthouse) | **100**, dan 93 di mode ketat | **83 sampai 84**, dan 81 sampai 82 di mode ketat |
| JavaScript baru bila dipasang | **14 KB** | **166 KB** |
| Waktu muat, 4G lambat | Toko tampil di detik ke-2,0 | Toko 2D tampil di detik ke-2,1, lalu 3D di detik ke-3,6 |
| Memori di atas halaman kosong | 139 sampai 144 MB | 214 sampai 227 MB |
| Aksesibilitas | Bisa dipakai penuh dengan keyboard, 0 pelanggaran axe | Sama, ditambah tombol untuk memutar toko |
| Gerak dikurangi | Semua gerak diam, hasilnya langsung tampil | Sama |

Bila 3D tidak didukung, terlalu berat, atau gagal dimuat, halaman 3D otomatis memakai gambar 2.5D dan menjelaskan alasannya.

![Tampilan HP](bukti/hp.webp)

## Rekomendasi

**Integrasikan Warung 2.5D, di Beranda.** Di sana catatan pengguna sudah ada, jadi tokonya langsung berisi. Gambarnya dimuat terpisah setelah isi utama tampil, supaya Beranda tidak melambat.

**Simpan Toko 3D sebagai eksplorasi.** Kelebihannya hanya sudut pandang dan suasana, bukan fungsi. Versi 3D juga tetap membutuhkan gambar 2.5D sebagai cadangan, jadi memilihnya berarti merawat keduanya. three.js tidak muat di muatan awal landing yang dibatasi 170 KB.

**Kerjakan setelah pengumpulan lomba.** Integrasi butuh perubahan PRD dan satu ADR baru, karena toko interaktif belum ada di daftar Must atau Should. Fitur dibekukan 30 Desember dan pengumpulan ditutup 31 Desember.

## Yang belum diuji

- HP Android dan iPhone sungguhan. Semua angka HP berasal dari laptop yang meniru HP.
- Pembaca layar sungguhan dan Firefox.
- Rak Siapin dengan panduan asli, karena isinya masih menunggu verifikasi tim. Dengan data nyata, rak baru bisa terisi Ringkasan Usaha.

Standar EDILAKSO tidak ada di repo ini, jadi kualitasnya mengacu ke [DESIGN](../DESIGN.md) BANTUIN. Bila ada dokumen yang harus dipakai, kirimkan.

## Keputusan owner

24 Desember 2026.

| Hal | Keputusan |
| --- | --- |
| Warung 2.5D | Kandidat integrasi ke Beranda, dikerjakan setelah pengumpulan lomba |
| Toko 3D | Disimpan sebagai eksplorasi dan referensi |
| Aplikasi produksi | Belum memasang keduanya dan tidak menambah dependensi 3D |
| Dokumentasi | Laporan, arsitektur, hasil pengukuran, dan gambar di folder ini dipertahankan untuk integrasi nanti |
| Copy landing | Kembali ke versi sebelum C3. Cerita es teh hanya untuk gambar dan demo |

### Copy landing setelah dikembalikan

![Hero sebelum C3, di C3, dan sekarang, di desktop dan HP](bukti/hero-landing.webp)

Teks halaman jadinya dibandingkan dengan build sebelum C3. Judul, deskripsi, keunggulan, keempat modul, janji Cilin, tanya jawab, dan deskripsi untuk mesin pencari sama persis. Yang sengaja tetap berbeda:

| Bagian | Sekarang | Alasan |
| --- | --- | --- |
| Demo Catetin | Dibuka dengan "Ketuk cerita Bu Rina di bawah, nanti ketahuan untungnya." dan ditutup dengan menyebut untungnya | Cerita es teh dipertahankan sebagai demonstrasi |
| Tombol video di penutup dan footer | Tidak ada | Keputusan owner di C3, sampai videonya tersedia |
| Baris sumber data | "UMKM" dan "AI" memakai huruf besar | Sebelumnya tertulis "umkm" dan "ai" |

Performa dan ukuran landing sama dengan C3, dan semua uji lolos ([rinciannya](performa-qa.md#copy-landing-yang-dikembalikan)). Gerobak es teh tetap menjadi gambar di hero, di "Cara kerja", dan di panorama penutup. Tulisan di papannya ("Es Teh Bu Rina", "5 RIBU") tidak dibacakan pembaca layar.

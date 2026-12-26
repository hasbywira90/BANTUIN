# BANTUIN · C3: performa dan Landing "Lapak Cilin"

[Performa](performa.md) · [Pengujian dan daftar berkas](pengujian.md) · [Lighthouse per putaran](lighthouse.csv)

**C3 siap ditinjau.** Cekin dan Ramein sudah melewati target Lighthouse mobile 90, dan Landing B sudah terpasang dengan cerita es teh yang tersambung ke demo. Belum ada commit, push, merge, atau deploy.

Branch `develop`, HEAD `bfd8009`, 24 Desember 2026.

> **Catatan 24 Desember 2026.** Owner menerima C3. Tiga hal di laporan ini sudah tidak berlaku. Ukuran JavaScript landing C3 sebenarnya 173 KB, bukan 160 KB (yang dihitung dulu hanya berkas yang diimpor langsung). Tombol "Tonton demo" sudah dihapus. Judul, kalimat, dan tombol kedua di hero sudah kembali ke versi sebelum C3, dan cerita es teh hanya dipakai di gambar dan demo ([keputusan Phase D](../phase-d/README.md#keputusan-owner)). Keadaan terbaru lainnya ada di [Release Readiness](../release-readiness/README.md).

![Landing sebelum dan sesudah](bukti/landing/perbandingan.webp)

## Performa

Skor Lighthouse mobile, tiga putaran berpasangan pada build produksi:

| Halaman | C2-B | C3 | C2-B, mode ketat | C3, mode ketat | Isi utama tampil, mode ketat |
| --- | --- | --- | --- | --- | --- |
| Cekin | 78, 78, 99 | **100, 100, 100** | 61, 55, 58 | **85, 87, 81** | 8,4 menjadi **3,8 detik** |
| Ramein | 76, 76, 100 | **100, 100, 100** | 53, 44, 44 | **83, 79, 78** | 9,6 menjadi **4,3 detik** |
| Landing | 96, 91, 98 | **98, 97, 95** | 56, 58, 60 | **82, 81, 83** | 6,9 menjadi **3,5 detik** |

Mode bawaan memperkirakan kondisi 4G lambat. Mode ketat sungguh memperlambat jaringan dan CPU, jadi lebih dekat ke HP murah di sinyal buruk. Modul lain tetap 97 sampai 100.

Sebabnya ada di pengiriman berkas, bukan di tampilan. Dulu berkas dikirim tanpa kompresi dan halaman baru diunduh setelah React selesai. Sekarang berkasnya dikompresi, lebih sedikit, dan diunduh bersamaan. Tampilan modul tidak berubah: beda pikselnya paling besar 0,03%.

![Pemuatan Cekin detik demi detik di 4G lambat](bukti/cekin/pemuatan.webp)

## Landing "Lapak Cilin"

1. **Hero bertanya.** "Laku 20 es teh. Untung berapa?", dengan gerobak Bu Rina di Jalan Cilin.
2. **Demo menjawab.** Tombol "Coba hitung" membawa pengunjung ke Catetin. Setelah cerita Bu Rina diketuk dan disimpan, muncul untung Rp70.000. Angkanya dihitung fungsi yang sama dengan aplikasi.
3. **Gerobak berjalan.** Di "Cara kerja", gerobak melewati empat langkah mengikuti gulir, dan mundur bila digulir balik.

Gerobak bergerak dengan CSS, tanpa mesin 3D, video, atau dependensi animasi baru. Bila pengguna memilih gerak dikurangi, gerobak diam dan semua langkah langsung tampil.

| Tampilan | Gambar |
| --- | --- |
| Hero | [320](bukti/landing/akhir-hero-320.webp) · [390](bukti/landing/akhir-hero-390.webp) · [768](bukti/landing/akhir-hero-768.webp) · [1024](bukti/landing/akhir-hero-1024.webp) · [1440](bukti/landing/akhir-hero-1440.webp) · [1920](bukti/landing/akhir-hero-1920.webp) |
| Demo: draf dan jawaban | [Draf 390](bukti/landing/akhir-draf-390.webp) · [Jawaban 390](bukti/landing/akhir-jawaban-390.webp) · [Draf 1440](bukti/landing/akhir-draf-1440.webp) · [Jawaban 1440](bukti/landing/akhir-jawaban-1440.webp) |
| Gerobak berjalan | [Awal](bukti/landing/akhir-gerobak-1440-1.webp) · [Tengah](bukti/landing/akhir-gerobak-1440-2.webp) · [Akhir](bukti/landing/akhir-gerobak-1440-3.webp) · [Gerak dikurangi](bukti/landing/akhir-gerak-dikurangi-1440.webp) |
| Teks 200% di 320 px | [Hero](bukti/landing/akhir-teks200-320.webp) |
| Halaman utuh, sebelum dan sesudah | 390: [C2-B](bukti/landing/awal-utuh-390.webp), [C3](bukti/landing/akhir-utuh-390.webp) · 1440: [C2-B](bukti/landing/awal-utuh-1440.webp), [C3](bukti/landing/akhir-utuh-1440.webp) |
| Pemuatan di 4G lambat | [Cekin](bukti/cekin/pemuatan.webp) · [Ramein](bukti/ramein/pemuatan.webp) · [Landing](bukti/landing/pemuatan.webp) |

## Pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| Lint, typecheck, build produksi | Lulus |
| Vitest | 501 dari 501 |
| Playwright di Chromium | 45 dari 45 |
| Playwright di WebKit (mesin Safari) | 43 dari 45; dua sisanya butuh izin papan klip yang tidak tersedia di alat uji |
| Landing, 9 lebar layar 320 sampai 1920 px | Tidak ada gulir menyamping, teks terpotong, atau pelanggaran axe, termasuk pada teks 200% |
| Aplikasi, 28 tampilan di 9 lebar layar | Sama, 252 dari 252 bersih |
| Sentuhan, mouse, keyboard, gerak dikurangi | 101 dari 101 uji klik landing berhasil; fokus keyboard selalu terlihat |

QA juga menemukan masalah lama yang sekarang sudah diperbaiki. Yang terpenting: layar kosong bila berkas halaman gagal diunduh, dan fokus keyboard yang tertutup navigasi bawah. [Daftar lengkapnya](pengujian.md#yang-ditemukan-dan-diperbaiki) ada di laporan pengujian.

## Keputusan yang dibutuhkan

1. **Terima C3?** Bila ya, [ADR-019 dan ADR-020](../ADR.md) diubah menjadi "Diterima", dan rumusan baru LAN-07 di [PRD](../PRD.md) (gerobak menggantikan buku catatan) ikut disetujui.
2. **Anggaran JavaScript landing.** Sekarang 160 KB, batasnya 100 KB. React dan router saja sudah 98 KB. Saran: naikkan batas menjadi 170 KB, karena mencapai 100 KB berarti membuat landing tanpa React.
3. **Tombol "Tonton demo".** Masih "segera hadir". Sebelum rilis perlu tautan video, atau tombolnya dihapus.

## Risiko tersisa

- **Koneksi lambat.** Bila jaringan dan CPU sungguh diperlambat, skor Cekin dan Ramein masih di bawah 90. Untuk menembusnya, server harus mengirim halaman yang sudah jadi, dan itu mengubah arsitektur. [Penjelasannya](performa.md#mengapa-mode-ketat-belum-90).
- **Belum diuji** di HP fisik, dengan pembaca layar, atau dengan layanan AI sungguhan.
- **Isi persyaratan Siapin** masih menunggu verifikasi tim.
- **Gerobak diam** di peramban yang belum mendukung animasi gulir CSS. Isi halamannya tetap sama.
- **Perawatan.** Server harus dimulai ulang setelah build. Halaman utama baru perlu didaftarkan di `mulai.ts` agar ikut cepat.

## Mencoba sendiri

Di PowerShell, dari folder proyek:

```powershell
npm run build
$env:DEMO_MODE='true'; $env:NODE_ENV='production'; $env:PORT='4340'
node apps/api/dist/index.js
```

Lalu buka `http://localhost:4340`.

Untuk mencoba di HP Android, sambungkan lewat USB dan pakai *port forwarding* di `chrome://inspect`, lalu buka alamat yang sama di HP. Alamat Wi-Fi seperti `http://192.168.x.x:4340` akan tampil kosong, karena aturan keamanan server mewajibkan HTTPS di luar localhost. Perilaku ini sudah ada sebelum C3.

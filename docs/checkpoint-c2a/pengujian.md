# C2-A · Cara uji dan regresi Beranda

[Ringkasan dan tangkapan layar](README.md) · [Lighthouse](lighthouse.csv) · [Profil pembacaan](profil.csv) · [Ukuran layar](layar.csv) · [Interaksi](interaksi.csv)

## Lingkungan

Pengujian lokal pada Windows, 23 Desember 2026. Branch `develop`, HEAD `bfd8009fb398e11ecde8bc574af2076985dd658e`. Hasil build awal berasal dari working tree Checkpoint B yang disetujui dan belum di-commit. Kedua versi memakai build produksi Vite dengan server Express mode demo di localhost. Profil pengujian terpisah dari penyimpanan pengguna. Tidak ada data pengguna, kredensial atau salinan IndexedDB dalam bukti.

### Empat profil

| Profil | Kondisi saat membuka `/app`                                                                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Baru   | Profil bersih, sapaan Cilin. Belum ada data atau penanda selesai.                                                                                                                                            |
| Kosong | Sudah melewati sapaan, tanpa Cekin atau transaksi. Tombol pencatatan dan ajakan Cekin tersedia.                                                                                                              |
| Terisi | Cekin dan rencana 30 hari dari alur aplikasi. Dua transaksi yang dikonfirmasi lewat Catetin, 20 es teh × Rp5.000 dan gula Rp30.000. Laba Rp70.000.                                                           |
| Besar  | Cekin yang sama, lalu 365 hari × 20 transaksi sintetis per hari. Penjualan, biaya bahan, transaksi pribadi dan sumber manual serta chat. Dibuat dari skema Transaksi dan digunakan kembali pada kedua build. |

Pada profil besar, indeks tanggal menemukan 60 entri untuk Senin sampai Rabu. Setelah satu transaksi pribadi dikecualikan oleh `susunLaporan`, hasilnya Rp1.250.000 masuk, Rp192.500 keluar, dan Rp1.057.500 untung. Pengingat cadangan tetap memakai tanggal pembuatan pertama dari seluruh riwayat.

### Pengukuran

- Lighthouse 13.9.1, Chrome headless 159, layar 412 × 823, DPR 1,75. Simulasi seluler dengan RTT 150 ms, throughput 1.638,4 Kbit/detik dan CPU 4×. Tiga putaran per profil per build, urutan profil digilir. Setiap putaran memakai proses dan profil Chrome baru.
- Profil selain pengguna baru dimasukkan lewat `setStorageState` sebelum navigasi. Penghapusan penyimpanan Lighthouse dimatikan hanya untuk profil tersebut. Build awal diuji lebih dulu, kemudian build akhir. Beban mesin dapat berubah di antara keduanya.
- [Lighthouse per putaran](lighthouse.csv) memisahkan LCP teramati pada mesin penguji dari estimasi LCP seluler. Total transfer meliputi seluruh permintaan Lighthouse. Ukuran JS dan CSS gzip dihitung dari berkas yang benar-benar diminta dan dikompresi per berkas di mesin uji.
- [Profil Chromium terpisah](profil.csv) memakai emulasi CPU 4×, jaringan lokal dan service worker diblokir. Tiga pembukaan per profil terisi dan besar pada tiap versi. Pengamatan permintaan IndexedDB mengukur panggilan hingga peristiwa berhasil. MutationObserver mencatat waktu sejak navigasi hingga judul, nominal dan saran ada di DOM. Waktu muncul di DOM berbeda dari waktu pengecatan LCP. Pengamatan ini berjalan tanpa instrumentasi di dalam aplikasi.
- Tidak ada pengujian Android atau iOS fisik, pembaca layar, maupun INP lapangan pada C2-A. Skor Lighthouse dan axe hanya mencakup aturan otomatis yang diuji.

## Temuan dan keputusan

1. **Struktur ringkasan.** Lighthouse lama menandai `definition-list` karena `div` anak `dl` juga menampung tautan. Kini tautan laporan ada di samping judul. Uang masuk dan keluar masing-masing memiliki pasangan `dt` dan `dd`. Pada rencana mingguan, referensi ke judul yang tidak dirender juga dihindari.
2. **Urutan tampil.** Sebelumnya komponen mengembalikan `null` hingga seluruh riwayat dan pemeriksaan terakhir selesai dibaca. Saran dan rencana juga masing-masing meminta fakta. Dexie menggabungkan akses transaksi menjadi satu `getAll` fisik pada sampel ini. Klaim tiga pembacaan fisik tidak didukung pengukuran.
3. **Angka dahulu.** Loader indeks `/app` memulai pembacaan rentang minggu bersamaan dengan pemuatan komponen. Batas tunggu data 200 ms. Bila terlewati, Buku Warung menampilkan kerangka dan pintasan. `useLiveQuery` memeriksa ulang rentang tersebut untuk mengikuti perubahan. Pembacaan kedua yang terbatas ini menambah pekerjaan kecil. Riwayat lengkap masih diperlukan untuk pengingat dan deteksi lintas minggu, tetapi tidak menahan angka pertama. Hasil deteksi yang sama dipakai oleh rencana dan saran.
4. **LCP.** Pada pengukuran C1, saran Cilin adalah elemen LCP dan skor Beranda terisi 79/96. Pada pengujian ulang versi awal, elemen yang sama muncul setelah pembacaan data. Buku Warung menonjolkan nominal, mengurangi teks dan membatasi ilustrasi Jalan Cilin pada sapaan. [Percobaan antara](eksperimen.csv) mencatat hasil saat hanya membuka koneksi lebih awal serta satu putaran saat batas tunggu 100 ms. Pada sebagian rekaman, perbedaan 16–17 ms antara FCP dan LCP teramati bertepatan dengan perubahan besar estimasi simulasi. Tidak ada bukti bahwa seluruh selisih disebabkan satu animasi atau satu kueri.
5. **Risiko tampilan.** Versi awal memiliki lencana legalitas yang melewati kartu pada 320 px dan kisi modul lebih lebar dari kontennya pada 1024 px. Keduanya bisa terjadi meski lebar dokumen normal. Pemeriksaan mengukur lebar dokumen dan isi komponen secara terpisah. Tombol kecil Checkpoint B memiliki perluasan sentuh lewat CSS. Kolom target di CSV hanya mengukur kotak elemen, tanpa perluasan semu.

## Cakupan berkas

| Bagian                  | Berkas                                                                                                                                                                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Indeks `/app`           | [router.tsx](../../apps/web/src/app/router.tsx), [ringkasan.ts](../../apps/web/src/routes/beranda/ringkasan.ts), [Beranda.tsx](../../apps/web/src/routes/beranda/Beranda.tsx)                                                          |
| Buku kas dan pendamping | [BukuWarung.tsx](../../apps/web/src/components/beranda/BukuWarung.tsx), [beranda.css](../../apps/web/src/components/beranda/beranda.css), [saran.ts](../../apps/web/src/components/beranda/saran.ts)                                   |
| Pemakaian bersama       | [useKemajuan.ts](../../apps/web/src/hooks/useKemajuan.ts) menerima riwayat yang sudah dibaca. [DaftarRencana.tsx](../../apps/web/src/components/cekin/DaftarRencana.tsx) menyesuaikan atribut aksesibilitas pada tampilan satu minggu. |
| Pengujian               | [Beranda.test.tsx](../../apps/web/src/__tests__/beranda/Beranda.test.tsx), [buku-warung.spec.ts](../../apps/web/e2e/beranda/buku-warung.spec.ts)                                                                                       |
| Dokumentasi             | [Peta SDD](../SDD.md#4-struktur-repositori), [laporan dan bukti C2-A](./)                                                                                                                                                              |

`router.tsx`, `beranda.css` dan `SDD.md` juga memuat pekerjaan lokal sebelum C2-A. Tidak ada perubahan C2-A pada halaman landing, NavUtama, backend, kontrak API, skema IndexedDB, fungsi perhitungan, dependensi atau penyimpanan pengguna.

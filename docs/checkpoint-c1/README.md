# BANTUIN · C1 · Dua arah visual

**Rekomendasi untuk ditinjau — Beranda A dan hero B.** Saat membuka aplikasi, pemilik usaha langsung melihat untung dan bisa mencatat transaksi. Saat baru mengenal BANTUIN, pengunjung mendapat satu pertanyaan yang bisa dijawab sendiri lewat demo.

[Buka galeri lokal](http://localhost:4322/) · [Lihat empat tangkapan layar ukuran asli](bukti/umum/dua-arah.webp) · [Baca hasil pengujian](pengujian.md)

[![Dari kiri ke kanan, Beranda A dengan buku kas, Beranda B dengan saran Cilin, hero A dengan deretan lapak dan hero B dengan gerobak es teh. Tangkapan Chromium pada 390 × 844 px.](bukti/umum/dua-arah.webp)](bukti/umum/dua-arah.webp)

## Beranda mobile

|                                                  | A · Buku Warung                                                                                                     | B · Lapak Cilin                                                                                                                                         |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Versi awal 390 px](bukti/beranda/awal-390.webp) | [Coba A](http://localhost:4323/app)                                                                                 | [Coba B](http://localhost:4324/app)                                                                                                                     |
| Yang terlihat dahulu                             | Buku kas hijau menyatukan laba, uang masuk, uang keluar, dan tautan laporan. Dua tindakan harian langsung menyusul. | Cilin mengajak membuat promo untuk barang yang baru terjual. Rencana dan progres mingguan menyusul, lalu ringkasan uang.                                |
| Konsekuensi                                      | Angka laba mulai di posisi 156 px dari atas pada layar 390 px. Saran Cilin lebih rendah, tetapi masih terlihat.     | Ajakan membuat caption mulai di posisi 205 px. Laba mulai di 400 px. Di layar 320 × 568, pintasan pencatatan perlu digulir. Tab Catetin tetap tersedia. |
| Rencana dibuka dengan keyboard                   | [Tiga langkah, A](bukti/beranda/a-rencana.webp)                                                                     | [Tiga langkah, B](bukti/beranda/b-rencana.webp)                                                                                                         |

Keduanya mempertahankan lima tab dan indikator geser Checkpoint B. Tekan **Rencana minggu ini** untuk melihat tiga langkah. **Buat 3 caption** membuka Ramein. Ikon, tombol, jenis huruf dan warna mengikuti aplikasi saat ini. Mulai lebar 1360 px, rencana dan ringkasan menempati dua kolom di samping navigasi.

## Satu bagian landing · Hero Jalan Cilin

|                                                  | A · Buku Warung                                                                                                                               | B · Lapak Cilin                                                                                                                                                       |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Versi awal 390 px](bukti/landing/awal-390.webp) | [Coba A](http://localhost:4323/)                                                                                                              | [Coba B](http://localhost:4324/)                                                                                                                                      |
| Pembuka                                          | “Teman cerdik untuk usaha kecilmu.” Jalan kampung menghubungkan janji produk dengan demo.                                                     | “Laku 20 es teh. Untung berapa?” Gerobak Bu Rina memulai cerita yang diteruskan demo Catetin.                                                                         |
| Konsekuensi                                      | Lebih cepat mengenalkan cakupan produk. Ajakan kedua menuju cara kerja, sehingga pengunjung perlu menemukan sendiri contoh yang ingin dicoba. | **Coba hitung** langsung memilih dan memfokuskan Catetin. Bisa memberi kesan awal bahwa BANTUIN terutama untuk pembukuan. Tiga modul lain tetap bisa dipilih di demo. |
| Performa median                                  | Lighthouse 100, LCP 1,059 detik. Tambahan 3,1 KiB JS dan CSS gzip dibanding versi awal. CLS 0,0240.                                           | Lighthouse 100, LCP 1,059 detik. Tambahan 3,6 KiB. CLS 0,0015.                                                                                                        |

**Coba alur B.** Tekan **Coba hitung**, pilih kalimat penjualan es teh, tinjau draf, lalu tekan **Simpan 2 transaksi**. Demo menampilkan Rp100.000 masuk, Rp30.000 keluar dan Rp70.000 untung. Tidak ada permintaan AI pada alur ini. Garis oranye menandai kata kunci sekali. Preferensi pengurangan gerak menonaktifkan animasi ini dan Lenis.

## Bukti per ukuran

| Tampilan        | Versi awal Checkpoint B              | A                              | B                              |
| --------------- | ------------------------------------ | ------------------------------ | ------------------------------ |
| Beranda 320 px  | [Awal](bukti/beranda/awal-320.webp)  | [A](bukti/beranda/a-320.webp)  | [B](bukti/beranda/b-320.webp)  |
| Beranda 390 px  | [Awal](bukti/beranda/awal-390.webp)  | [A](bukti/beranda/a-390.webp)  | [B](bukti/beranda/b-390.webp)  |
| Beranda 430 px  | [Awal](bukti/beranda/awal-430.webp)  | [A](bukti/beranda/a-430.webp)  | [B](bukti/beranda/b-430.webp)  |
| Beranda 1440 px | [Awal](bukti/beranda/awal-1440.webp) | [A](bukti/beranda/a-1440.webp) | [B](bukti/beranda/b-1440.webp) |
| Hero 320 px     | [Awal](bukti/landing/awal-320.webp)  | [A](bukti/landing/a-320.webp)  | [B](bukti/landing/b-320.webp)  |
| Hero 390 px     | [Awal](bukti/landing/awal-390.webp)  | [A](bukti/landing/a-390.webp)  | [B](bukti/landing/b-390.webp)  |
| Hero 430 px     | [Awal](bukti/landing/awal-430.webp)  | [A](bukti/landing/a-430.webp)  | [B](bukti/landing/b-430.webp)  |
| Hero 1440 px    | [Awal](bukti/landing/awal-1440.webp) | [A](bukti/landing/a-1440.webp) | [B](bukti/landing/b-1440.webp) |

## Batas keputusan

- Dua pilihan dapat disetujui terpisah. Galeri membuka A dengan A dan B dengan B. Kombinasi rekomendasi dapat ditinjau dengan membuka [Beranda A](http://localhost:4323/app) dan [hero B](http://localhost:4324/) di dua tab.
- Hero B mengusulkan perubahan judul dan tautan kedua dari brief. **Coba BANTUIN** tetap aksi utama. Tujuan “Cara kerja” tetap tersedia di navigasi landing.
- Beranda berlabel **Contoh** menghitung angka dan progres dari data demo yang sama untuk A dan B. Tanggal mengikuti contoh. Mencatat transaksi lain di modul pratinjau tidak memperbarui ringkasan contoh. Kondisi awal, rencana lengkap, pengingat dan data tersimpan tetap ada di [aplikasi Checkpoint B](http://localhost:4320/app). Semua itu perlu dipertahankan saat mengintegrasikan arah yang disetujui.
- [Pengukuran Beranda berisi data](pengujian.md) menemukan risiko performa dan struktur daftar di versi awal. Skor 100 pada Beranda contoh belum mengukur integrasi data.
- Pekerjaan berhenti di C1. Persetujuan yang diperlukan adalah pilihan **Beranda A atau B** dan **hero A atau B**. Belum ada perubahan aplikasi produksi atau pekerjaan C2–C4 dalam tahap ini.

# Pengujian aplikasi C2-B

[Laporan untuk owner](README.md) · [Galeri](galeri.md) · [Lighthouse per putaran](lighthouse.csv) · [Pengukuran layout](layar.csv) · [Pemeriksaan axe](aksesibilitas.csv)

## Versi dan lingkungan

Pengujian lokal pada 23 Desember 2026, branch `develop`, HEAD `bfd8009fb398e11ecde8bc574af2076985dd658e`. Working tree sudah berisi hasil checkpoint sebelumnya saat C2-B dimulai. Salinan build produksi sebelum edit disajikan di port 4325 selama pengukuran. Hasil akhir memakai port 4320. Keduanya menggunakan server Express yang sama dalam mode demo. Fixture dimuat ke profil browser terpisah. Bukti hanya memuat hasil ukur dan tangkapan layar.

## Perjalanan yang diperiksa

| Bagian | Pemeriksaan dan hasil |
| --- | --- |
| Beranda | Sapaan pertama, buku kosong setelah melewati sapaan, catatan pribadi, data lama, data terisi dan perubahan langsung. Nol transaksi usaha pada minggu ini saja tidak cukup untuk menyimpulkan akun kosong. |
| Catetin | Chat demo → cek draf → batal dengan Escape tanpa transaksi tersimpan. Simpan dua transaksi → periksa laporan dan muat ulang. Pencatatan manual, riwayat, laporan dan HPP tetap berfungsi secara offline dalam uji browser. |
| Riwayat | Pada 7.300 transaksi, mula-mula 40 baris, lalu 80 sesudah Tampilkan lagi. Pencarian “Nasi kuning” mengembalikan 1.946 kecocokan dengan 40 baris awal. Pencarian tanpa hasil tidak mengubah data. Pada dua catatan, Escape mengembalikan fokus ke Edit es teh. Hapus gula → Urungkan mengembalikan jumlah catatan menjadi dua. |
| Cekin | Tujuh tahap dengan satu pertanyaan per layar. Fokus pindah ke pertanyaan dan Tab mencapai jawaban pertama. Tombol kembali mempertahankan pilihan. Vitest memeriksa tafsir parsial, termasuk satu pertanyaan tersisa di tengah urutan asli. Kartu dan 12 tautan tindakan tetap tersedia saat ringkasan AI gagal. |
| Ramein | Input dan validasi, diskon dari HPP, draf, edit, salin WhatsApp ke clipboard, empat tab, tiga caption dan tujuh hari kalender. Simulasi HTTP 503 pada permintaan awal dan pembuatan ulang di 320, 390 dan 1440 px. Draf yang sudah diedit tetap dapat dibaca setelah gangguan. Coba lagi berhasil dan konten hanya tersimpan setelah konfirmasi. |
| Siapin | Produksi menampilkan Ringkasan Usaha dan pesan saat panduan kosong. Data dua transaksi menampilkan rata-rata pemasukan Rp100.000. Mode pengembangan memakai entri contoh yang diberi label. Status Siap pada satu item NIB menghasilkan 100% dan bertahan setelah muat ulang di sembilan lebar layar. Uji Vitest memeriksa tautan ke berkas berikutnya dan Ringkasan Usaha. Ini pengujian UI, tanpa verifikasi persyaratan legal. |
| Cilin dan navigasi | Pintasan chat, respons demo, panel samping dan buka-tutup panel. Lima tab utama, indikator 250 ms, deep link, refresh, Back/Forward, sentuhan dan Enter. Uji 320 px dengan inset bawah simulasi 34 px dan ruang layar menyusut hingga tinggi 275 px. |
| Gerak | Animasi pertanyaan terukur 0,25 detik pada preferensi normal dan 0 detik pada reduced motion. Indikator nav tetap sejajar dan tidak mengubah posisi baris. Tidak ada animasi baru berulang pada karakter. |

## Bukti responsif dan aksesibilitas

- Chromium melalui Playwright, locale Indonesia dan zona waktu Asia/Jakarta. Ukuran 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900, 1920 × 1080. Emulasi sentuh untuk lebar sampai 768 px dan pengujian terpisah untuk sentuhan pada tampilan desktop.
- Setiap lebar menjalani 19 kondisi UI, termasuk langkah bahan HPP, pertanyaan dan hasil Cekin, keempat jenis konten Ramein dan rute panduan yang belum tersedia. Teks dibesarkan dengan mengatur ukuran font akar menjadi 200%. Total 342 kombinasi. Pengukuran horizontal membandingkan lebar dokumen dengan viewport dan lebar isi dengan lebar elemen di dalam konten utama. Kontrol masukan, elemen tersembunyi dan area gulir internal yang disengaja dipisahkan dari pengukuran elemen. Kolom terakhir CSV mengukur kotak tautan, tombol dan summary yang tampil pada skala normal.
- Axe memeriksa aturan WCAG 2.0, 2.1 dan 2.2 tingkat A dan AA yang tersedia dalam konfigurasi uji. Sebanyak 16 keadaan di 320 dan 1440 px termasuk lembar konfirmasi, input dan kalender. Tidak ada pelanggaran yang dilaporkan. Perlu verifikasi langsung dengan TalkBack, VoiceOver dan keyboard sistem di perangkat fisik.

## Pengukuran performa

Windows, AMD Ryzen 7 8845HS, Chrome headless 159, Lighthouse 13.9.1. Simulasi mobile 412 × 823, DPR 1,75, RTT 150 ms, 1.638,4 Kbit/detik dan perlambatan CPU 4×. Setiap putaran memakai proses serta profil Chrome baru dengan kondisi IndexedDB dan localStorage yang ditentukan sebelumnya. Layanan AI berjalan dalam mode demo. Jalur unduhan aplikasi memakai build Vite produksi.

| Profil | Keadaan sebelum membuka /app |
| --- | --- |
| baru | Belum melewati sapaan. |
| kosong | Sapaan sudah dilewati, tanpa transaksi atau hasil Cekin. |
| isi | Hasil Cekin dan dua transaksi demo terkonfirmasi. Penjualan 20 es teh seharga Rp5.000 per gelas dan belanja gula Rp30.000 menghasilkan laba Rp70.000. |
| besar | Hasil Cekin yang sama dan 365 hari × 20 transaksi sintetis yang lolos skema. Dari 60 catatan minggu berjalan, satu bersifat pribadi. Pemasukan Rp1.250.000, pengeluaran Rp192.500 dan laba Rp1.057.500 sesuai perhitungan bersama. |

**Cara membaca lighthouse.csv**

- `sesi=awal` memuat pengukuran terpisah sebelum dan selama penyempurnaan. Enam putaran untuk profil kosong dan tiga untuk setiap profil lain. Satu percobaan tanpa penanda navigasi di Chrome diulang karena tidak menghasilkan laporan. Indeks kinerja mesin median turun dari 2.659 menjadi 1.551 antarblok. Skor dari sesi ini tetap disertakan sebagai bukti variasi. Build antara kemudian diganti sehingga data gzip yang tidak tersedia dibiarkan kosong.
- `sesi=pasang` membandingkan salinan C2-A dan build akhir C2-B secara berurutan per profil dengan urutan pertama dibalik antarprofil dan antarputaran. Tiga pasang per profil Beranda dan tiga pasang per modul dengan data profil isi. Rute Cekin membuka hasil terakhir. Rute Siapin menggunakan keadaan produksi. Percobaan tanpa penanda navigasi diulang dengan konfigurasi sama.
- `versi=awal` adalah C2-A dan `versi=akhir` adalah C2-B pada sesi yang bersangkutan. `skor` dan `akses` memakai skala 100. `lcp` dan `tbt` berasal dari simulasi. `fcpAsli` dan `lcpAsli` berasal dari jejak browser lokal sebelum simulasi. Semua waktu dalam milidetik. `cls` adalah pergeseran layout tanpa satuan. `mesin` berasal dari `environment.benchmarkIndex` dan `gzip` adalah jumlah byte JS dan CSS yang diminta serta dikompresi per berkas, tanpa font atau gambar.
- Pada pengukuran awal, tiga dari enam putaran kosong C2-A menghasilkan LCP simulasi 5.649, 5.750 dan 5.715 ms. Teks saran Cilin muncul 17, 16 dan 17 ms setelah FCP di jejak browser. Elemen yang sama muncul bersamaan dengan FCP pada tiga putaran lain. Kode lokal `@paulirish/trace_engine/models/trace/lantern/metrics/LargestContentfulPaint.js` memakai graf FCP untuk LCP teks pada frame sama. Jika berbeda, graf pesimistis juga mempertimbangkan jaringan dan pekerjaan layout hingga LCP. Ini menjelaskan sensitivitas simulasi terhadap selisih satu frame. Tidak ditemukan bukti bahwa gerak navigasi menyebabkan lonjakan.
- Pembacaan awal memeriksa paling banyak satu kunci dari setiap tabel transaksi dan Cekin apabila laporan mingguan tidak berisi transaksi usaha. Hanya bila keduanya kosong, saran awal tersedia bersama buku. Batas tunggu 200 ms dan pembacaan reaktif dipertahankan. Catatan lama, transaksi pribadi dan rencana yang sudah ada tetap diperiksa. Ini menghindari kesimpulan keliru saat data belum siap.

### Mengapa skor simulasi dan waktu tampil lokal bisa berbeda

Cuplikan putaran pertama dari Lighthouse di bawah memperlihatkan kemajuan pemuatan lokal. Pada 750 ms, C2-B sudah menjelaskan bahwa Ramein sedang dimuat dan menampilkan navigasi, sementara layar C2-A masih berwarna krem. Cekin pada saat yang sama sudah menampilkan navigasi di kedua versi. C2-B juga memberi tahu pengguna bahwa Cekin sedang dibuka. Pada 1.500 ms, kedua versi menampilkan konten.

| Rute | Waktu | Sebelum | Sesudah |
| --- | ---: | --- | --- |
| Cekin | 750 ms | [C2-A](bukti/cekin/lh-awal-750.jpg) | [C2-B](bukti/cekin/lh-akhir-750.jpg) |
| Cekin | 1500 ms | [C2-A](bukti/cekin/lh-awal-1500.jpg) | [C2-B](bukti/cekin/lh-akhir-1500.jpg) |
| Ramein | 750 ms | [C2-A](bukti/ramein/lh-awal-750.jpg) | [C2-B](bukti/ramein/lh-akhir-750.jpg) |
| Ramein | 1500 ms | [C2-A](bukti/ramein/lh-awal-1500.jpg) | [C2-B](bukti/ramein/lh-akhir-1500.jpg) |

Pada putaran ini, teks terbesar Ramein berpindah dari pengantar ke petunjuk klaim. FCP dan LCP lokal C2-A terjadi bersamaan pada 1.397 ms. Pada C2-B, FCP tercatat pada 317 ms dan LCP pada 1.134 ms, sementara perkiraan LCP naik dari 1.070 menjadi 6.175 ms. Untuk Cekin, pekerjaan gaya dan layout pada putaran ini bertambah dari 820 menjadi 1.032 ms menurut audit main thread. TBT meningkat dari 458 ke 549 ms. Ini alasan untuk memeriksa biaya render dan urutan pemuatan secara terpisah. Menyembunyikan status memuat akan menghilangkan informasi yang berguna bagi pengguna.

## Regresi yang ditemukan dan ditangani

- Putaran awal Playwright meloloskan 32 dari 34 skenario. Jejak Chromium menunjukkan permintaan JS Ramein kedua setelah kegagalan pramuat yang disusul selesainya CSS. Pengujian kini memutus unduhan modul selama seluruh navigasi pertama, lalu memulihkannya sebelum Muat ulang. Pemeriksaan pesan, tautan ke Beranda dan pemulihan tetap berlaku.
- Satu skenario panel Cilin sempat mencapai batas laju demo. Uji tambahan HTTP 503 kini memakai respons fixture lokal juga untuk percobaan ulang. Pengujian integrasi Ramein dan Cilin tetap menggunakan server demo. Batas server tidak berubah.
- Tautan menuju Ramein di Tutup Toko semula memiliki tinggi 24 px. Pemeriksaan diulang setelah area sentuh dibesarkan. Pada 320 px dengan teks besar, kolom chat mengikuti guliran agar tidak menutupi percakapan. Lembar konfirmasi dapat digulir beserta judulnya.
- Hasil akhir perintah proyek tercantum di [laporan](README.md). Semua pengujian lokal memakai data terisolasi. Belum ada pengukuran dari perangkat pengguna nyata atau INP lapangan.

## Berkas C2-B

Daftar ini memisahkan perubahan C2-B dari pekerjaan sebelumnya yang masih berada di working tree. Selain 32 berkas implementasi dan tujuh berkas pengujian, [peta SDD](../SDD.md) mencantumkan folder ini. Laporan, galeri, tabel hasil dan satu folder bukti per modul berada di `docs/checkpoint-c2b/`.

### Fondasi

- [`apps/web/src/app/shell.css`](../../apps/web/src/app/shell.css)
- [`apps/web/src/components/umum/KepalaModul.tsx`](../../apps/web/src/components/umum/KepalaModul.tsx)
- [`apps/web/src/components/umum/umum.css`](../../apps/web/src/components/umum/umum.css)
- [`apps/web/src/main.tsx`](../../apps/web/src/main.tsx)

### Beranda

- [`apps/web/src/__tests__/beranda/Beranda.test.tsx`](../../apps/web/src/__tests__/beranda/Beranda.test.tsx)
- [`apps/web/src/components/beranda/BukuWarung.tsx`](../../apps/web/src/components/beranda/BukuWarung.tsx)
- [`apps/web/src/components/beranda/beranda.css`](../../apps/web/src/components/beranda/beranda.css)
- [`apps/web/src/routes/beranda/Beranda.tsx`](../../apps/web/src/routes/beranda/Beranda.tsx)
- [`apps/web/src/routes/beranda/ringkasan.ts`](../../apps/web/src/routes/beranda/ringkasan.ts)

### Catetin

- [`apps/web/src/__tests__/catetin/Riwayat.test.tsx`](../../apps/web/src/__tests__/catetin/Riwayat.test.tsx)
- [`apps/web/src/components/catetin/RingkasanHariIni.tsx`](../../apps/web/src/components/catetin/RingkasanHariIni.tsx)
- [`apps/web/src/components/catetin/catetin.css`](../../apps/web/src/components/catetin/catetin.css)
- [`apps/web/src/routes/catetin/CatatChat.tsx`](../../apps/web/src/routes/catetin/CatatChat.tsx)
- [`apps/web/src/routes/catetin/CatatManual.tsx`](../../apps/web/src/routes/catetin/CatatManual.tsx)
- [`apps/web/src/routes/catetin/Catetin.tsx`](../../apps/web/src/routes/catetin/Catetin.tsx)
- [`apps/web/src/routes/catetin/Hpp.tsx`](../../apps/web/src/routes/catetin/Hpp.tsx)
- [`apps/web/src/routes/catetin/Laporan.tsx`](../../apps/web/src/routes/catetin/Laporan.tsx)
- [`apps/web/src/routes/catetin/Riwayat.tsx`](../../apps/web/src/routes/catetin/Riwayat.tsx)
- [`apps/web/src/routes/catetin/TutupToko.tsx`](../../apps/web/src/routes/catetin/TutupToko.tsx)

### Cekin

- [`apps/web/src/__tests__/cekin/Cekin.test.tsx`](../../apps/web/src/__tests__/cekin/Cekin.test.tsx)
- [`apps/web/src/components/cekin/cekin.css`](../../apps/web/src/components/cekin/cekin.css)
- [`apps/web/src/routes/cekin/Cekin.tsx`](../../apps/web/src/routes/cekin/Cekin.tsx)

### Ramein

- [`apps/web/src/__tests__/ramein/Ramein.test.tsx`](../../apps/web/src/__tests__/ramein/Ramein.test.tsx)
- [`apps/web/src/components/ramein/HasilKonten.tsx`](../../apps/web/src/components/ramein/HasilKonten.tsx)
- [`apps/web/src/components/ramein/PromoAman.tsx`](../../apps/web/src/components/ramein/PromoAman.tsx)
- [`apps/web/src/components/ramein/ramein.css`](../../apps/web/src/components/ramein/ramein.css)
- [`apps/web/src/routes/ramein/Ramein.tsx`](../../apps/web/src/routes/ramein/Ramein.tsx)
- [`apps/web/src/routes/ramein/RiwayatKonten.tsx`](../../apps/web/src/routes/ramein/RiwayatKonten.tsx)

### Siapin

- [`apps/web/src/__tests__/siapin/Checklist.test.tsx`](../../apps/web/src/__tests__/siapin/Checklist.test.tsx)
- [`apps/web/src/components/siapin/siapin.css`](../../apps/web/src/components/siapin/siapin.css)
- [`apps/web/src/routes/siapin/Checklist.tsx`](../../apps/web/src/routes/siapin/Checklist.tsx)
- [`apps/web/src/routes/siapin/DaftarTujuan.tsx`](../../apps/web/src/routes/siapin/DaftarTujuan.tsx)
- [`apps/web/src/routes/siapin/RingkasanUsaha.tsx`](../../apps/web/src/routes/siapin/RingkasanUsaha.tsx)
- [`apps/web/src/routes/siapin/Siapin.tsx`](../../apps/web/src/routes/siapin/Siapin.tsx)

### Cilin

- [`apps/web/src/components/cilin/ChatUmum.tsx`](../../apps/web/src/components/cilin/ChatUmum.tsx)
- [`apps/web/src/components/cilin/cilin.css`](../../apps/web/src/components/cilin/cilin.css)
- [`apps/web/src/routes/cilin/ChatCilin.tsx`](../../apps/web/src/routes/cilin/ChatCilin.tsx)

### Perjalanan lintas modul

- [`apps/web/e2e/alur.spec.ts`](../../apps/web/e2e/alur.spec.ts)
- [`apps/web/e2e/catetin.spec.ts`](../../apps/web/e2e/catetin.spec.ts)

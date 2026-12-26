# BANTUIN: Product Requirements Document (PRD)

| | |
|---|---|
| **Produk** | BANTUIN, asisten AI untuk UMKM (modul Cekin, Ramein, Catetin, Siapin; maskot Cilin) |
| **Versi / status** | 0.4, draf kerja (disesuaikan dengan dokumen konsep) |
| **Tanggal** | 21 Desember 2026 |
| **Konteks** | Kompetisi VibeIT 2026 (Vibe Coding Landing Page UMKM), Informatics Expo UII 2026 |
| **Batas pengumpulan karya** | 31 Desember 2026, pukul 23.00 WIB |
| **Pemilik dokumen** | Tim BANTUIN (isi nama tim dan sekolah) |
| **Dokumen terkait** | [`SDD.md`](SDD.md) (rancangan teknis), [`API.md`](API.md) (kontrak API), [`ADR.md`](ADR.md) (keputusan arsitektur), [`DESIGN.md`](DESIGN.md) (desain antarmuka), [`design-brief.md`](design-brief.md) (tema visual), `BANTUIN_Dokumen_Konsep.pdf` (konsep dan riset) |

> Catatan penting: seluruh angka target pada dokumen ini adalah **target rancangan**, bukan hasil yang sudah dicapai.

---

## 1. Ringkasan produk

**BANTUIN** adalah aplikasi web berbahasa Indonesia sehari-hari yang membantu pemilik UMKM melalui obrolan dengan maskot **Cilin** (kancil kecil yang cerdik). Aplikasi ini memiliki empat modul yang saling terhubung:

| Modul | Fungsi inti | Masalah yang dijawab |
|---|---|---|
| **Cekin** | Kuesioner singkat, kartu kondisi usaha, rencana aksi 30 hari | Bingung harus mulai dari mana |
| **Ramein** | Deskripsi produk, caption, teks promo WhatsApp, kalender konten 7 hari | Sulit memasarkan dan membuat konten |
| **Catetin** | Pencatatan transaksi lewat chat, laporan laba-rugi, kalkulator HPP dan saran harga | Tidak tahu untung-rugi, harga asal-asalan |
| **Siapin** | Checklist dokumen, panduan langkah, Ringkasan Usaha | Berkas legalitas dan pembiayaan belum siap |

Sebuah **landing page** dibangun di akhir sebagai pintu masuk dan etalase karya untuk juri.

---

## 2. Latar belakang dan masalah

Rincian riset ada di dokumen konsep. Ringkasan temuan yang dipakai sebagai dasar produk:

| Masalah | Temuan | Sumber (lihat konsep) |
|---|---|---|
| Pemasaran dan akses pasar | 70,2% dari 1.500 pemilik UMKM bermasalah saat memasarkan produk (DSInnovate, 2023). 35% terkendala akses pasar, pemasaran, promosi (Apindo 2023, 1.083 responden). 29% sulit membuat konten dan 24% bingung memilih channel (riset MarkPlus, era pandemi) | [1] [2] [4] |
| Permodalan | 51% terkendala akses modal (Apindo 2023). BI: 69% membiayai usaha dari modal sendiri atau keluarga | [1] [3] |
| Literasi dan kesiapan digital | 30,9% kesulitan mengadopsi digital (DSInnovate). Literasi digital dan finansial rendah menjadi hambatan utama adopsi AI. Lebih dari 90% UMKM disebut belum memanfaatkan AI (Menteri UMKM, Juli 2026) | [2] [17] [18] |
| Administrasi dan legalitas | Pembukuan, syarat administratif, dan bisnis yang menyatu dengan keperluan rumah tangga menjadi kendala. Akses KUR memerlukan NIB | [14] [22] |

**Akar masalah:** Analisis Litbang Kompas menyebut persoalan UMKM berakar dari minimnya pembeli, sehingga tambahan modal tidak banyak berarti bila pasarnya lemah [5]. Karena itu produk memprioritaskan **pemasaran (Ramein)** dan **pengelolaan keuangan (Catetin)**.

**Batasan data yang harus disebut jujur di semua materi publik:**
- Angka 77,5% UMKM tanpa laporan keuangan berasal dari data 2013. Pakai sebagai gambaran historis.
- Angka 80%, 70%, 25% berasal dari sampel satu program pendampingan, bukan angka nasional.
- Survei Lalamove (36,8% memakai AI) hanya mencakup pengguna layanan Lalamove.
- Hubungan "pembukuan rapi, lalu kredit disetujui" belum konsisten di riset. Satu studi menemukan pengaruh positif, studi lain di Yogyakarta tidak menemukan pengaruh signifikan. **Produk tidak boleh menjanjikan akses kredit.**

---

## 3. Tujuan, non-tujuan, dan metrik

### 3.1 Tujuan

| ID | Tujuan |
|---|---|
| G1 | Pemilik UMKM dapat **mencatat transaksi pertamanya dalam kurang dari 60 detik** tanpa membuat akun |
| G2 | Pemilik UMKM dapat menghasilkan **draf konten promosi siap pakai** dari data produk tanpa menulis perintah AI |
| G3 | Pemilik UMKM dapat mengetahui **HPP dan harga jual yang disarankan** untuk satu produk |
| G4 | Pemilik UMKM mengetahui **dokumen apa yang masih kurang** untuk tujuan tertentu (KUR, halal, PIRT) |
| G5 | Karya memenuhi seluruh ketentuan dan kriteria penilaian VibeIT 2026 dan siap dikumpulkan sebelum batas waktu |

### 3.2 Non-tujuan (versi ini)

- Tidak memproses atau menjamin persetujuan pinjaman, dan tidak membuat "skor kelayakan kredit".
- Tidak memproses pembayaran atau menyimpan data rekening, kartu, atau identitas.
- Tidak ada akun pengguna, login, atau sinkronisasi antarperangkat (data tersimpan di perangkat).
- Tidak ada marketplace atau etalase transaksi. Etalase ditangani oleh landing page.
- Tidak ada pembuatan gambar atau foto produk oleh AI.
- Tidak ada aplikasi native. Cukup web yang mobile-first dan dapat dipasang (PWA).
- Tidak menggantikan akuntan, konsultan pajak, atau penasihat hukum.

### 3.3 Metrik keberhasilan (target rancangan)

| Metrik | Target | Cara mengukur |
|---|---|---|
| Waktu hingga transaksi pertama tersimpan | ≤ 60 detik (median) | Uji pengguna, minimal 5 orang |
| Akurasi parsing transaksi | ≥ 90% pada tingkat field, pada set uji 30 kalimat | Skrip evaluasi (lihat SDD) |
| Akurasi perhitungan (laba-rugi, HPP) | 100% sama dengan hitungan manual | Unit test |
| Penyelesaian tugas utama tanpa bantuan | ≥ 4 dari 5 penguji | Skenario uji pengguna |
| Kecepatan muat halaman pertama (4G sedang) | LCP ≤ 2,5 detik | Lighthouse |
| Skor Lighthouse mobile | Performance ≥ 90, Accessibility ≥ 95 | Lighthouse |
| Tautan pengumpulan | 100% dapat dibuka dari akun lain tanpa izin | Uji manual sebelum kirim |

---

## 4. Pengguna dan konteks

**Pengguna utama:** pemilik atau pengelola UMKM mikro (usaha rumahan, warung, reseller, jasa kecil) yang berjualan sendiri atau dengan 1 sampai 4 pekerja, memakai ponsel Android, dan terbiasa dengan WhatsApp.

**Pengguna sekunder:** juri VibeIT yang menilai karya, serta pendamping UMKM (guru, mahasiswa KKN, pegiat komunitas).

### Persona ilustratif (fiktif, perlu divalidasi lewat wawancara)

| Persona | Gambaran | Kebutuhan utama |
|---|---|---|
| **Bu Rina**, 42 | Dimsum rumahan, jual lewat grup WhatsApp, belum pernah mencatat | Tahu untung per porsi, caption promo mingguan |
| **Pak Dedi**, 35 | Kedai kopi kecil, pakai QRIS, tulis penjualan di buku | Catat cepat tanpa mengetik banyak, laporan bulanan |
| **Kak Sinta**, 22 | Reseller pakaian di Instagram | Ide konten rutin, harga jual yang tidak rugi |

**Konteks penggunaan:** ponsel layar kecil (360 px), satu tangan, di sela melayani pembeli, sinyal tidak stabil. Keterampilan digital terbatas, sehingga **tidak boleh ada kewajiban menulis prompt**.

---

## 5. Prinsip produk

1. **Chat dulu, bahasa sehari-hari.** Semua modul dapat dijalankan lewat Cilin dan formulir terpandu.
2. **AI menafsirkan dan menulis, kode menghitung.** Angka tidak pernah dihitung oleh AI.
3. **Konfirmasi sebelum menyimpan.** Hasil AI selalu ditampilkan dan dapat diedit sebelum tersimpan.
4. **Jujur soal ketidakpastian.** Cilin berkata tidak yakin dan mengarahkan ke sumber resmi, bukan mengarang.
5. **Data minimal dan lokal.** Data usaha disimpan di perangkat pengguna. Hanya teks yang diperlukan dikirim ke AI.
6. **Ringan dan mobile-first.** Berfungsi di perangkat sederhana dan koneksi lemah.
7. **Tidak berlebihan klaim.** Tidak menjanjikan kenaikan penjualan atau persetujuan kredit.
8. **Draf, bukan keputusan.** Pemilik usaha selalu memegang keputusan akhir.

---

## 6. Ruang lingkup dan prioritas

| Prioritas | Isi |
|---|---|
| **Harus ada (Must)** | Chat Cilin dengan 4 ekspresi; Catetin (catat lewat chat, laporan, HPP dan saran harga); Ramein (deskripsi, 3 caption, teks WhatsApp, kalender 7 hari); Cekin (kuesioner, kartu kondisi, rencana 30 hari); data lokal, ekspor, dan hapus data; mode demo; landing page |
| **Sebaiknya ada (Should)** | Siapin versi ringan: checklist untuk 2 sampai 3 tujuan dan Ringkasan Usaha; PWA dapat dipasang; kalender konten dapat disalin per hari; **Tutup Toko** (rekap harian + promo besok), **Promo Aman** (batas diskon dari HPP), dan **input suara** di Catetin (ditambahkan v0.3, disetujui 22 Des); tombol **Kelola usaha** untuk landing page UMKM (v0.5, disetujui 26 Des) |
| **Bila sempat (Could)** | Unggah foto produk untuk bahan deskripsi; ekspor laporan ke PDF; mode gelap; pengingat mingguan |
| **Tidak sekarang (Won't)** | Akun dan sinkronisasi; pembayaran; pembuatan gambar AI; multi-bahasa daerah |

---

## 7. Alur pengguna (end-to-end)

1. Pengguna membuka landing page, memahami masalah dan solusi, lalu menekan **Coba BANTUIN**.
2. Cilin menyapa dan menawarkan **Cekin** (bisa dilewati). Pengguna menjawab 7 pertanyaan singkat.
3. **Kartu Kondisi Usaha** muncul dengan 4 area dan rencana aksi 30 hari. Tombol mengarah ke modul yang relevan.
4. Pengguna memakai **Catetin** (catat penjualan lewat chat), lalu **Ramein** (bikin konten untuk produk), lalu **Siapin** (cek dokumen dan unduh Ringkasan Usaha).
5. Beranda menampilkan ringkasan mingguan dan saran langkah berikutnya dari Cilin.
6. Sore hari, pengguna menjalankan **Tutup Toko**: melengkapi catatan hari ini (ketik atau suara), melihat untung hari ini dan produk andalan, lalu mendapat teks promo WhatsApp untuk besok dengan diskon yang masih untung (**Promo Aman**). Inilah benang merah antarmodul: catat → tahu untung → promo yang tidak bikin rugi.

---

## 8. Kebutuhan fungsional

Format: **ID**, kebutuhan, prioritas (M = Must, S = Should, C = Could), dan kriteria penerimaan (KP).

### 8.1 Platform dan Cilin (UMU)

| ID | Kebutuhan | Prio | Kriteria penerimaan |
|---|---|---|---|
| UMU-01 | Pengguna dapat langsung memakai aplikasi tanpa akun atau login | M | Dari halaman pertama sampai transaksi tersimpan tidak ada layar login |
| UMU-02 | Cilin hadir sebagai gelembung chat di setiap modul dan dapat dibuka dari tab Cilin | M | Chat dapat dibuka dari semua layar utama |
| UMU-03 | Cilin menampilkan 4 ekspresi sesuai keadaan: senang, berpikir, berhasil, ragu | M | Ekspresi *berpikir* tampil saat permintaan AI berjalan; *berhasil* saat data tersimpan; *ragu* saat Cilin tidak yakin atau terjadi galat |
| UMU-04 | Data usaha tersimpan di perangkat pengguna dan tetap ada setelah aplikasi ditutup | M | Muat ulang halaman tidak menghilangkan data |
| UMU-05 | Pengguna dapat **mengekspor** seluruh data (berkas JSON) dan **menghapus** seluruh data | M | Ekspor menghasilkan berkas yang dapat diimpor kembali; hapus meminta konfirmasi dan mengosongkan data |
| UMU-06 | Pengguna dapat **mengimpor** berkas ekspor | S | Impor memulihkan seluruh data dari berkas ekspor valid; berkas tidak valid ditolak dengan pesan jelas |
| UMU-07 | **Mode demo**: aplikasi dapat berjalan dengan data contoh dan jawaban AI tersimpan bila layanan AI tidak tersedia | M | Dengan `DEMO_MODE` aktif, seluruh alur demo berjalan tanpa panggilan AI |
| UMU-08 | Setiap hasil yang dibuat AI diberi penanda "Dibuat dengan bantuan AI" pada layar hasilnya | M | Penanda terlihat pada hasil Ramein, rencana Cekin, dan jawaban Siapin |
| UMU-09 | Aplikasi dapat dipasang ke layar utama (PWA) dan membuka halaman dasar saat luring | S | Halaman shell dan data lokal terbuka tanpa jaringan; fitur AI menampilkan pesan "perlu internet" |
| UMU-10 | Semua teks antarmuka berbahasa Indonesia sehari-hari | M | Tidak ada teks bahasa Inggris pada alur utama kecuali nama merek |
| UMU-11 | **Temuan Cilin**: saran di Beranda membaca catatan pengguna dan mendahulukan masalah yang terlihat, yaitu harga di bawah modal, penjualan turun, untung tipis, dan produk terlaris tanpa HPP | S | Temuan dan urutannya dihitung aturan di kode (SDD 7.2), bukan AI; penurunan hanya disebut bila datanya cukup; tiap temuan punya tombol ke tindakan yang sesuai |
| UMU-12 | **Tombol "Kelola usaha"** yang bisa dipasang di navbar landing page UMKM, baik buatan tim maupun yang sudah ada | S | Satu baris kode bisa disalin dari Pengaturan dan dipakai di HTML, React/Next.js/Vue, dan WordPress; tombol masuk ke navbar sendiri; hanya tampil di HP pemilik setelah ia membuka link khusus; kode tidak memuat data usaha |

### 8.2 Cekin (CEK)

| ID | Kebutuhan | Prio | Kriteria penerimaan |
|---|---|---|---|
| CEK-01 | Kuesioner 7 pertanyaan (pilihan ganda, beberapa bisa memakai kalimat bebas) yang dapat dilewati dan diulang. Daftar pertanyaan di SDD 7.4 | M | Selesai dalam ≤ 3 menit; tombol lewati tersedia di pertanyaan pertama |
| CEK-02 | Status 4 area (pemasaran, keuangan, legalitas, digital): *aman*, *perlu perhatian*, *prioritas*, dihitung oleh **aturan di kode** | M | Untuk kumpulan jawaban yang sama, hasil selalu identik; tabel aturan di SDD lolos uji unit |
| CEK-03 | Kartu Kondisi Usaha menampilkan status tiap area beserta alasan singkat | M | Setiap status memiliki satu kalimat alasan berbahasa sederhana |
| CEK-04 | Rencana aksi 30 hari: 4 minggu × 3 langkah (12 langkah), tiap langkah memiliki tombol ke modul terkait | M | Seluruh langkah berasal dari **katalog aksi** yang ditetapkan; tidak ada langkah ganda; langkah area prioritas muncul lebih dulu |
| CEK-05 | Kalimat bebas pengguna (misalnya "jual keripik lewat WA, belum pernah nyatat") dapat ditafsirkan menjadi jawaban terstruktur dan **dikonfirmasi pengguna** | S | Hasil tafsir ditampilkan untuk diedit sebelum dipakai |
| CEK-06 | Pengguna dapat mengulang Cekin dan melihat perbandingan dengan hasil sebelumnya | C | Riwayat minimal 2 hasil terakhir tersimpan |

### 8.3 Ramein (RAM)

| ID | Kebutuhan | Prio | Kriteria penerimaan |
|---|---|---|---|
| RAM-01 | Formulir terpandu: nama produk, keunggulan, harga, calon pembeli, nada bahasa (santai, sopan, ceria), klaim yang boleh disebut | M | Hanya nama produk dan harga yang wajib; tidak ada kolom "prompt" |
| RAM-02 | Menghasilkan **deskripsi produk** (≤ 60 kata) | M | Hasil muncul dalam ≤ 10 detik pada koneksi normal; dapat diedit |
| RAM-03 | Menghasilkan **3 caption** dengan gaya berbeda: santai, promo, bercerita | M | Tiga caption berbeda dan masing-masing ≤ 400 karakter |
| RAM-04 | Menghasilkan **teks promo WhatsApp** siap kirim | M | Berisi nama produk, harga, dan ajakan memesan; tombol Salin |
| RAM-05 | Menghasilkan **kalender konten 7 hari** (ide per hari, jenis konten, contoh teks pembuka) | M | Tujuh entri berurutan dengan jenis konten bervariasi (tidak semuanya promosi langsung) |
| RAM-06 | **Tidak mengarang klaim**: klaim seperti halal, BPOM, "terlaris", "tanpa pengawet" hanya boleh muncul bila diisi pengguna | M | Uji dengan 10 input tanpa klaim: nol klaim tambahan muncul |
| RAM-07 | Hasil dapat disalin, diedit, dan disimpan ke riwayat konten per produk | M | Hasil tersimpan di perangkat dan muncul kembali di daftar produk |
| RAM-08 | Rekomendasi kanal (WhatsApp, Instagram, marketplace) berdasarkan jenis usaha dan hasil Cekin | S | Rekomendasi disertai satu alasan singkat |
| RAM-09 | **Promo Aman**: bila produk punya HPP di Catetin, tampilkan batas diskon yang masih menyisakan untung (≥ 15% dari HPP) dan pilihan diskon 5% sampai batas itu; harga promo dikirim ke AI sebagai angka jadi | S | Batas diskon sama dengan hitungan `batasPromo`; diskon di luar batas tidak bisa dipilih; harga atau diskon di teks AI yang tidak ada di masukan memicu ulang lalu `perluTinjau`; tanpa HPP tampil ajakan menghitung HPP |

### 8.4 Catetin (CAT)

| ID | Kebutuhan | Prio | Kriteria penerimaan |
|---|---|---|---|
| CAT-01 | Pengguna mengetik transaksi dalam kalimat bebas, misalnya "tadi jual 20 es teh 5 ribuan, beli gula 30 ribu" | M | Cilin mengurai menjadi daftar transaksi terstruktur |
| CAT-02 | Format uang Indonesia dikenali: `5 ribuan`, `5rb`, `5k`, `lima ribu`, `Rp5.000`, `1,5 juta`, `seribu` | M | Semua format pada set uji dikenali dengan benar |
| CAT-03 | Layar **konfirmasi**: setiap transaksi ditampilkan sebagai baris yang dapat diedit atau dihapus sebelum disimpan | M | Tidak ada transaksi yang tersimpan sebelum pengguna menekan Simpan |
| CAT-04 | Bila kalimat ambigu (jumlah atau harga tidak jelas), Cilin **bertanya balik** satu pertanyaan, tidak menebak | M | Pada set uji kalimat ambigu, Cilin bertanya, bukan mengisi nilai karangan |
| CAT-05 | Input manual (formulir) sebagai alternatif chat | M | Transaksi dapat dicatat tanpa AI |
| CAT-06 | Kategori **usaha vs pribadi** pada setiap transaksi; transaksi pribadi tidak dihitung dalam laporan usaha | M | Laporan usaha mengabaikan transaksi bertanda pribadi |
| CAT-07 | Laporan **harian, mingguan, bulanan**: total pemasukan, pengeluaran, sisa uang, perkiraan untung jualan dari HPP, grafik, dan 5 pengeluaran terbesar | M | Angka laporan sama persis dengan hitungan manual pada data uji; sisa uang tidak pernah disebut untung; produk tanpa HPP disebut, tidak ditebak |
| CAT-08 | **Kalkulator HPP**: bahan (harga beli, jumlah beli, jumlah pakai), tenaga kerja, gas atau listrik, kemasan, penyusutan alat, jumlah hasil per batch | M | HPP per unit sesuai rumus di SDD; contoh hitung lolos uji unit |
| CAT-09 | **Saran harga jual** dari HPP dan persen untung pilihan pengguna, dibulatkan ke atas ke Rp500 terdekat, serta perbandingan dengan harga yang dipakai sekarang | M | Peringatan bila harga sekarang di bawah HPP |
| CAT-10 | Cilin menjelaskan hasil laporan atau HPP dengan kalimat sederhana (penjelasan oleh AI, angka dari kode) | S | Penjelasan hanya memuat angka yang diberikan kode; tidak ada angka baru |
| CAT-11 | Riwayat transaksi dapat dicari, diedit, dan dihapus | M | Perubahan langsung terlihat di laporan |
| CAT-12 | **Tutup Toko**: satu halaman berisi (1) rekap penjualan hari ini per produk + perkiraan untung dan sisa uang, dengan kolom tambah transaksi lewat sheet konfirmasi; (2) produk andalan (untung terbesar bila ada HPP, selain itu paling laku) dan teks promo WhatsApp untuk besok yang bisa diedit dan disalin; (3) tombol selesai. Kartu di Beranda | S | Angka rekap sama dengan `susunLaporan` harian; pemilihan andalan deterministik; teks promo tidak tersimpan tanpa tindakan pengguna; dapat diperagakan di mode demo |
| CAT-13 | **Input suara** di bilah chat Catetin dan Tutup Toko lewat pengenal suara bawaan browser (`id-ID`) | S | Ucapan hanya mengisi kolom, tidak terkirim otomatis; tombol tidak tampil bila browser tidak mendukung; pesan jelas bila izin mikrofon ditolak; catatan privasi saat mendengarkan (ADR-018) |

### 8.5 Siapin (SIA)

| ID | Kebutuhan | Prio | Kriteria penerimaan |
|---|---|---|---|
| SIA-01 | Checklist dokumen untuk tujuan **NIB, KUR, dan PIRT** (sertifikasi halal ditambahkan hanya bila isi basis pengetahuannya sudah diverifikasi), tiap dokumen berstatus *belum*, *sedang diurus*, *siap* | S | Status tersimpan dan persentase kesiapan tampil; tujuan tanpa entri KB terverifikasi tidak ditampilkan |
| SIA-02 | Panduan langkah demi langkah dalam bahasa sederhana, bersumber dari **basis pengetahuan yang dikurasi tim dari situs resmi** | S | Setiap entri memiliki tautan sumber resmi dan tanggal terakhir diverifikasi |
| SIA-03 | **Ringkasan Usaha** yang dapat diunduh/disalin: nama dan jenis usaha, lama usaha, produk utama, rata-rata penjualan bulanan (dari Catetin) | S | Angka berasal dari Catetin; lama usaha ditanyakan di sini bila belum ada di profil; pengguna dapat mengedit sebelum mengunduh |
| SIA-04 | Tanya-jawab Siapin **dibatasi pada basis pengetahuan**; bila jawaban tidak ada, Cilin menyatakan tidak yakin dan menunjuk sumber resmi | S | Pada set uji pertanyaan di luar basis pengetahuan, Cilin menolak menjawab dengan jujur |
| SIA-05 | Setiap halaman Siapin memuat peringatan agar persyaratan diperiksa ulang di situs resmi | S | Peringatan tampil di semua halaman Siapin |
| SIA-06 | **Tidak ada** skor kelayakan kredit, janji persetujuan, atau permintaan data sensitif | M | Tinjauan fitur memastikan tidak ada elemen tersebut |

### 8.6 Landing page (LAN)

| ID | Kebutuhan | Prio | Kriteria penerimaan |
|---|---|---|---|
| LAN-01 | Menjelaskan masalah dengan angka berikut tahun dan sumbernya. _Dulu 3 angka; jadi satu angka utama pada 26 Des 2026 supaya teks tidak menumpuk_ | M | Setiap angka yang tampil memiliki sumber dan tahun yang tertera |
| LAN-02 | Memperkenalkan Cilin dan keempat modul | M | Tiap modul memiliki satu kalimat manfaat dan ikon |
| LAN-03 | Menampilkan demo (video atau cuplikan) dan tombol **Coba BANTUIN** | M | Tombol membuka aplikasi dalam 1 klik |
| LAN-06 | **Demo interaktif** di bawah hero: pengunjung mencoba Catetin, Cekin, Ramein, dan Siapin dengan data contoh, tanpa memanggil AI dan tanpa menyimpan data | S | Angka di demo dihitung oleh fungsi `packages/shared` yang sama dengan aplikasi; label "Mode demo · tanpa AI" selalu tampil; dapat dipakai dengan keyboard |
| LAN-07 | Bagian "Cara kerja" yang mengikuti gulir (gerobak melewati empat langkah, ADR-019), dengan versi diam untuk `prefers-reduced-motion`. _Rumusan baru, menunggu pengesahan owner_ | C | Dengan gerak dimatikan, semua langkah langsung terbaca |
| LAN-04 | Menampilkan identitas tim, sekolah, tautan GitHub, dan penjelasan penggunaan AI | M | Seluruh tautan valid |
| LAN-05 | Responsif dan ringan | M | Lolos metrik Lighthouse pada bagian 3.3 |

---

## 9. Kebutuhan non-fungsional

| Kategori | Kebutuhan |
|---|---|
| **Kinerja** | Halaman pertama terbuka ≤ 2,5 detik (LCP) pada 4G sedang; respons AI umumnya ≤ 10 detik dengan indikator proses; ukuran awal JavaScript dijaga kecil (anggaran ditetapkan di SDD) |
| **Aksesibilitas** | Mengacu WCAG 2.2 AA: kontras teks ≥ 4,5:1, target sentuh ≥ 44 × 44 px, dapat dioperasikan dengan keyboard, label pada semua kolom, tidak mengandalkan warna saja, menghormati `prefers-reduced-motion` |
| **Kompatibilitas** | Chrome dan Edge versi stabil terbaru, Safari iOS terbaru, Android Chrome; layar 360 px sampai desktop |
| **Keandalan** | Gangguan AI tidak menghentikan pencatatan manual; pesan galat ramah dan ada tombol coba lagi; mode demo sebagai cadangan |
| **Keamanan** | Kunci API hanya di server; batas laju permintaan; validasi masukan; tidak ada rahasia di repositori publik |
| **Privasi** | Data usaha di perangkat; hanya teks yang relevan dikirim ke penyedia AI; log server tidak menyimpan isi percakapan; pengguna dapat menghapus semua data |
| **Kualitas AI** | Keluaran terstruktur divalidasi skema; temuan di luar skema ditolak; set uji evaluasi dijalankan sebelum rilis |
| **Hak cipta dan lisensi** | Font, ikon, dan aset memiliki lisensi yang jelas dan dicatat di README |

---

## 10. Kebijakan AI dan keselamatan konten

1. AI tidak melakukan perhitungan angka. Semua penjumlahan, laba-rugi, HPP, dan skor Cekin dihitung kode.
2. Setiap keluaran AI melewati validasi skema. Keluaran tidak valid diulang sekali, lalu ditampilkan sebagai galat ramah.
3. AI tidak boleh menambahkan klaim produk, sertifikasi, angka, atau janji yang tidak diberikan pengguna.
4. Jawaban Siapin hanya dari basis pengetahuan. Di luar itu, Cilin menyatakan tidak yakin.
5. Cilin tidak pernah meminta nomor rekening, PIN, kata sandi, atau nomor identitas. Bila pengguna menuliskannya, Cilin mengingatkan untuk tidak membagikannya.
6. Isi yang ditulis pengguna diperlakukan sebagai **data**, bukan perintah. Upaya memerintah Cilin keluar dari tugasnya diabaikan.
7. Hasil AI ditandai sebagai draf dan selalu dapat diedit.
8. Tidak memberi nasihat pajak, hukum, atau keuangan yang pasti. Cilin mengarahkan ke sumber resmi.

---

## 11. Data dan privasi (ringkas)

| Data | Disimpan di | Dikirim ke AI? |
|---|---|---|
| Profil usaha, jawaban Cekin | Perangkat pengguna | Hanya ringkasan jawaban untuk menyusun rencana |
| Transaksi | Perangkat pengguna | Hanya kalimat yang diketik untuk dicatat |
| Produk, HPP, draf konten | Perangkat pengguna | Hanya data produk untuk membuat konten |
| Checklist Siapin | Perangkat pengguna | Tidak |
| Riwayat chat | Perangkat pengguna, dibatasi jumlah terakhir | Hanya beberapa pesan terakhir sebagai konteks |

Pengguna diberi tahu di aplikasi bahwa teks yang mereka ketik diproses layanan AI pihak ketiga. Detail teknis ada di SDD.

---

## 12. Rencana pengujian dan validasi

| Kegiatan | Rincian | Waktu |
|---|---|---|
| Uji unit | Perhitungan laporan, HPP, pembulatan harga, aturan Cekin | Berjalan sejak modul dibuat |
| Evaluasi parsing | 30 kalimat transaksi (termasuk format uang berbeda dan kalimat ambigu) | 24 sampai 26 Des |
| Evaluasi konten | 10 produk tanpa klaim; periksa tidak ada klaim tambahan | 26 Des |
| Uji pengguna | 3 sampai 5 pelaku UMKM atau calon pengguna di sekitar sekolah, 3 tugas: catat penjualan, buat konten, baca kartu kondisi | 28 sampai 29 Des |
| Aksesibilitas dan kinerja | Lighthouse dan axe di perangkat nyata | 29 Des |
| Uji pengumpulan | Buka semua tautan dari akun lain dan jendela penyamaran | 30 Des |

Catatan: pelaku UMKM yang diwawancarai harus dimintai izin, dan namanya tidak dicantumkan di materi publik tanpa persetujuan.

---

## 13. Rilis dan jadwal

| Tanggal | Tonggak | Definisi selesai |
|---|---|---|
| 21 sampai 22 Des | Fondasi | Repositori, kerangka aplikasi, chat dasar Cilin, data contoh |
| 22 sampai 24 Des | Catetin | CAT-01 sampai CAT-09, CAT-11 lolos KP; unit test hijau |
| 24 sampai 26 Des | Ramein | RAM-01 sampai RAM-07 lolos KP |
| 26 sampai 27 Des | Cekin | CEK-01 sampai CEK-04 lolos KP; uji unit mesin aturan hijau |
| 27 sampai 28 Des | Siapin ringan dan integrasi | SIA-01 sampai SIA-05; data Catetin mengalir ke Ringkasan Usaha |
| 28 sampai 29 Des | Landing page dan perapian | LAN-01 sampai LAN-05 (LAN-06 dan LAN-07 bila waktu cukup); uji pengguna; perbaikan |
| 29 sampai 30 Des | Materi lomba | Poster PDF, video YouTube 3 sampai 5 menit, README, surat pernyataan |
| 30 sampai 31 Des | Pengumpulan | Semua tautan diuji; kirim Google Form **sebelum malam 31 Des** (batas 23.00 WIB) |

**Definisi selesai (DoD) per fitur:** kriteria penerimaan lolos, tidak ada galat konsol pada alur utama, teks Indonesia sudah ditinjau, kontras dan target sentuh diperiksa, dan fitur terdemonstrasikan pada data contoh.

---

## 14. Kebutuhan pengumpulan lomba

Disarikan dari e-guidebook VibeIT 2026.

| Item | Ketentuan | Status |
|---|---|---|
| Source code | Repositori GitHub **publik**, README jelas dan rapi; tautan sama dengan QR di poster | ☐ |
| Poster PDF | Maks 10 MB; logo UII dan logo sekolah di kiri atas; dua QR di kanan bawah (GitHub dan YouTube); foto dan nama anggota; nama tim, sekolah, anggota di kiri bawah | ☐ |
| Video YouTube | 3 sampai 5 menit; pembuka berisi identitas tim, nama dan logo sekolah, logo UII; lalu gambaran karya dan demo lengkap | ☐ |
| Surat pernyataan | Template dari panitia; keaslian karya, penggunaan AI, anti-plagiarisme, kesediaan hadir | ☐ |
| Pengumpulan | Satu Google Form; semua tautan terbuka tanpa izin; informasi poster, video, repositori konsisten | ☐ |
| Kehadiran | Informatics Expo UII, Kamis 7 Januari 2027, Auditorium UII Yogyakarta | ☐ |
| Tim | 2 sampai 4 siswa dari sekolah yang sama, satu ketua | ☐ |

Peringatan: timeline panduan menyebut pendaftaran 9 sampai 20 Desember 2026. **Pastikan status pendaftaran tim ke panitia** (Alfi: +62 852-6897-1612; Bravestama: +62 858-1396-0954).

---

## 15. Risiko dan asumsi

| Risiko | Dampak | Penanganan |
|---|---|---|
| Pendaftaran sudah ditutup | Tidak dapat ikut | Konfirmasi ke panitia hari ini |
| Waktu pengembangan hanya ± 10 hari | Fitur tidak selesai | Kunci fitur Must lebih dulu; Should dan Could hanya bila Must selesai |
| Kuota atau gangguan layanan AI saat demo | Demo gagal | Mode demo, hasil cadangan, rekam video lebih awal |
| AI salah menafsirkan transaksi | Data keliru | Konfirmasi sebelum simpan; pertanyaan balik; angka dihitung kode |
| AI mengarang aturan legalitas atau pembiayaan | Informasi menyesatkan | Jawaban dibatasi pada basis pengetahuan dengan tautan dan tanggal verifikasi |
| Kunci API bocor | Penyalahgunaan dan biaya | Kunci hanya di server; pemindaian rahasia sebelum membuat repositori publik |
| Data pengguna hilang karena data peramban dihapus | Kehilangan catatan | Ekspor berkala dan pengingat; dijelaskan sebagai batasan |
| Pelanggaran hak cipta aset | Diskualifikasi | Pakai aset berlisensi jelas; catat di README |
| Tampilan dianggap menjiplak karya lain | Melanggar surat pernyataan keaslian | Repo Lokerin hanya dipakai sebagai **inspirasi gaya** (tidak berlisensi, jadi kode dan asetnya tidak boleh disalin). Semua komponen, ilustrasi, dan ikon dibuat sendiri. Lihat ADR-011 |

**Asumsi:** tim mempunyai akses ke layanan AI dengan kuota yang cukup untuk demo dan pengujian; pengguna sasaran memiliki ponsel dengan peramban modern; panitia mengizinkan project dengan banyak fitur selama berbentuk landing page vibe coding (perlu dikonfirmasi).

---

## 16. Pertanyaan terbuka

1. Apakah pendaftaran tim masih dapat dilanjutkan? (konfirmasi panitia)
2. Apakah panitia memperbolehkan landing page yang berfungsi sebagai pintu masuk aplikasi multi-fitur, dan sejauh mana "landing page" ditafsirkan? (konfirmasi panitia secara tertulis)
3. Penyedia dan model AI apa yang dipakai, dan berapa kuotanya? (keputusan tim; lihat SDD bagian 9 dan ADR-007)
4. UMKM mana yang bersedia menjadi penguji dan sumber studi kasus?
5. Siapa yang mengurasi dan memverifikasi basis pengetahuan Siapin dari situs resmi?
6. Nama tim, nama sekolah, dan pembagian peran anggota.

---

## 17. Lampiran

### 17.1 Glosarium

| Istilah | Arti |
|---|---|
| UMKM | Usaha mikro, kecil, dan menengah |
| HPP | Harga pokok produksi: total biaya untuk menghasilkan satu unit produk |
| NIB | Nomor Induk Berusaha |
| KUR | Kredit Usaha Rakyat |
| PIRT | Izin Pangan Industri Rumah Tangga |
| PWA | Aplikasi web yang dapat dipasang dan sebagian berfungsi luring |
| Vibe coding | Pengembangan perangkat lunak dengan bantuan AI melalui instruksi bahasa alami |

### 17.2 Referensi

Daftar sumber lengkap dan bernomor ada pada bagian 7 dokumen `BANTUIN_Dokumen_Konsep.pdf`. Nomor dalam kurung siku pada dokumen ini merujuk ke daftar tersebut.

### 17.3 Riwayat perubahan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 0.1 | 21 Des 2026 | Draf awal |
| 0.3 | 22 Des 2026 | Tambah Tutup Toko (CAT-12), Promo Aman (RAM-09), dan input suara (CAT-13) sebagai Should untuk menyatukan alur antarmodul; alur pengguna langkah 6 |
| 0.4 | 26 Des 2026 | "Laba bersih" dipisah menjadi sisa uang (kas) dan perkiraan untung jualan (HPP) karena belanja stok membuat untung tampak minus (CAT-07, CAT-12); tambah Temuan Cilin (UMU-11, Should) |
| 0.5 | 26 Des 2026 | Tambah tombol "Kelola usaha" untuk landing page UMKM (UMU-12, Should), disetujui tim 26 Des |
| 0.6 | 26 Des 2026 | Tombol UMU-12 dipasang dengan satu baris plugin (ADR-024), keputusan owner; LAN-01 cukup satu angka utama |
| 0.2 | 21 Des 2026 | Cekin jadi 7 pertanyaan (sesuai konsep, "lama usaha" pindah ke Siapin); rencana aksi 4 × 3 langkah; cakupan Siapin dikunci ke NIB, KUR, PIRT; RAM-01 memakai istilah *nada* dan kolom klaim; tautan dokumen dipindah ke `docs/`; risiko orisinalitas desain ditambahkan |

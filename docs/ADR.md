# BANTUIN: Catatan Keputusan Arsitektur (ADR)

Satu entri per keputusan. Keputusan tidak dihapus. Bila diganti, statusnya diubah menjadi **Diganti oleh ADR-xxx** dan keputusan baru ditambahkan di bawah.

Format: **Konteks** (masalahnya), **Keputusan** (yang dipilih), **Alternatif** (yang ditolak), **Konsekuensi** (harga yang dibayar).

| No | Judul | Status | Tanggal |
|---|---|---|---|
| 001 | Local-first tanpa akun | Diterima | 21 Des 2026 |
| 002 | Server hanya proxy AI tanpa status | Diterima | 21 Des 2026 |
| 003 | AI mengekstrak teks mentah, kode mengubah ke angka | Diterima | 21 Des 2026 |
| 004 | Perhitungan sebagai fungsi murni di paket bersama | Diterima | 21 Des 2026 |
| 005 | Rencana Cekin dipilih kode dari katalog | Diterima | 21 Des 2026 |
| 006 | Siapin dibatasi pada basis pengetahuan terkurasi | Diterima | 21 Des 2026 |
| 007 | Antarmuka penyedia AI yang dapat diganti | Diterima | 21 Des 2026 |
| 008 | CSS sendiri dengan token, tanpa kerangka UI | Diterima | 21 Des 2026 |
| 009 | Grafik SVG buatan sendiri | Diterima | 21 Des 2026 |
| 010 | Mode demo | Diterima | 21 Des 2026 |
| 011 | Tema visual terinspirasi Lokerin, tanpa menyalin | Diterima | 21 Des 2026 |
| 012 | Ilustrasi hero "Jalan Cilin" sebagai SVG buatan sendiri | Diterima | 21 Des 2026 |
| 013 | Tetap React + Vite + Express, bukan Next.js | Diterima | 21 Des 2026 |
| 014 | Cekin 7 pertanyaan, rencana 4 × 3 aksi | Diterima | 21 Des 2026 |
| 015 | Demo landing interaktif tanpa AI | Diterima | 21 Des 2026 |
| 016 | Lenis untuk gulir halus di landing | Diterima | 21 Des 2026 |
| 017 | Basis pengetahuan Siapin di `packages/shared` | Diterima | 21 Des 2026 |
| 018 | Input suara lewat Web Speech API bawaan browser | Diterima | 22 Des 2026 |

---

## ADR-001. Local-first tanpa akun

**Konteks.** Waktu pengembangan ± 10 hari. Pengguna sasaran enggan mendaftar akun, dan data keuangan usaha bersifat pribadi.

**Keputusan.** Semua data usaha disimpan di perangkat (IndexedDB lewat Dexie). Tidak ada akun, login, atau basis data server.

**Alternatif.** Basis data terkelola dengan autentikasi (Supabase, Firebase, Convex). Ditolak karena menambah pekerjaan autentikasi, aturan akses, dan kebijakan privasi yang tidak sempat diuji dengan baik.

**Konsekuensi.** Data hilang bila data peramban dihapus atau ganti HP. Mitigasi: ekspor/impor JSON dan pengingat ekspor 7 hari (DESIGN 6.5). Jalur peningkatan: sinkronisasi opsional dengan akun di versi berikutnya.

## ADR-002. Server hanya proxy AI tanpa status

**Konteks.** Kunci API AI tidak boleh ada di klien atau repositori publik.

**Keputusan.** Server Express hanya menerima teks, menyusun prompt, memanggil penyedia AI, memvalidasi keluaran, dan mengembalikannya. Tidak ada penyimpanan.

**Konsekuensi.** Mudah diterapkan dan diganti. Tidak ada sinkronisasi atau analitik di server. Anggaran harian dihitung di memori (hilang saat server dimulai ulang).

## ADR-003. AI mengekstrak teks mentah, kode mengubah ke angka

**Konteks.** Model bahasa bisa salah menghitung atau salah membaca "5 ribuan".

**Keputusan.** AI menyalin teks harga apa adanya (`hargaSatuanTeks`, `totalTeks`). Fungsi `parseRupiah()` di klien mengubahnya menjadi bilangan bulat, lalu kode menghitung total.

**Konsekuensi.** `parseRupiah` harus teliti dan diuji dengan banyak format. Teks yang tidak terbaca menghasilkan `null` dan baris ditandai untuk diperbaiki pengguna.

## ADR-004. Perhitungan sebagai fungsi murni di paket bersama

**Keputusan.** Laporan, HPP, pembulatan, konversi satuan, mesin aturan Cekin, dan penyusun rencana berada di `packages/shared/src/logic/` sebagai fungsi murni dengan uji Vitest.

**Konsekuensi.** Repo berbentuk monorepo (npm workspaces). Klien dan server memakai skema dan tipe yang sama.

## ADR-005. Rencana Cekin dipilih kode dari katalog

**Keputusan.** Status area dihitung dari tabel skor. Aksi rencana dipilih dari katalog tetap. AI hanya menulis ringkasan dan alasan.

**Alternatif.** Rencana ditulis bebas oleh AI. Ditolak: hasil tidak konsisten, sulit dijelaskan ke juri, dan bisa menyarankan hal di luar kemampuan aplikasi.

**Konsekuensi.** Variasi rencana terbatas pada 15 aksi katalog. Rencana tetap tampil walau AI gagal.

## ADR-006. Siapin dibatasi pada basis pengetahuan terkurasi

**Keputusan.** Jawaban Siapin hanya dari entri JSON yang disusun tim dari situs resmi, masing-masing dengan URL dan tanggal verifikasi. Di luar itu Cilin menjawab tidak yakin.

**Konsekuensi.** Cakupan topik sempit (MVP: NIB, KUR, PIRT). Tim harus memverifikasi isi sebelum rilis; penanda `[ISI` memblokir rilis.

## ADR-007. Antarmuka penyedia AI yang dapat diganti

**Keputusan.** Antarmuka `AIProvider.generateJSON()` dengan implementasi per penyedia, dipilih lewat `AI_PROVIDER` dan `AI_MODEL`.

**Konsekuensi.** Penyedia bisa diganti saat kuota habis. Setiap pergantian wajib menjalankan ulang `npm run eval`.

## ADR-008. CSS sendiri dengan token, tanpa kerangka UI

**Keputusan.** Custom properties + CSS Modules. Token di `apps/web/src/styles/tokens.css` sesuai [`design-brief.md`](design-brief.md).

**Alternatif.** Tailwind (dipakai Lokerin). Ditolak karena SDD dan tim sudah memakai CSS Modules, dan token cukup dinyatakan sebagai variabel CSS.

**Konsekuensi.** Komponen dibangun sendiri. Nilai warna, jarak, dan radius tidak boleh ditulis langsung di komponen.

## ADR-009. Grafik SVG buatan sendiri

**Keputusan.** Grafik batang dan garis sederhana dibuat sebagai SVG, dengan tabel data alternatif untuk pembaca layar.

**Konsekuensi.** Tanpa pustaka grafik (hemat bundel). Jenis grafik terbatas.

## ADR-010. Mode demo

**Keputusan.** `DEMO_MODE` mengembalikan respons tersimpan untuk masukan contoh, ditandai header `X-Bantuin-Mode: demo` dan label "Mode demo" di UI.

**Konsekuensi.** Demo dan rekaman video tidak bergantung pada layanan AI. Tidak boleh dipakai untuk menutupi galat saat evaluasi akurasi.

## ADR-011. Tema visual terinspirasi Lokerin, tanpa menyalin

**Konteks.** Tim ingin gaya tampilan seperti [lokerin-web](https://github.com/al-dioooo/lokerin-web) (hero di tengah dengan panorama line-art lebar dan penanda oranye, eyebrow mono, tombol pil, ubin kategori). Repo itu **tidak mencantumkan lisensi**, artinya semua hak dipegang pemiliknya. Lomba juga mewajibkan surat pernyataan keaslian karya dan anti-plagiarisme.

**Keputusan.** BANTUIN memakai **pola tata letak dan bahasa visual** yang serupa (hero di tengah dengan panorama line-art selebar layar, eyebrow mono, ubin modul bernomor, kartu bergaris tipis, tombol pil bertekstur), tetapi:
- isi ilustrasinya berbeda: jalan kampung tampak depan dengan deretan usaha, bukan lanskap gunung dan jalan berkelok; penandanya gelembung chat, bukan pin peta (design-brief 1.1);
- warna tetap identitas BANTUIN dari dokumen konsep (hijau tua, krem, oranye syal Cilin);
- semua kode, ilustrasi, logo, dan ikon dibuat sendiri oleh tim;
- tidak ada berkas, potongan kode, gambar, atau teks dari repo Lokerin yang disalin;
- README mencantumkan Lokerin sebagai **inspirasi gaya**, bukan sumber kode.

**Konsekuensi.** Butuh waktu menggambar ilustrasi sendiri (lihat ADR-012). Risiko dianggap menjiplak turun.

## ADR-012. Ilustrasi hero "Jalan Cilin" sebagai SVG buatan sendiri

**Konteks.** Hero membutuhkan panorama line-art selebar layar dengan suasana mirip Lokerin tetapi isi yang berbeda. Gambar bitmap besar memperlambat LCP dan tidak bisa dipakai untuk penanda interaktif.

**Keputusan.** Jalan kampung **tampak depan** (tanpa perspektif): `ilustrasi/primitif.tsx` berisi bangunan dan benda (ruko, warung, kanopi bergaris, gerobak, pohon, tiang kabel, layangan), `ilustrasi/JalanCilin.tsx` menyusun lapisan dan mengekspor koordinat `USAHA` agar gelembung chat HTML menempel di atas usaha yang tepat. Tampak depan juga lebih cepat digambar daripada isometrik.

**Alternatif.** (1) Kota isometrik atau lanskap gunung seperti Lokerin: ditolak karena terlalu mirip. (2) Gambar hasil generator AI: ditolak karena berat, sulit disesuaikan, dan rawan dipertanyakan keasliannya.

**Konsekuensi.** Perlu ± 1 hari kerja. Versi cadangan bila waktu habis: hanya deretan usaha, trotoar, Cilin, dan gelembung (tanpa langit dan kabel).

## ADR-013. Tetap React + Vite + Express, bukan Next.js

**Konteks.** Lokerin memakai Next.js 16 + Tailwind v4. Muncul pertanyaan apakah BANTUIN ikut pindah.

**Keputusan.** Tetap pada tumpukan SDD: React + Vite (klien, PWA) dan Express (proxy AI), monorepo npm workspaces.

**Alasan.** Tim sudah merencanakan dan terbiasa dengan tumpukan ini; tema visual tidak bergantung pada kerangka.

**Konsekuensi.** Landing page dimuat sebagai rute *lazy* terpisah dari kode aplikasi agar tetap di bawah anggaran JavaScript 100 KB. Penerapan memakai opsi A di SDD 14.1 (satu layanan Node menyajikan API dan berkas statis).

## ADR-014. Cekin 7 pertanyaan, rencana 4 × 3 aksi

**Konteks.** Dokumen konsep menyebut 5 sampai 7 pertanyaan dan "tiga langkah per minggu", sedangkan PRD/SDD versi 0.1 memakai 8 pertanyaan dan 2 sampai 3 langkah.

**Keputusan.** 7 pertanyaan (pertanyaan "lama usaha" dipindah ke Siapin, tempat data itu benar-benar dipakai). Rencana selalu 12 aksi, 3 per minggu, diisi dari area prioritas lebih dulu.

**Konsekuensi.** Skor area tidak berubah karena pertanyaan yang dipindah memang tidak dinilai. Uji unit penyusun rencana bertambah.

## ADR-015. Demo landing interaktif tanpa AI

**Konteks.** Landing page adalah karya yang dinilai. Juri perlu melihat BANTUIN bekerja tanpa harus masuk aplikasi, tetapi demo yang memanggil AI dari halaman publik bisa menghabiskan kuota, lambat, atau gagal saat penjurian.

**Keputusan.** Jendela demo di bawah hero hanya menerima **chip contoh kalimat**, bukan ketikan bebas. Hasil urai diambil dari fixture mode demo, lalu diproses oleh `parseRupiah()`, fungsi laporan, dan mesin aturan Cekin yang asli dari `packages/shared`. Label "Mode demo · tanpa AI" selalu tampil.

**Alternatif.** (1) Ketik bebas dengan AI sungguhan: ditolak karena biaya, risiko penyalahgunaan endpoint publik, dan ketergantungan pada layanan luar saat penjurian. (2) Video saja: ditolak karena kurang meyakinkan dibanding demo yang bisa dicoba.

**Konsekuensi.** Demo menunjukkan logika perhitungan sungguhan tanpa biaya. Kemampuan AI memahami kalimat bebas hanya terlihat di aplikasi dan video. Kode demo dimuat *lazy* agar tidak melewati anggaran JavaScript landing.

## ADR-016. Lenis untuk gulir halus di landing

**Konteks.** Landing punya bagian yang bergerak mengikuti gulir (buku catatan yang terisi, panorama, kertas melayang). Gulir roda tetikus bawaan terasa patah-patah di desktop, dan tiap bagian butuh angka progres gulir yang konsisten. Tim meminta Lenis.

**Keputusan.** Pakai `lenis` (MIT) dengan `ReactLenis` hanya di landing page. Semua animasi berbasis gulir membaca progres dari event `scroll` Lenis. Aturan pemasangan ada di design-brief 9.1.

**Alternatif.** Gulir bawaan + `IntersectionObserver` saja: lebih ringan, tetapi gerak terasa kurang halus di desktop dan progres antarbagian harus dihitung terpisah.

**Konsekuensi.** Satu dependensi baru (± 4 KB gzip). Lenis wajib dimatikan saat `prefers-reduced-motion`, tidak dipakai di `/app`, dan tidak boleh mengganggu sentuhan di HP (`syncTouch: false`). Wadah yang menggulir sendiri harus diberi `data-lenis-prevent`.

## ADR-017. Basis pengetahuan Siapin di `packages/shared`

**Konteks.** Klien Siapin butuh isi basis pengetahuan untuk checklist dokumen, panduan langkah, tautan sumber, dan tanggal verifikasi, termasuk saat offline. Sebelumnya KB hanya ada di `apps/api/src/kb/` dan tidak ada endpoint untuk mengambilnya.

**Keputusan.** Berkas JSON KB dipindah ke `packages/shared/src/kb/siapin/`, dengan skema `EntriKb` dan fungsi `muatKb`, `entriTerverifikasi`, `entriTampil`, `persenKesiapan` di `packages/shared`. Server memakainya untuk `siapin/ask` (pencari tetap di `apps/api/src/kb/cari.ts`); klien memakainya untuk checklist dan panduan. Entri yang masih memuat penanda `[...]` hanya tampil di mode pengembangan dengan label "Contoh, belum diverifikasi". Hal yang sama berlaku untuk draf yang `diverifikasiPada`-nya belum berupa tanggal lengkap (mis. `2026-12-DD`). Di produksi, server juga menyaring entri itu sehingga tidak menjadi bahan jawaban `siapin/ask`.

**Alternatif.** (1) Endpoint `GET /api/siapin/kb`: menambah kontrak dan bergantung pada cache service worker untuk offline. (2) Klien mengimpor JSON dari `apps/api` lewat alias: impor lintas workspace yang rapuh.

**Konsekuensi.** Satu sumber isi untuk server dan klien, dan Siapin jalan offline. KB ikut ke bundel klien (beberapa KB, dimuat *lazy* bersama rute Siapin). Aturan "Siapin hanya menjawab dari KB" tetap berlaku; lokasinya kini `packages/shared/src/kb/siapin/`.

## ADR-018. Input suara lewat Web Speech API bawaan browser

**Konteks.** Pengguna sasaran mencatat sambil melayani pembeli, sering dengan satu tangan (PRD 4). Mengetik kalimat transaksi masih jadi hambatan. Tim menyetujui input suara di Catetin dan Tutup Toko (CAT-13).

**Keputusan.** Pakai `SpeechRecognition` / `webkitSpeechRecognition` bawaan browser dengan `lang = 'id-ID'`, lewat hook `usePengenalSuara`. Ucapan hanya mengisi kolom teks; pengguna tetap menekan Kirim, lalu alur biasa berlaku (AI mengurai, kode menghitung, sheet konfirmasi). Tombol mikrofon hanya tampil bila API tersedia dan mati saat luring. Saat mendengarkan tampil catatan "Suara diolah layanan pengenal suara bawaan browser"; teks privasi menyebut hal yang sama.

**Alternatif.** (1) Rekam audio lalu kirim ke model AI lewat server: menambah endpoint, biaya, dan isi permintaan yang lebih sensitif. (2) Pustaka pengenal suara di perangkat (mis. model WASM): berat untuk HP murah dan akurasi bahasa Indonesia belum teruji.

**Konsekuensi.** Tanpa dependensi dan tanpa perubahan server. Di Chrome, audio diproses layanan Google, bukan oleh BANTUIN; ini dijelaskan ke pengguna. Firefox belum mendukung, sehingga tombol tidak tampil di sana. Kata yang salah dengar tetap aman karena hasilnya bisa diedit sebelum dikirim dan transaksi selalu lewat konfirmasi.

## ADR-019. Tombol pemilik di landing page tanpa skrip dari BANTUIN

**Konteks.** Tim membuatkan landing page untuk UMKM dan ingin pemiliknya bisa membuka BANTUIN dari navbar. Landing page dibuka semua orang, sedangkan BANTUIN tidak punya akun dan datanya tersimpan di browser pemilik.

**Keputusan.** Pengaturan menyediakan kode pendek yang ditempel sekali: tautan ke `/app` dan skrip kecil yang berdiri sendiri. Tombol tersembunyi sampai pemilik membuka landing page dengan `#kelola-usaha`; penandanya disimpan di `localStorage` landing page itu. Penyembunyian hanya soal kerapian. Pengamannya adalah data yang tidak pernah meninggalkan browser pemilik.

**Alternatif.** (1) Skrip yang dimuat dari BANTUIN: bisa diperbarui dari jauh, tetapi landing page ikut bergantung pada server BANTUIN dan harus memercayai skrip dari luar. (2) Membenamkan BANTUIN dengan `iframe`: penyimpanannya dipisah oleh browser sehingga catatan pemilik tampak kosong, dan perlu melonggarkan `frame-ancestors 'none'`. (3) Tombol untuk pembeli berisi produk dan harga: ditunda, karena pemilik memilih tombol khusus untuknya. (4) Login: butuh akun dan database (PRD 6, Won't).

**Konsekuensi.** Tanpa perubahan server dan tanpa dependensi. Perbaikan pada kode harus ditempel ulang. Pemilik harus memakai browser yang sama dengan yang dipakai untuk BANTUIN, dan mengulang link khusus bila data browser terhapus.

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
| 012 | Ilustrasi hero "Jalan Cilin" sebagai SVG buatan sendiri | Diterima, gambar hero diperbarui ADR-022 | 21 Des 2026 |
| 013 | Tetap React + Vite + Express, bukan Next.js | Diterima, anggaran diperbarui ADR-021 | 21 Des 2026 |
| 014 | Cekin 7 pertanyaan, rencana 4 × 3 aksi | Diterima | 21 Des 2026 |
| 015 | Demo landing interaktif tanpa AI | Diterima | 21 Des 2026 |
| 016 | Lenis untuk gulir halus di landing | Diterima, diperbarui ADR-019 | 21 Des 2026 |
| 017 | Basis pengetahuan Siapin di `packages/shared` | Diterima | 21 Des 2026 |
| 018 | Input suara lewat Web Speech API bawaan browser | Diterima | 22 Des 2026 |
| 019 | Landing "Lapak Cilin": gambar dan demo es teh, gerak gulir dengan CSS | Konsep dan implementasi diterima, teks direvisi 24 Des 2026 dan menunggu pengesahan owner. Gambar hero diperbarui ADR-022 | 23 Des 2026 |
| 020 | Pengiriman berkas web: entri kecil, berkas berkelompok, kompresi saat build | Implementasi diterima, teks menunggu pengesahan owner | 23 Des 2026 |
| 021 | Anggaran JavaScript awal landing 170 KB, diukur di browser | Anggaran disetujui owner, teks menunggu pengesahan. Aturan 3D diperbarui ADR-022 | 24 Des 2026 |
| 022 | Toko 3D di hero landing: poster lebih dulu, three.js di pekerja | Implementasi E1 selesai, menunggu pengesahan owner | 24 Des 2026 |
| 023 | Tombol pemilik di landing page tanpa skrip dari BANTUIN | Cara pasang digantikan ADR-024 | 26 Des 2026 |
| 024 | Tombol pemilik dipasang dengan satu baris plugin | Diterima owner, perlu dikabarkan ke tim | 26 Des 2026 |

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

## ADR-019. Landing "Lapak Cilin": gambar dan demo es teh, gerak gulir dengan CSS

**Konteks.** Sebelum C3, gambar di hero, contoh di demo, dan bagian "Cara kerja" tidak saling berhubungan; "Cara kerja" memakai buku catatan yang terisi saat digulir. Di Checkpoint C1 owner memilih konsep B, "Lapak Cilin", yang mengikat semuanya dengan cerita es teh Bu Rina. C3 juga mengganti judul dan kalimat hero dengan cerita itu. Pada 24 Desember 2026 owner meminta pesan utamanya dikembalikan ke versi sebelum C3. ADR-016 meminta semua gerak membaca event `scroll` Lenis, yang berarti JavaScript berjalan di setiap frame gulir.

**Keputusan.**
- Pesan utama landing memakai versi sebelum C3: judul "Teman cerdik untuk usaha kecilmu." beserta deskripsi dan keunggulan produknya. Cerita es teh tidak menggantikannya.
- Cerita es teh dipakai di gambar dan demo. Bu Rina menjual 20 es teh seharga Rp5.000 dan membeli gula Rp30.000, lalu demo Catetin menghitung sisa uangnya, Rp70.000, lewat fungsi laporan yang asli (ADR-015 tetap berlaku).
- Gerobak es teh (`ilustrasi/Lapak.tsx`) menjadi gambar pendukung di hero dan kembali di "Cara kerja", menggantikan buku catatan dan kertas melayang.
- Gerak yang mengikuti gulir memakai CSS `animation-timeline` di dalam `@supports` dan hanya saat gerak tidak dikurangi. Lenis tetap dipakai untuk menghaluskan gulir roda dan tautan jangkar.

**Alternatif.** (1) Membaca progres dari event Lenis seperti ADR-016: berjalan di semua peramban, tetapi menambah JavaScript dan pekerjaan utas utama di setiap frame. (2) Pustaka animasi gulir: dependensi baru untuk satu gerakan. (3) Hero yang bertanya "Laku 20 es teh. Untung berapa?", seperti di C3: mengajak langsung ke demo, tetapi pesan utama BANTUIN hilang dari layar pertama.

**Konsekuensi.** Tidak ada JavaScript per frame untuk gerobak. Peramban tanpa dukungan `animation-timeline` melihat gerobak diam dan nomor langkah langsung terisi; isi dan fungsinya sama. Tombol kedua di hero menuju "Cara kerja", bukan demo; demonya tetap bagian pertama di bawah hero. Persona Bu Rina di PRD tetap berjualan dimsum; es teh adalah dagangan tambahannya di cerita ini, dan warung "Dimsum Bu Rina" tetap ada di panorama.

## ADR-020. Pengiriman berkas web: entri kecil, berkas berkelompok, kompresi saat build

**Konteks.** Pada C2-B, Cekin mendapat skor Lighthouse 75 dan Ramein 71. Pengukuran build produksi menunjukkan sebabnya ada di pengiriman, bukan di tampilan: server mengirim berkas tanpa kompresi, halaman baru diunduh setelah React selesai, satu halaman meminta sampai 34 berkas kecil lewat HTTP/1.1, lima berkas font membuat teks disusun ulang, dan zod dimuat sebelum ada respons yang perlu diperiksa.

**Keputusan.**
- `apps/web/scripts/kompres.mjs` membuat `.br` dan `.gz` setelah `vite build`; `middleware/statis.ts` mengirimnya sesuai `Accept-Encoding`.
- `mulai.ts` menjadi entri HTML yang mengunduh React dan halaman tujuan bersamaan. Kode inti dan font ditandai *preload*.
- `vite.config.ts` mengelompokkan berkas menurut pemakainya: React, kode yang dipakai landing dan aplikasi (`umum`), kode yang hanya dipakai aplikasi (`aplikasi`), dan Dexie. Landing tidak mengunduh dua kelompok terakhir.
- Kerangka aplikasi (`Shell`) dimuat *lazy* dari router. Di demo landing hanya tab Catetin yang ikut dimuat awal; tab lain diunduh saat dibuka, dengan pesan dan tombol coba lagi bila gagal.
- Plus Jakarta Sans memakai satu berkas *variable*.
- Validator zod di klien dimuat saat permintaan pertama. Validasinya sendiri tidak dikurangi. Bentuk basis pengetahuan Siapin diperiksa oleh server dan uji unit, bukan oleh browser, karena isinya ikut di build dan bukan masukan pengguna.
- Pemformat rupiah dan tanggal (`Intl`) dibuat saat pertama dipakai, bukan saat berkasnya dimuat. Membuatnya memakan sekitar 0,1 detik di HP lambat, padahal banyak halaman tidak langsung memakainya.
- Bagian landing di bawah demo memakai `content-visibility: auto` dan ditata satu per satu saat browser luang (`hooks/useSetelahMuat.ts`), supaya hero tidak menunggu tata letak seluruh halaman. Tautan jangkar menata semuanya dulu agar berhenti di tempat yang tepat.

**Alternatif.** (1) Middleware `compression`: dependensi baru dan mengompres ulang di setiap permintaan. (2) *Server-side rendering*: tampilan pertama lebih cepat, tetapi mengubah arsitektur (ADR-013) menjelang batas rilis. (3) Pengelompokan per halaman (`entriesAware`): menghemat 7 KB di landing, tetapi berkasnya naik dari 12 menjadi 28 dan Ramein serta Catetin membesar. (4) Memindahkan CSS modul ke halamannya masing-masing: menghemat sekitar 2 KB, tetapi urutan gaya jadi bergantung pada halaman yang dibuka lebih dulu.

**Konsekuensi.** Daftar halaman di `mulai.ts` harus ditambah bila ada rute utama baru; yang tidak terdaftar tetap terbuka, hanya tanpa unduhan awal. Server membaca daftar berkas saat mulai, jadi perlu dimulai ulang setelah build. Pada hosting statis (SDD 14.1 opsi B), kompresi menjadi urusan penyedia hosting. Anggaran ukurannya diatur ADR-021.

## ADR-021. Anggaran JavaScript awal landing 170 KB, diukur di browser

**Konteks.** Anggaran 100 KB (ADR-013, SDD 5.5) tidak pernah tercapai: React DOM dan React Router saja sudah 98 KB. Angka 160 KB di laporan C3 pun terlalu kecil, karena hanya menghitung berkas yang diimpor langsung. Diukur di browser, landing C3 mengunduh 173 KB. Pada 24 Desember 2026 owner menyetujui kenaikan menjadi 170 KB dengan syarat.

**Keputusan.**
- Anggaran landing 170 KB. Anggaran rute aplikasi tetap 200 KB.
- Yang dihitung: semua JavaScript yang diminta browser saat halaman dibuka, sebelum digulir atau diketuk, setelah kompresi gzip, dengan 1 KB = 1.000 byte.
- Unduhan *service worker* untuk pemakaian luring tidak dihitung. Unduhan itu berjalan di latar setelah halaman selesai dimuat, dan sekarang sekitar 1,1 MB sebelum kompresi.
- Landing tidak memuat kode aplikasi, 3D, atau video. Fitur demo yang tidak terlihat saat halaman dibuka diunduh ketika dipakai.
- `e2e/umum/pemuatan.spec.ts` gagal bila ukurannya lewat batas, bila landing mengunduh kode aplikasi, atau bila ada WebGL di dalamnya. `npm run bundel -w @bantuin/web` mencetak isi bundel.
- Setiap penambahan dependensi klien harus menjalankan perintah itu lagi dan menilai ulang anggaran ini.

**Alternatif.** (1) Landing tanpa React: bisa mendekati 100 KB, tetapi landing harus ditulis ulang dan tidak bisa lagi memakai komponen serta demo yang sama dengan aplikasi. (2) Anggaran dinaikkan tanpa uji otomatis: lebih cepat, tetapi kelebihan ukuran C3 dulu lolos justru karena tidak ada uji yang menjaganya.

**Konsekuensi.** Landing sekarang 153 KB, tersisa 17 KB. Anggaran ini tidak menjamin skor 90 di mode ketat Lighthouse; owner memutuskan arsitektur tidak diubah hanya untuk mengejar angka itu.

## ADR-022. Toko 3D di hero landing: poster lebih dulu, three.js di pekerja

**Konteks.** Pada 24 Desember 2026 owner meminta toko 3D menjadi gambar utama di hero (Phase E), dengan syarat pesan utama, kecepatan, tampilan ponsel, dan aksesibilitas tidak turun. Prototype 3D di Phase D menggambar di utas utama: di HP tiruan halamannya tidak bisa merespons sekitar 0,6 detik dan skor Lighthouse-nya 83 sampai 84. ADR-021 juga menulis bahwa landing tidak memuat 3D.

**Keputusan.**
- Hero menampilkan **poster** lebih dulu: gambar diam 2.5D dari adegan yang sama (WebP), dibuat dengan `npm run poster -w @bantuin/web`. Poster ini juga cadangannya. Ia diminta bersama render pertama, bukan lebih awal, karena permintaan yang lebih awal menahan teks sekitar setengah detik di jaringan lambat.
- Setelah poster tampil, adegan 3D diunduh dan digambar di *Web Worker* lewat `OffscreenCanvas`, lalu menggantikan posternya dengan pudar silang. Utas utama tidak pernah menjalankan three.js.
- Pustakanya **three.js 0.188** (MIT), dipakai langsung. Adegannya disusun dari bentuk dasar tanpa mengunduh model atau tekstur. Kodenya disalin dari `prototipe/toko` lalu disesuaikan; aplikasi tetap tidak mengimpor dari prototype.
- 3D tidak ikut JavaScript awal 170 KB dan punya **batas sendiri, 150 KB gzip**. Berkasnya tidak boleh diminta sebelum poster tampil dan tidak ikut disimpan untuk pemakaian luring. `e2e/toko.spec.ts` dan `e2e/umum/pemuatan.spec.ts` menjaganya.
- Poster tetap dipakai dan 3D **tidak diunduh** bila gerak dikurangi, mode hemat data aktif, memori 2 GB atau kurang, jaringan 2G, browser tidak bisa menggambar WebGL 2 di pekerja, atau perangkatnya tidak punya penggambar grafis. Bila berkasnya gagal diunduh, gambarnya terlalu lambat, atau kartu grafis memutusnya, hero kembali ke poster.
- Geraknya bisa dihentikan dengan tombol, dan berhenti sendiri saat hero tidak terlihat.
- Hanya di `/`. Halaman `/app` tidak memuat 3D.

**Yang berubah di ADR lain.** ADR-012: jalan tampak depan tidak lagi menjadi gambar hero, tetapi tetap dipakai di panorama penutup dan Beranda. Yang dulu ditolak adalah *kota* isometrik karena terlalu mirip Lokerin; ini satu warung penuh warna buatan sendiri. ADR-019: gerobak di hero menjadi bagian dari toko 3D, gerobak di "Cara kerja" tidak berubah. ADR-021: "landing tidak memuat 3D" menjadi "3D tidak ikut JavaScript awal"; batas 170 KB dan ujinya tetap.

**Alternatif.** (1) Memasang prototype apa adanya di utas utama: lebih sedikit kode baru, tetapi halaman tertahan sekitar 0,6 detik di HP. (2) React Three Fiber: tambahan 121 KB untuk satu adegan yang isinya tidak berubah. (3) Warung 2.5D SVG dari Phase D sebagai cadangan: gaya garisnya berbeda, sehingga gambarnya tampak berganti saat 3D muncul. (4) Video: tidak bisa menanggapi pengunjung di tahap berikutnya, dan berkasnya lebih besar.

**Konsekuensi.** Satu dependensi klien baru. JavaScript awal landing 153 KB dari batas 170 KB, dan bundel 3D 144 KB dari batas 150 KB, keduanya setelah gzip. Poster harus dibuat ulang bila bentuk, warna, atau cahaya adegannya berubah. Safari sebelum versi 17 hanya melihat poster. Kecepatan di HP sungguhan belum diuji.
## ADR-023. Tombol pemilik di landing page tanpa skrip dari BANTUIN

**Konteks.** Tim membuatkan landing page untuk UMKM dan ingin pemiliknya bisa membuka BANTUIN dari navbar. Landing page dibuka semua orang, sedangkan BANTUIN tidak punya akun dan datanya tersimpan di browser pemilik.

**Keputusan.** Pengaturan menyediakan kode pendek yang ditempel sekali: tautan ke `/app` dan skrip kecil yang berdiri sendiri. Tombol tersembunyi sampai pemilik membuka landing page dengan `#kelola-usaha`; penandanya disimpan di `localStorage` landing page itu. Penyembunyian hanya soal kerapian. Pengamannya adalah data yang tidak pernah meninggalkan browser pemilik.

**Alternatif.** (1) Skrip yang dimuat dari BANTUIN: bisa diperbarui dari jauh, tetapi landing page ikut bergantung pada server BANTUIN dan harus memercayai skrip dari luar. (2) Membenamkan BANTUIN dengan `iframe`: penyimpanannya dipisah oleh browser sehingga catatan pemilik tampak kosong, dan perlu melonggarkan `frame-ancestors 'none'`. (3) Tombol untuk pembeli berisi produk dan harga: ditunda, karena pemilik memilih tombol khusus untuknya. (4) Login: butuh akun dan database (PRD 6, Won't).

**Konsekuensi.** Tanpa perubahan server dan tanpa dependensi. Perbaikan pada kode harus ditempel ulang. Pemilik harus memakai browser yang sama dengan yang dipakai untuk BANTUIN, dan mengulang link khusus bila data browser terhapus.

## ADR-024. Tombol pemilik dipasang dengan satu baris plugin

**Konteks.** Kode ADR-023 harus ditempel tepat di dalam navbar, tidak bisa ditempel ke JSX, dan setiap perbaikan berarti menempel ulang di semua landing page. Owner ingin pemasangan tanpa mengubah kode navbar, untuk HTML biasa, React, Next.js, Vue, dan WordPress.

**Keputusan.** Landing page cukup memuat `<script src="https://alamat-bantuin/pasang.js" defer></script>`. Skrip mencari menu, meniru gaya tautannya, lalu menyisipkan tombol. Bila navbar tidak ditemukan atau tautannya disembunyikan di layar kecil, tombol melayang di kiri bawah. Navbar yang tidak dikenali bisa ditunjuk dengan `data-navbar`. Aturan pemilik dari ADR-023 tetap: tersembunyi sampai dibuka dengan `#kelola-usaha`, dan data usaha tidak pernah ada di landing page.

**Alternatif.** (1) Tetap menempel kode ADR-023: tidak bergantung pada server BANTUIN, tetapi repot dan mudah salah tempat. (2) Menyisipkan lewat Cloudflare: berkas landing page tidak berubah, tetapi hanya untuk domain yang ada di sana dan harus diatur satu per satu.

**Konsekuensi.**
- Perbaikan `pasang.js` langsung berlaku di semua landing page, paling lama satu jam karena cache. Begitu juga kesalahannya, jadi berkas ini dijaga uji Vitest dan Playwright.
- **Landing page mempercayai BANTUIN.** Siapa pun yang menguasai server, repo, atau domain BANTUIN bisa menjalankan skrip di semua landing page itu. Bila domainnya tidak dipakai lagi, baris ini harus dicabut lebih dulu.
- Setiap pengunjung landing page mengunduh satu berkas kecil dari BANTUIN, jadi alamat IP-nya terlihat oleh server. Skrip tidak mengirim data apa pun. Bila BANTUIN mati, landing page tetap normal dan hanya tombolnya yang tidak muncul.
- Hanya `/pasang.js` yang dikirim dengan `Cross-Origin-Resource-Policy: cross-origin`; berkas lain tetap `same-origin`.

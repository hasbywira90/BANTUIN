# Dokumen arsitektur yang menunggu pengesahan

[Kembali ke laporan](README.md) · 24 Desember 2026

Empat naskah di bawah **belum berlaku** sampai owner menyetujuinya. Di [ADR.md](../ADR.md) dan [PRD.md](../PRD.md) semuanya masih ditandai menunggu pengesahan. Bila ada yang ditolak atau perlu diubah, cukup sebut nomornya.

> **ADR-022 menyusul di Phase E1** (toko 3D di hero landing) dan ditinjau bersama [laporannya](../phase-e/README.md). Bila disahkan, dua kalimat di naskah bawah ini ikut berubah: gerobak di hero (ADR-019) menjadi bagian dari toko 3D, dan larangan 3D di landing (ADR-021) menjadi larangan 3D di JavaScript awal.

## Ringkasan

| Naskah | Yang diputuskan | Yang digantikan |
| --- | --- | --- |
| **ADR-019** | Cerita es teh Bu Rina mengikat gambar dan demo di landing, sedangkan pesan utamanya memakai versi sebelum C3. Gerobaknya bergerak mengikuti gulir dengan CSS saja | "Cara kerja" bergambar buku catatan, dan satu bagian ADR-016 (gerak gulir memakai JavaScript Lenis). Lenis tetap dipakai untuk menghaluskan gulir |
| **ADR-020** | Cara berkas web dibagi, dikompres, dan dikirim. Ini yang memperbaiki performa Cekin dan Ramein | Belum pernah diatur |
| **ADR-021** | Batas JavaScript landing 170 KB, cara menghitungnya, dan uji yang menjaganya | Batas 100 KB di ADR-013 dan SDD 5.5 |
| **LAN-07** | "Cara kerja" memakai gerobak yang melewati empat langkah | Buku catatan yang terisi saat digulir |

**ADR-019 direvisi pada 24 Desember 2026** mengikuti keputusan owner di Phase D. Naskah sebelumnya menetapkan hero yang bertanya "Untung berapa?". Sekarang judul, deskripsi, dan keunggulan produk kembali ke versi sebelum C3.

**ADR-020 berubah sejak laporan C3** untuk memenuhi syarat bundel dari owner. Tiga hal yang baru: kode aplikasi dipisah dari landing, tab demo selain Catetin dimuat saat dibuka, dan isi panduan Siapin diperiksa server, bukan browser.

## Dokumen lain yang ikut berubah

Isinya mengikuti kode dan keempat naskah di atas. Tidak ada keputusan baru di sini.

| Dokumen | Perubahan |
| --- | --- |
| SDD | Peta folder; anggaran dan ukuran terkini; tombol Salin punya cara cadangan; fokus dan judul halaman; batas panjang jawaban AI; skema yang dikirim ke AI; syarat HTTPS; berkas yang tidak ada dijawab 404 |
| API | Batas token: Catetin 600 menjadi 2.200, Cekin 700 menjadi 1.000, Siapin 500 menjadi 700. Batas lama memotong jawaban model sungguhan |
| DESIGN dan design-brief | Urutan landing baru dengan pesan utama versi sebelum C3, tombol video hanya muncul bila videonya ada, teks saat gagal menyalin, aturan pembaca layar |
| Tugas PR-005 | Batas 100 KB menjadi 170 KB |
| `.env.example` | Hanya `gemini` yang didukung, dan nama model yang sudah dievaluasi |

## Isi final

Disalin langsung dari dokumen sumbernya.

### ADR-019. Landing "Lapak Cilin": gambar dan demo es teh, gerak gulir dengan CSS

**Konteks.** Sebelum C3, gambar di hero, contoh di demo, dan bagian "Cara kerja" tidak saling berhubungan; "Cara kerja" memakai buku catatan yang terisi saat digulir. Di Checkpoint C1 owner memilih konsep B, "Lapak Cilin", yang mengikat semuanya dengan cerita es teh Bu Rina. C3 juga mengganti judul dan kalimat hero dengan cerita itu. Pada 24 Desember 2026 owner meminta pesan utamanya dikembalikan ke versi sebelum C3. ADR-016 meminta semua gerak membaca event `scroll` Lenis, yang berarti JavaScript berjalan di setiap frame gulir.

**Keputusan.**
- Pesan utama landing memakai versi sebelum C3: judul "Teman cerdik untuk usaha kecilmu." beserta deskripsi dan keunggulan produknya. Cerita es teh tidak menggantikannya.
- Cerita es teh dipakai di gambar dan demo. Bu Rina menjual 20 es teh seharga Rp5.000 dan membeli gula Rp30.000, lalu demo Catetin menghitung untungnya, Rp70.000, lewat fungsi laporan yang asli (ADR-015 tetap berlaku).
- Gerobak es teh (`ilustrasi/Lapak.tsx`) menjadi gambar pendukung di hero dan kembali di "Cara kerja", menggantikan buku catatan dan kertas melayang.
- Gerak yang mengikuti gulir memakai CSS `animation-timeline` di dalam `@supports` dan hanya saat gerak tidak dikurangi. Lenis tetap dipakai untuk menghaluskan gulir roda dan tautan jangkar.

**Alternatif.** (1) Membaca progres dari event Lenis seperti ADR-016: berjalan di semua peramban, tetapi menambah JavaScript dan pekerjaan utas utama di setiap frame. (2) Pustaka animasi gulir: dependensi baru untuk satu gerakan. (3) Hero yang bertanya "Laku 20 es teh. Untung berapa?", seperti di C3: mengajak langsung ke demo, tetapi pesan utama BANTUIN hilang dari layar pertama.

**Konsekuensi.** Tidak ada JavaScript per frame untuk gerobak. Peramban tanpa dukungan `animation-timeline` melihat gerobak diam dan nomor langkah langsung terisi; isi dan fungsinya sama. Tombol kedua di hero menuju "Cara kerja", bukan demo; demonya tetap bagian pertama di bawah hero. Persona Bu Rina di PRD tetap berjualan dimsum; es teh adalah dagangan tambahannya di cerita ini, dan warung "Dimsum Bu Rina" tetap ada di panorama.

### ADR-020. Pengiriman berkas web: entri kecil, berkas berkelompok, kompresi saat build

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

### ADR-021. Anggaran JavaScript awal landing 170 KB, diukur di browser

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

### LAN-07 (PRD, bagian landing page)

| | Kebutuhan | Prioritas | Kriteria penerimaan |
| --- | --- | --- | --- |
| **Lama** | Bagian "Cara kerja" berupa buku catatan yang terisi saat digulir, dengan versi diam untuk `prefers-reduced-motion` | C | Dengan gerak dimatikan, semua baris langsung terbaca |
| **Baru** | Bagian "Cara kerja" yang mengikuti gulir (gerobak melewati empat langkah, ADR-019), dengan versi diam untuk `prefers-reduced-motion` | C | Dengan gerak dimatikan, semua langkah langsung terbaca |

## Bila disetujui

Yang diubah hanya penandanya: status ADR-019, ADR-020, dan ADR-021 menjadi "Diterima" beserta tanggalnya, dan catatan "menunggu pengesahan" di LAN-07 dihapus.

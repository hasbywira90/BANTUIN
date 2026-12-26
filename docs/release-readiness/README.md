# Laporan Release Readiness

Untuk owner BANTUIN · 24 Desember 2026 · branch `develop`, belum ada yang di-commit

## Kesimpulan

**Kodenya siap, rilisnya belum.** Semua uji otomatis lulus di mesin Chrome dan Safari. Yang masih menahan rilis adalah empat hal yang hanya bisa dikerjakan tim: kunci AI, isi panduan Siapin, alamat HTTPS, dan uji di HP sungguhan.

Pemeriksaan ini menemukan 12 masalah di kode, dan semuanya sudah diperbaiki. Yang terberat: dengan AI sungguhan, **Catetin gagal mencatat setiap kalimat selain contoh demo**. Selama ini tidak terlihat karena semua uji memakai mode demo.

## Status tiap permintaan

| Permintaan owner | Status | Hasil |
| --- | --- | --- |
| HTTPS dan Wi-Fi lokal | **Selesai** | Lulus di HTTPS dengan sertifikat tiruan. Di alamat Wi-Fi, aplikasi yang dulu kosong sekarang bisa dipakai. Perlu dicek ulang sekali di hosting asli |
| Android Chrome dan iOS Safari | **Sebagian** | Bersih di mesin kedua browser. HP fisik belum |
| Pembaca layar | **Sebagian** | Judul, fokus, dan pengumuman sudah diperbaiki. Belum didengar langsung |
| Clipboard dan cadangannya | **Selesai** | Lulus, termasuk saat papan klip modern tidak ada. Sisa satu cek di iPhone |
| Persyaratan Siapin | **Menunggu tim** | Panduan NIB, KUR, dan PIRT masih kosong |
| Layanan AI sungguhan | **Sebagian** | Lulus di semua target dengan `gemini-3.5-flash-lite`. Kunci produksi belum dicoba |
| Regresi seluruh alur | **Selesai** | 518 uji unit, 51 skenario di dua mesin browser |
| Performa tidak turun | **Selesai** | Lighthouse 100 untuk landing, Cekin, dan Ramein di tiga putaran. Mode ketat 83 sampai 89 |
| Batas JavaScript 170 KB | **Selesai** | Landing **153,4 KB**, dijaga uji otomatis. Angka 160 KB di laporan C3 ternyata keliru, aslinya 173 KB |
| Hapus "Tonton demo" | **Selesai** | Tombol dan tautan video muncul lagi hanya bila videonya sudah ada |

## Yang harus beres sebelum rilis

Batas pengumpulan 31 Desember pukul 23.00 WIB dan fitur dibekukan 30 Desember, jadi keempatnya sebaiknya selesai 29 Desember.

| # | Yang dibutuhkan | Kenapa | Caranya |
| --- | --- | --- | --- |
| 1 | Kunci AI produksi | Tanpa kunci, aplikasi hanya bisa menjawab contoh demo | Isi `.env` dari `.env.example`, lalu `npm run eval` harus lulus |
| 2 | Isi panduan Siapin, dua orang pemeriksa | Landing menjanjikannya, aplikasi menampilkan "sedang disiapkan" | [Lembar verifikasi](siapin-verifikasi.md) |
| 3 | Alamat HTTPS percobaan | iPhone hanya bisa diuji lengkap lewat HTTPS | Daftar periksa hosting di bawah |
| 4 | Uji di HP Android, iPhone, dan satu pembaca layar | Tidak bisa digantikan uji otomatis | [Naskah uji](uji-perangkat.md), sekitar 15 menit per HP |

Di luar permintaan ini, dua syarat rilis di [PR-006](../tasks/PR-006-kualitas-rilis.md) juga belum ada: pemeriksaan otomatis di GitHub (CI dan pemindai rahasia), dan README proyek yang masih menyebut "tahap perancangan".

## Risiko yang tersisa

- **Dipakai bersamaan.** Kuota gratis Gemini 15 permintaan per menit untuk semua pengguna, dan aplikasi membatasi 12 per menit untuk satu jaringan. Kalau beberapa juri mencoba dari Wi-Fi yang sama, sebagian akan melihat "Pelan-pelan ya, Kak". Kuota berbayar dan satu angka di kode bisa melonggarkannya.
- **Layanan AI penuh.** Dalam pengujian, sekitar 1 dari 50 permintaan ditolak Gemini. Aplikasi mencoba ulang sendiri, lalu menawarkan "Coba lagi" dan catat manual.
- **Kunjungan pertama.** Setelah halaman terbuka, aplikasi mengunduh sekitar 1,1 MB di latar supaya bisa dipakai tanpa internet.

## Saat memasang di hosting

1. Isi `NODE_ENV=production`, `AI_PROVIDER=gemini`, `AI_MODEL=gemini-3.5-flash-lite`, `AI_API_KEY`, dan `DAILY_AI_BUDGET`. Jangan isi `DEMO_MODE=true`. Server menolak menyala bila salah satu variabel AI kosong.
2. Bangun dengan `npm ci` dan `npm run build`, termasuk dependensi pengembangan. Jalankan dengan `node apps/api/dist/index.js`, dan mulai ulang setiap selesai membangun.
3. Hosting harus mengalihkan `http` ke `https`.
4. Pakai satu perantara saja di depan server. Bila ditambah CDN, batas permintaan akan salah menghitung pengguna dan perlu disesuaikan.
5. Di domain sendiri, semua subdomain ikut diwajibkan HTTPS oleh browser selama setahun.
6. Buka `/api/health`, lalu jalankan [naskah uji](uji-perangkat.md) di alamat itu.

## Keputusan yang dibutuhkan

1. **Dokumen arsitektur.** Apakah ADR-019, ADR-020, ADR-021, dan LAN-07 disahkan? Ringkasan dan isi finalnya ada di [dokumen arsitektur](dokumen-arsitektur.md).
2. **Siapin.** Kalau panduannya tidak selesai sebelum 29 Desember, apakah rilis tetap jalan dengan dua kalimat di landing diubah? Saranku ya, dahulukan NIB.
3. **Hosting percobaan.** Bolehkah tim menyiapkan satu alamat HTTPS untuk uji iPhone?
4. **Commit.** Bolehkah pekerjaan ini di-commit ke `develop`, tanpa push?

## Isi folder ini

| Berkas | Isi |
| --- | --- |
| [dokumen-arsitektur.md](dokumen-arsitektur.md) | Ringkasan perubahan dan isi final ADR-019, 020, 021, dan LAN-07 |
| [pengujian.md](pengujian.md) | Bukti semua uji, hasil AI, performa, dan daftar perbaikan |
| [bundel.md](bundel.md) | Hasil penganalisis bundel dan pemenuhan syarat 170 KB |
| [uji-perangkat.md](uji-perangkat.md) | Cara membuka di HP, naskah uji HP dan pembaca layar |
| [siapin-verifikasi.md](siapin-verifikasi.md) | Lembar kerja tim untuk panduan NIB, KUR, dan PIRT |

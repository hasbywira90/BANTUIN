# Pengujian C3

[Laporan untuk owner](README.md) · [Performa](performa.md) · [Landing per lebar layar](landing.csv) · [Uji klik landing](landing-klik.csv) · [Aplikasi per layar](aplikasi.csv) · [Lighthouse](lighthouse.csv)

## Versi yang diuji

Pengujian lokal 23 sampai 24 Desember 2026, branch `develop`, HEAD `bfd8009fb398e11ecde8bc574af2076985dd658e`. Working tree memuat hasil checkpoint A sampai C2-B dan pekerjaan C3 ini. Belum ada yang di-commit.

"C2-B" berarti salinan build web dan server dari sebelum patch. "C3" berarti build sekarang. Keduanya berjalan dalam mode demo, jadi tidak ada panggilan ke layanan AI.

## Perintah proyek

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run lint` | Lulus |
| `npm run typecheck` | Lulus |
| `npm test` | 501 dari 501 tes lulus: 294 shared, 87 API, 120 web (C2-B: 475) |
| `npm run build` | Lulus untuk ketiga workspace |
| `npm run e2e -w apps/web` | 45 dari 45 skenario Playwright lulus di Chromium (C2-B: 34) |
| `prettier --check` pada berkas kode yang berubah | Lulus |

Tidak ada uji yang dihapus atau dilonggarkan. Uji landing yang menyebut teks hero lama diganti mengikuti konsep baru.

### Uji tambahan di WebKit (mesin Safari)

Skenario yang sama dijalankan sekali di WebKit dengan ukuran iPhone 14: 43 dari 45 lulus. Dua sisanya memeriksa isi papan klip, dan Playwright tidak menyediakan izin papan klip untuk WebKit. Tombol Salin sendiri sudah dicoba terpisah di WebKit dan berhasil. WebKit belum masuk `npm run e2e`; itu bagian dari [PR-006](../tasks/PR-006-kualitas-rilis.md).

Di WebKit, `http://localhost` hanya tampil bila arahan CSP `upgrade-insecure-requests` dilepas, jadi uji ini memakai server uji tanpa arahan itu. Kode server tidak diubah. Dengan HTTPS, seperti saat rilis, arahan itu tidak mengganggu.

## Landing, 320 sampai 1920 px

Sembilan lebar layar: 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 px. Di tiap lebar diperiksa 6 atau 7 keadaan: halaman utuh dengan semua tanya jawab terbuka, draf, jawaban, ketiga tab demo lain, dan menu ponsel.

| Yang diperiksa | Hasil |
| --- | --- |
| Gulir menyamping halaman, teks 100% dan 200% | 0 px di semua lebar |
| Teks terpotong pada teks 200% | Tidak ada |
| Target sentuh di bawah 44 px, diukur dari area yang benar-benar menerima sentuhan | 0 |
| Pelanggaran axe, WCAG 2.0 sampai 2.2 tingkat A dan AA | 0 |
| Pergeseran tata letak saat memuat | 0 |
| Pergeseran tata letak saat digulir cepat, nilai terbesar | 0,023 di 1280 px (batas baik 0,1) |
| Galat konsol dan permintaan ke `/api` | 0 |

Dua kolom `elemen_terpotong` di CSV berisi angka di layar 390 px ke bawah. Itu satu hiasan yang terhitung di tiap keadaan: sudut stiker miring di papan Janji Cilin melewati kotaknya 5 sampai 21 px. Tidak ada teks yang ikut terpotong.

**Uji klik.** Semua elemen interaktif dipakai satu per satu dengan sentuhan di 390 px dan mouse di 1440 px: 101 pemakaian, semuanya berhasil, tanpa galat konsol. Hasil per elemen ada di [landing-klik.csv](landing-klik.csv). Tautan GitHub hanya diperiksa alamatnya. Tombol "Tonton demo" sengaja nonaktif dan berlabel "segera hadir" karena videonya belum ada.

**Keyboard.** Tab melewati 31 perhentian di 390 px dan 39 di 1440 px. Fokus selalu terlihat, tidak tertutup kepala halaman, dan bergaris. Cerita es teh bisa diselesaikan sampai jawaban Rp70.000 dengan keyboard saja (uji Playwright).

**Gerak dikurangi.** Lenis tidak dipasang, gerobak diam, dan keempat langkah langsung tampil penuh. Tidak ada animasi berjalan selama halaman digulir.

## Aplikasi, 320 sampai 1920 px

28 tampilan di 9 lebar layar, masing-masing dengan teks 100% dan 200%. Termasuk sapaan pertama, data kosong, lembar konfirmasi, edit riwayat, bahan HPP, pertanyaan dan hasil Cekin, keempat tab hasil Ramein, dan produk tersimpan.

| Yang diperiksa | Hasil |
| --- | --- |
| Gulir menyamping, isi melebar, dan teks terpotong, 100% dan 200% | 0 dari 252 kombinasi |
| Target sentuh di bawah 44 px | 0 |
| Pelanggaran axe | 0 |
| Pergeseran tata letak saat memuat, nilai terbesar | 0,002 |
| Keyboard di 14 layar × 4 lebar | 56 dari 56 tanpa fokus yang tertutup atau tak bergaris |
| Gerak dikurangi | Tidak ada animasi berjalan di 9 layar × 2 lebar |
| Luring lewat service worker | 11 halaman terbuka tanpa jaringan setelah satu kunjungan |

## Yang ditemukan dan diperbaiki

| Temuan | Asal | Perbaikan |
| --- | --- | --- |
| Bila berkas halaman gagal diunduh saat dibuka langsung, layar tetap kosong. Hanya Ramein yang punya pesan galat | Sebelum C3 | Semua rute menampilkan pesan dan tombol Muat ulang. Ada uji Playwright |
| Di ponsel, Tab memindahkan fokus ke belakang navigasi bawah (Cekin, Ramein) atau ke belakang kolom ketik (Catetin) | Sebelum C3 | Halaman berhenti menggulir di atas navigasi. Ada uji Playwright yang gagal di C2-B dan lulus di C3 |
| Tautan jangkar landing berhenti 144 px dari atas dan fokus pindah terlambat | Sebelum C3 | Berhenti tepat di bawah kepala, fokus langsung pindah |
| Logo di kepala landing berlabel "ke atas halaman" tetapi tidak melakukan apa pun | Sebelum C3 | Menggulir ke atas |
| Contoh "kemarin laku 12 brownies" tersimpan, tetapi panel hasil tetap Rp0 | Sebelum C3 | Panel mengikuti hari catatan terakhir: "Kemarin", untung Rp420.000 |
| Tombol "Simpan 2 transaksi" tersembunyi di bawah panel chat demo pada desktop dan tablet | Sebelum C3 | Langsung terlihat setelah draf muncul |
| Kertas catatan menutupi judul contoh HP di lebar 900 sampai 1199 px | Sebelum C3 | Dipindah ke luar HP |
| Area sentuh chip dan tombol kecil 42 px, logo 29 px, tautan navigasi 36 px | Sebelum C3 | Semuanya 44 px |
| Peringatan Siapin sempat tampil di atas lalu melompat ke bawah | Sebelum C3 | Menunggu isi halaman siap |
| Grafik di demo landing kehilangan gayanya | C2-B | Gaya grafik ikut komponennya |
| Seluruh isi landing dirender tiga kali sebelum tampil lengkap: dua kali karena Lenis siap, sekali karena latar jalan | Sebelum C3 | Dirender sekali. Ada uji Vitest yang gagal dengan cara lama |
| Format rupiah dan tanggal disiapkan di setiap halaman, termasuk yang tidak memakainya. Biayanya sekitar 0,1 detik di HP lambat | Sebelum C3 | Disiapkan saat pertama dipakai |
| Demo landing mengunduh zod (22 KB) hanya untuk menghitung persen kesiapan | Sebelum C3 | Hitungannya dipisah dari pemeriksa skema |
| Pada teks 200% di layar 320 px, tautan "Lewati ke konten" mengintip dan menutupi logo | Sebelum C3 | Disembunyikan memakai tingginya sendiri. Ada uji Playwright yang gagal sebelum perbaikan |
| Demo landing ikut mengunduh Dexie (32 KB) | Patch C3 | Dipisah dan dijaga uji Playwright |
| Tautan jangkar sempat kebablasan sampai 971 px bila ditekan sebelum semua bagian selesai ditata | Patch C3 | Semua bagian ditata dulu, baru menggulir. Ada uji Playwright yang gagal bila perbaikannya dicabut |

## Pemeriksaan antislop

Arah desain: landing produk untuk pemilik warung dan usaha mikro, ilustrasi jalan kampung yang hangat dengan cerita satu hari Bu Rina. Dial **ENERGY 2 / RHYTHM 2 / MOTION 2**, sesuai [design-brief](../design-brief.md).

**Aturan wajib**

| Aturan | Status | Bukti |
| --- | --- | --- |
| R-02 tanda pisah panjang | PASS | Tidak ada di teks antarmuka landing |
| R-03 tampilan ponsel | PASS | Tabel landing di atas |
| R-17, R-18, R-36, R-38 angka, testimoni, dan klaim | PASS | Tiga angka masalah punya sumber dan tahun. Bu Rina dilabeli contoh data. Tidak ada testimoni |
| R-23 aset | PASS | Gerobak mengikuti konsep C1 yang dipilih owner. Tidak ada logo atau foto baru |
| R-24, R-26, R-35 tautan dan tombol | PASS | 101 uji klik, tanpa galat konsol |
| R-25, R-39 kontras dan semantik | PASS | axe 0 pelanggaran. Tidak ada teks putih di atas oranye |
| R-27 keadaan memuat, kosong, galat | PASS | Demo punya keadaan awal, berpikir, draf, dan hasil. Halaman gagal unduh punya Muat ulang |
| R-28 tanya jawab | PASS | Enam pertanyaan khusus BANTUIN, tidak diubah |
| R-32 keyboard | PASS | Hasil Tab di atas |
| R-33 tanpa skrip penambal | PASS | Semua gaya ada di berkas CSS sumber. Tidak ada skrip penambal di repo |
| R-34 tema | N/A | Hanya satu tema |
| R-37 arah desain | PASS | design-brief 0.4 dan konsep C1 |
| R-40 mekanisme performa | PASS | Tidak ada gambar bitmap. Ruang untuk bagian yang dimuat belakangan sudah dipesan |

**Teknik yang butuh alasan**

| Teknik | Alasan |
| --- | --- |
| Oranye | Satu tekanan di hero: coretan di bawah kata "berapa?". Selain itu hanya penanda kecil seperti titik logo dan garis progres gulir |
| Bayangan | Hanya pada benda yang memang berada di atas benda lain: kepala halaman, jendela demo, kertas catatan, gelembung panorama, dan kartu yang sedang disorot |
| Buram | Hanya pada kepala halaman, supaya teks di belakangnya tidak mengganggu |
| Panah di tombol | Kanan berarti pindah ke aplikasi, bawah berarti turun ke demo |
| Gerobak bergerak | Menunjukkan urutan empat langkah. Pengguna mengatur lajunya dengan gulir |
| Huruf mono kecil | Penanda bagian dan nomor langkah, sama dengan di aplikasi |

**Kehidupan tampilan.** Satu pusat perhatian per layar: gerobak dan pertanyaan di hero, jendela demo, lalu gerobak di jalan. Motif yang berulang: Jalan Cilin dan gerobak Bu Rina. Susunan bagian berganti antara panggung penuh, jendela, daftar baris, jalan, dan dua kolom.

**Kunci mutu.** Tombol utama menyebut aksinya ("Coba hitung", "Simpan 2 transaksi"). Tidak ada kata pemasaran kosong. Palet hijau, krem, dan oranye, ditambah satu warna tetap per modul. Mengganti logo tidak membuat halaman ini cocok untuk produk lain, karena ceritanya melekat pada dagangan, angka, dan Cilin.

## Batas pengujian

- Belum diuji di HP Android atau iPhone fisik, dengan pembaca layar (TalkBack, VoiceOver), atau dengan papan ketik ponsel sungguhan.
- Layanan AI langsung tidak dipanggil. Alur aplikasi memakai mode demo.
- Isi persyaratan Siapin tidak diperiksa. Basis pengetahuannya masih menunggu verifikasi tim.

## Berkas yang berubah di C3

### Performa

- Pengiriman: [`mulai.ts`](../../apps/web/src/mulai.ts) (baru), [`main.tsx`](../../apps/web/src/main.tsx), [`index.html`](../../apps/web/index.html), [`vite.config.ts`](../../apps/web/vite.config.ts), [`kompres.mjs`](../../apps/web/scripts/kompres.mjs) (baru), [`statis.ts`](../../apps/api/src/middleware/statis.ts)
- Font: [`package.json`](../../apps/web/package.json), [`package-lock.json`](../../package-lock.json), [`base.css`](../../apps/web/src/styles/base.css)
- Rute dan data awal: [`router.tsx`](../../apps/web/src/app/router.tsx), [`tunggu.ts`](../../apps/web/src/lib/tunggu.ts) (baru), [`cekin/muat.ts`](../../apps/web/src/routes/cekin/muat.ts) (baru), [`Cekin.tsx`](../../apps/web/src/routes/cekin/Cekin.tsx), [`Beranda.tsx`](../../apps/web/src/routes/beranda/Beranda.tsx), [`ringkasan.ts`](../../apps/web/src/routes/beranda/ringkasan.ts)
- zod dimuat saat dibutuhkan: [`skema.ts`](../../apps/web/src/api/skema.ts) (baru), [`klien.ts`](../../apps/web/src/api/klien.ts), [`jejak.ts`](../../apps/web/src/lib/jejak.ts), [`ekspor.ts`](../../apps/web/src/db/ekspor.ts), [`useKemajuan.ts`](../../apps/web/src/hooks/useKemajuan.ts), [`pertanyaan.ts`](../../apps/web/src/components/cekin/pertanyaan.ts), [`FormTransaksi.tsx`](../../apps/web/src/components/catetin/FormTransaksi.tsx), [`Hpp.tsx`](../../apps/web/src/routes/catetin/Hpp.tsx)
- Format angka dan tanggal disiapkan saat dipakai: [`format.ts`](../../apps/web/src/lib/format.ts), [`KolomUang.tsx`](../../apps/web/src/components/umum/KolomUang.tsx), [`rupiah.ts`](../../packages/shared/src/logic/catetin/rupiah.ts)
- Landing tidak dirender dan ditata sekaligus: [`useSetelahMuat.ts`](../../apps/web/src/hooks/useSetelahMuat.ts) (baru), [`useGulirLanding.ts`](../../apps/web/src/hooks/useGulirLanding.ts), [`Landing.tsx`](../../apps/web/src/routes/landing/Landing.tsx), [`landing.css`](../../apps/web/src/components/landing/landing.css)
- Paket bersama: [`package.json`](../../packages/shared/package.json), [`index.ts`](../../packages/shared/src/index.ts), [`umum/pilihan.ts`](../../packages/shared/src/schemas/umum/pilihan.ts) (baru), [`catetin/pilihan.ts`](../../packages/shared/src/schemas/catetin/pilihan.ts) (baru), [`umum/dasar.ts`](../../packages/shared/src/schemas/umum/dasar.ts), [`catetin/data.ts`](../../packages/shared/src/schemas/catetin/data.ts), [`kesiapan.ts`](../../packages/shared/src/logic/siapin/kesiapan.ts) (baru), [`kb.ts`](../../packages/shared/src/logic/siapin/kb.ts)

### Landing

- Halaman dan bagian: [`Landing.tsx`](../../apps/web/src/routes/landing/Landing.tsx), [`Hero.tsx`](../../apps/web/src/components/landing/Hero.tsx), [`KepalaLanding.tsx`](../../apps/web/src/components/landing/KepalaLanding.tsx), [`LandingLayout.tsx`](../../apps/web/src/components/landing/LandingLayout.tsx), [`Malas.tsx`](../../apps/web/src/components/landing/Malas.tsx), [`Masalah.tsx`](../../apps/web/src/components/landing/Masalah.tsx), [`data.ts`](../../apps/web/src/components/landing/data.ts), [`landing.css`](../../apps/web/src/components/landing/landing.css). `KertasMelayang.tsx` dihapus
- Demo: [`TabCatetin.tsx`](../../apps/web/src/components/landing/demo/TabCatetin.tsx), [`KerangkaTab.tsx`](../../apps/web/src/components/landing/demo/KerangkaTab.tsx), [`demo/data.ts`](../../apps/web/src/components/landing/demo/data.ts), [`GrafikBatang.tsx`](../../apps/web/src/components/catetin/GrafikBatang.tsx), [`grafik.css`](../../apps/web/src/components/catetin/grafik.css) (baru), [`catetin.css`](../../apps/web/src/components/catetin/catetin.css)
- Ilustrasi: [`Lapak.tsx`](../../apps/web/src/ilustrasi/Lapak.tsx) (baru), [`AlurCara.tsx`](../../apps/web/src/ilustrasi/AlurCara.tsx), [`JalanCilin.tsx`](../../apps/web/src/ilustrasi/JalanCilin.tsx), [`GelembungUsaha.tsx`](../../apps/web/src/ilustrasi/GelembungUsaha.tsx), [`primitif.tsx`](../../apps/web/src/ilustrasi/primitif.tsx)

### Perbaikan aplikasi dari QA

- [`shell.css`](../../apps/web/src/app/shell.css), [`umum.css`](../../apps/web/src/components/umum/umum.css), [`cilin.css`](../../apps/web/src/components/cilin/cilin.css), [`siapin.css`](../../apps/web/src/components/siapin/siapin.css), [`Siapin.tsx`](../../apps/web/src/routes/siapin/Siapin.tsx)

### Uji

- Baru: [`rute.test.ts`](../../apps/web/src/__tests__/inti/rute.test.ts), [`tunggu.test.ts`](../../apps/web/src/__tests__/inti/tunggu.test.ts), [`pemuatan.spec.ts`](../../apps/web/e2e/umum/pemuatan.spec.ts)
- Ditambah atau disesuaikan: [`app.test.ts`](../../apps/api/src/__tests__/inti/app.test.ts), [`JendelaDemo.test.tsx`](../../apps/web/src/__tests__/landing/JendelaDemo.test.tsx), [`Landing.test.tsx`](../../apps/web/src/__tests__/landing/Landing.test.tsx), [`kb.test.ts`](../../packages/shared/src/__tests__/siapin/kb.test.ts), [`landing.spec.ts`](../../apps/web/e2e/landing.spec.ts), [`navigasi.spec.ts`](../../apps/web/e2e/umum/navigasi.spec.ts), [`alur.spec.ts`](../../apps/web/e2e/alur.spec.ts)

### Dokumen

- [ADR](../ADR.md) (ADR-019 dan ADR-020), [SDD](../SDD.md), [PRD](../PRD.md) (LAN-07), [DESIGN](../DESIGN.md), [design-brief](../design-brief.md), dan folder ini

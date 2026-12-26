# BANTUIN: Design Document

| | |
|---|---|
| **Versi / status** | 0.2, draf kerja |
| **Tanggal** | 21 Desember 2026 |
| **Dokumen induk** | [`PRD.md`](PRD.md) (kebutuhan), [`SDD.md`](SDD.md) (rancangan teknis) |
| **Tema visual** | [`design-brief.md`](design-brief.md) "Jalan Cilin": suasana hero terinspirasi Lokerin, warna tetap identitas BANTUIN. Bila ada beda soal tampilan landing, tombol, atau ilustrasi, **design-brief yang berlaku** |
| **Cakupan** | Identitas dan maskot, token desain, komponen, layar tiap modul, suara dan teks, aksesibilitas, landing page, poster, dan storyboard video |

---

## 1. Tujuan dan prinsip desain

Pengguna utama adalah pemilik UMKM mikro yang memakai ponsel Android dengan satu tangan, di sela melayani pembeli, dan belum terbiasa dengan aplikasi rumit. Desain harus terasa **seperti ngobrol dengan teman yang cerdik**, bukan seperti perangkat lunak akuntansi.

| Prinsip | Arti dalam praktik |
|---|---|
| **Ngobrol dulu** | Chat dengan Cilin adalah jalur utama; formulir terpandu sebagai alternatif |
| **Satu layar, satu tugas** | Setiap layar punya satu aksi utama yang jelas |
| **Selalu bisa dibatalkan** | Hasil AI ditampilkan dulu, diedit, baru disimpan |
| **Jelas tanpa membaca banyak** | Ikon, warna, dan ekspresi Cilin membawa makna, tetapi **tidak pernah menjadi satu-satunya penanda** |
| **Ramah perangkat sederhana** | Ringan, kontras kuat, target sentuh besar |
| **Jujur** | Tampilan tidak menyiratkan kepastian yang tidak ada (misalnya "pasti disetujui") |
| **Hangat tapi profesional** | Maskot dan bahasa ramah, tata letak rapi dan tenang |

Acuan: prinsip antarmuka mobile ala Apple Human Interface Guidelines (hierarki jelas, target sentuh ≥ 44 px, *safe area*, sheet dan navigasi bawah, gerak yang bermakna) serta praktik web modern. Gaya visual landing dan komponen dasar mengikuti [`design-brief.md`](design-brief.md).

---

## 2. Identitas merek dan maskot

### 2.1 Merek

| Elemen | Ketentuan |
|---|---|
| Nama | **BANTUIN**, ditulis kapital pada logo, "BANTUIN" atau "Bantuin" di teks |
| Modul | **Cekin**, **Ramein**, **Catetin**, **Siapin** (huruf kapital di awal) |
| Tagline | *Teman cerdik untuk usaha kecilmu.* |
| Logotype | "BANTUIN" huruf tebal (ExtraBold) hijau tua, dengan garis oranye pendek di bawahnya |

### 2.2 Maskot: Cilin si Kancil

Cilin adalah **karakter orisinal** buatan tim (bukan tiruan karakter yang sudah ada). Kancil dalam cerita rakyat Nusantara bertubuh kecil tetapi menang karena cerdik, mencerminkan UMKM. Nama "Cilin" = Kancil + "-in".

| Ciri | Ketentuan |
|---|---|
| Bentuk | Kepala bulat cokelat, telinga besar dengan bagian dalam merah muda, mata besar, bercak putih kecil di dahi, moncong krem |
| Aksesori tetap | **Syal oranye** (warna aksen merek) |
| Kepribadian | Ramah, sabar, jujur, bersemangat; tidak menggurui |
| Palet maskot | Cokelat `#C98A4B`, cokelat tua `#A56B33`, krem `#FFF1DC`, merah muda `#F2B8A2`, tinta `#3A2616`, oranye syal `#F28C28` |

**Empat ekspresi** (aset SVG, `viewBox 0 0 140 140`):

| Berkas | Ekspresi | Dipakai saat | Contoh teks pendamping |
|---|---|---|---|
| `cilin-senang.svg` | Tersenyum, mata terbuka | Sapaan, beranda, hasil baik | "Halo Kak! Mau mulai dari mana?" |
| `cilin-berpikir.svg` | Mata menengok ke atas, gelembung pikiran | Menunggu AI memproses | "Sebentar ya Kak, aku pikirkan dulu..." |
| `cilin-berhasil.svg` | Mata menyipit gembira, bintang | Data tersimpan, tugas selesai | "Beres! Sudah kucatat." |
| `cilin-ragu.svg` | Alis mengerut, tanda tanya | Tidak yakin, galat, butuh klarifikasi | "Hmm, aku belum yakin, Kak." |

**Aturan pemakaian:**
- Ukuran: 40 px (avatar di chat), 96 px (keadaan kosong), 160 px (hero landing).
- Beri ruang bebas minimal 1/4 lebar maskot di sekeliling.
- Jangan mengubah warna syal, memutar, atau memiringkan maskot.
- Ekspresi *berpikir* hanya tampil selama permintaan AI berjalan, maksimal 20 detik, lalu beralih ke *berhasil* atau *ragu*.
- Animasi: pergantian ekspresi dengan *cross-fade* 150 ms. Tidak ada animasi berulang yang mengganggu. Bila `prefers-reduced-motion` aktif, tidak ada animasi sama sekali.
- Beri `alt` yang bermakna pada konteks informatif, misalnya `alt="Cilin sedang berpikir"`. Pada konteks dekoratif gunakan `alt=""`.

---

## 3. Token desain

### 3.1 Warna

| Token | Nilai | Pemakaian |
|---|---|---|
| `--ink` | `#222222` | Teks utama |
| `--ink-muted` | `#555555` | Teks sekunder |
| `--cream` | `#FFF7EA` | Latar halaman |
| `--surface` | `#FFFFFF` | Kartu |
| `--sand` | `#F4EEE2` | Ubin modul, kolom input, latar ikon (padanan "kabut" di Lokerin) |
| `--art-line` | `#6F6A60` | Garis ilustrasi line-art (dekoratif, tidak untuk teks) |
| `--green-700` | `#1F5C4A` | Aksi utama, judul, tautan |
| `--green-50` | `#E4F1EC` | Latar status aman, sorotan lembut |
| `--orange-500` | `#F28C28` | Aksen, tombol aksen (teks **tinta**, bukan putih) |
| `--orange-700` | `#9A4F00` | Teks oranye di atas terang |
| `--warn-bg` / `--warn-fg` | `#FDEBD3` / `#7A4A00` | Status perlu perhatian |
| `--danger` | `#B3261E` | Aksi berbahaya (hapus) |
| `--danger-bg` / `--danger-fg` | `#FBE4E1` / `#9B2C20` | Status prioritas, galat |
| `--line` | `#D9D2C3` | Garis pembatas |

**Warna modul** (untuk ikon, penanda, dan sorotan, bukan satu-satunya pembeda):

| Modul | Warna | Teks di atasnya |
|---|---|---|
| Cekin | `#2B6CA3` | Putih |
| Ramein | `#F28C28` | Tinta `#222222` |
| Catetin | `#26764A` | Putih |
| Siapin | `#7B5EA7` | Putih |

**Kontras terukur (WCAG 2.2):**

| Pasangan | Rasio | Hasil |
|---|---|---|
| Tinta di atas krem | 14,96 | Lulus AAA |
| Abu `#555` di atas krem | 7,01 | Lulus AAA |
| Hijau tua di atas krem | 7,35 | Lulus AAA |
| Putih di atas hijau tua | 7,81 | Lulus AAA |
| Tinta di atas oranye | 6,48 | Lulus AA (aman untuk teks) |
| Oranye tua `#9A4F00` di atas krem | 5,65 | Lulus AA |
| Putih di atas biru modul `#2B6CA3` | 5,56 | Lulus AA |
| Putih di atas hijau modul `#26764A` | 5,57 | Lulus AA |
| Putih di atas ungu modul `#7B5EA7` | 5,25 | Lulus AA |
| Teks status prioritas `#9B2C20` di atas `#FBE4E1` | 6,23 | Lulus AA |
| Teks status perlu perhatian `#7A4A00` di atas `#FDEBD3` | 6,41 | Lulus AA |
| Tinta di atas sand `#F4EEE2` | 13,77 | Lulus AAA |
| Abu `#555` di atas sand | 6,45 | Lulus AA |
| Hijau tua di atas sand | 6,76 | Lulus AA |
| Putih di atas gradasi tombol, titik paling terang `#2E7A62` | 5,15 | Lulus AA |
| **Putih di atas oranye `#F28C28`** | **2,45** | **Gagal. Dilarang untuk teks** |

> Aturan keras: **jangan pernah memakai teks putih di atas oranye**. Gunakan teks tinta.

### 3.2 Tipografi

- **Font teks:** Plus Jakarta Sans (lisensi OFL), dihosting sendiri sebagai satu berkas *variable* (bobot 200 sampai 800, 27 KB); yang dipakai 400, 500, 600, 700, 800; `font-display: swap`.
- **Font mono:** JetBrains Mono (lisensi OFL), bobot 500, hanya untuk eyebrow huruf kapital, penomoran ubin ("01 / 04"), dan angka kecil tabular. Tidak untuk teks badan.
- Satuan `rem` agar mengikuti pengaturan ukuran teks pengguna. Dasar 16 px.

| Gaya | Ukuran / tinggi baris | Bobot | Pemakaian |
|---|---|---|---|
| Display | 40 / 48 px | 800 | Hero landing (desktop) |
| H1 | 28 / 36 px | 800 | Judul layar |
| H2 | 22 / 30 px | 700 | Judul bagian |
| H3 | 18 / 26 px | 700 | Judul kartu |
| Badan | 16 / 24 px | 400 | Teks utama |
| Badan kecil | 14 / 20 px | 400 | Keterangan |
| Label | 14 / 20 px | 600 | Label kolom, tombol |
| Catatan | 12 / 16 px | 500 | Sumber, tanggal (tidak untuk informasi penting) |
| Eyebrow | 12 / 20 px, mono, kapital, `letter-spacing: .14em` | 500 | Label bagian di landing, didahului titik oranye |

Teks badan di ponsel **tidak lebih kecil dari 16 px**. Angka uang memakai `font-variant-numeric: tabular-nums`.

### 3.3 Jarak, bentuk, bayangan, gerak

| Kategori | Nilai |
|---|---|
| Jarak (kelipatan 4) | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px |
| Radius | sm 8, md 12 (input), lg 16 (kartu, ubin), xl 24 (sheet, bingkai mockup), pil 999 (tombol, chip, lencana) |
| Bayangan | `--shadow-1: 0 1px 2px rgb(34 34 34 / .06)`; `--shadow-2: 0 4px 16px rgb(34 34 34 / .08)` |
| Gerak | 150 ms `ease-out` (umpan balik), 250 ms `cubic-bezier(.2,.8,.2,1)` (sheet, transisi layar). Nonaktif bila `prefers-reduced-motion: reduce` |
| Target sentuh | Minimal **44 × 44 px**; tombol utama tinggi 48 px |

### 3.4 Variabel CSS

```css
:root {
  --ink: #222222;
  --ink-muted: #555555;
  --cream: #FFF7EA;
  --surface: #FFFFFF;
  --sand: #F4EEE2;
  --art-line: #6F6A60;
  --green-700: #1F5C4A;
  --green-50: #E4F1EC;
  --orange-500: #F28C28;
  --orange-700: #9A4F00;
  --warn-bg: #FDEBD3;  --warn-fg: #7A4A00;
  --danger: #B3261E;
  --danger-bg: #FBE4E1; --danger-fg: #9B2C20;
  --line: #D9D2C3;

  --m-cekin: #2B6CA3; --m-ramein: #F28C28; --m-catetin: #26764A; --m-siapin: #7B5EA7;

  --font: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  /* tombol pil bertekstur, lihat design-brief 3.3 */
  --btn-utama: linear-gradient(#2E7A62 0%, #1F5C4A 55%, #174A3B 100%);
  --btn-aksen: linear-gradient(#F7A04E 0%, #F28C28 55%, #E57A14 100%);
  --btn-garis: linear-gradient(#FFFFFF 0%, #FBF4E8 100%);
  --r-sm: 8px; --r-md: 12px; --r-lg: 16px; --r-xl: 24px; --r-pill: 999px;
  --shadow-1: 0 1px 2px rgb(34 34 34 / .06);
  --shadow-2: 0 4px 16px rgb(34 34 34 / .08);
  --t-fast: 150ms ease-out; --t-sheet: 250ms cubic-bezier(.2, .8, .2, 1);

  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-top: env(safe-area-inset-top, 0px);
}
@media (prefers-reduced-motion: reduce) {
  :root { --t-fast: 0ms; --t-sheet: 0ms; }
}
```

---

## 4. Ikonografi

Hanya **Phosphor Icons** (`@phosphor-icons/react`), diimpor per ikon. Bobot `regular` untuk keadaan biasa, `fill` untuk keadaan aktif, `bold` untuk ikon kecil. Ukuran 20 atau 24 px. Ikon yang membawa makna wajib disertai teks atau `aria-label`.

| Kegunaan | Ikon |
|---|---|
| Beranda | `House` |
| Cekin | `ClipboardText` |
| Ramein | `Megaphone` |
| Catetin | `NotePencil` |
| Siapin | `FolderOpen` |
| Chat Cilin | `ChatCircleDots` |
| Pengaturan | `Gear` |
| Tambah, Simpan, Batal | `Plus`, `Check`, `X` |
| Salin, Edit, Hapus | `Copy`, `PencilSimple`, `Trash` |
| Unduh, Unggah (ekspor/impor) | `DownloadSimple`, `UploadSimple` |
| Laporan, Kalkulator HPP | `ChartBar`, `Calculator` |
| Kalender konten | `CalendarBlank` |
| WhatsApp, Instagram | `WhatsappLogo`, `InstagramLogo` |
| PDF | `FilePdf` |
| Checklist | `ListChecks` |
| Penanda AI | `Sparkle` |
| Peringatan, Info, Berhasil | `WarningCircle`, `Info`, `CheckCircle` |
| Luring | `WifiSlash` |
| Privasi | `ShieldCheck` |
| Cari | `MagnifyingGlass` |
| Lanjut | `ArrowRight`, `CaretRight` |

---

## 5. Komponen

| Komponen | Spesifikasi |
|---|---|
| **Tombol utama** | Pil (radius 999), gradasi hijau `--btn-utama` (lihat design-brief), teks putih tebal, tinggi 48 px, lebar penuh di ponsel. Disabled: opasitas 0,5 dan `aria-disabled`. Saat memuat: spinner kecil + teks tetap terbaca, tombol tetap memegang fokus |
| **Tombol aksen** | Pil, gradasi oranye `--btn-aksen`, **teks tinta**; untuk aksi sekunder penting (misalnya "Bikin konten") |
| **Tombol sekunder** | Pil, gradasi putih ke krem dengan garis `--line`, teks tinta (gaya "garis" di design-brief) |
| **Tombol bahaya** | Latar `--danger`, teks putih; selalu memakai konfirmasi |
| **Chip** | Pil, tinggi 36 px (area sentuh 44 px), dipakai untuk contoh kalimat, pilihan jawaban, dan filter |
| **Eyebrow** | Titik oranye 10 px + teks mono kapital `--green-700`; dipakai di atas judul bagian landing |
| **Ubin modul** | Kartu `--sand` radius 16: ikon line-art modul 48 px, nama modul, penomoran mono "01 / 04", tombol panah bulat 44 px; seluruh ubin dapat diketuk |
| **Kartu** | Latar putih, radius 16, `--shadow-1`, padding 16 |
| **Navigasi bawah** | 5 tab (Beranda, Catetin, Ramein, Siapin, Cilin), tinggi 56 px + `--safe-bottom`; **label selalu tampil**; aktif: ikon `fill`, teks hijau, penanda garis di atas tab |
| **Gelembung chat** | Cilin: kiri, latar putih, bergaris, dengan avatar 40 px. Pengguna: kanan, latar `--green-700`, teks putih. Lebar maks 85%. Area daftar pesan memakai `role="log"` dan `aria-live="polite"` |
| **Bilah input chat** | Menempel di atas navigasi bawah; kolom teks 1 sampai 4 baris; tombol kirim 44 px; di atasnya baris chip contoh yang dapat digulir |
| **Sheet bawah** | Elemen `<dialog>`; pegangan di atas; radius atas 24; tinggi maks 85 dvh; fokus terkunci di dalam; tombol Tutup; dapat ditutup dengan Esc |
| **Kolom uang** | `inputmode="numeric"`, awalan "Rp" tetap, pemisah ribuan otomatis; label di atas kolom (bukan hanya *placeholder*); pesan galat di bawah kolom |
| **Baris transaksi (konfirmasi)** | Ikon tipe (masuk/keluar), nama item, jumlah × harga, total; tombol Edit dan Hapus 44 px; baris bertanda ragu diberi garis oranye dan label "Cek dulu ya" |
| **Lencana status** | Ikon + teks + warna: *Aman* (hijau), *Perlu perhatian* (oranye), *Prioritas* (merah). Tidak mengandalkan warna saja |
| **Penanda AI** | Ikon `Sparkle` + "Dibuat dengan bantuan AI", ukuran catatan, di bawah hasil AI |
| **Toast** | Muncul di atas navigasi bawah, 4 detik, `role="status"`, dengan tombol Urungkan bila relevan |
| **Keadaan kosong** | Cilin 96 px, satu kalimat penjelasan, satu tombol aksi |
| **Kerangka memuat (skeleton)** | Untuk daftar dan laporan; tidak untuk teks AI (pakai Cilin *berpikir*) |
| **Stepper** | Teks "Langkah 2 dari 4" + batang kemajuan; tombol Kembali selalu ada |
| **Banner luring** | Ikon `WifiSlash` + "Lagi tidak ada internet. Pencatatan manual tetap bisa dipakai." |

---

## 6. Pola interaksi

1. **Konfirmasi sebelum simpan.** Setiap hasil AI (transaksi, konten, profil dari kalimat bebas) tampil sebagai draf yang dapat diedit. Data baru tersimpan setelah pengguna menekan **Simpan**.
2. **Status AI = ekspresi Cilin.** Memuat: *berpikir*. Sukses tersimpan: *berhasil*. Tidak yakin atau galat: *ragu* + tombol **Coba lagi**.
3. **Pertanyaan balik.** Bila kalimat ambigu, Cilin mengajukan **satu** pertanyaan, dengan chip jawaban cepat bila mungkin.
4. **Tindakan merusak** (hapus transaksi, hapus semua data) memakai sheet konfirmasi dengan tombol bahaya dan penjelasan akibat. Hapus satu transaksi menyediakan **Urungkan** selama 5 detik.
5. **Pengingat cadangan.** Setelah 7 hari tanpa ekspor, Beranda menampilkan satu pengingat ramah untuk mengekspor data.
6. **Tidak ada pop-up berlapis.** Maksimal satu sheet terbuka pada satu waktu.
7. **Bahasa sama di semua modul:** kata kerja pendek (Catat, Bikin, Cek, Siapkan).

---

## 7. Arsitektur informasi

```
Landing (/)
└─ Coba BANTUIN ─► Aplikasi (/app)
    ├─ Beranda      Kartu Kondisi · ringkasan minggu ini · saran Cilin
    ├─ Catetin      Catat (chat/manual) · Riwayat · Laporan · HPP
    ├─ Ramein       Formulir · Hasil (Deskripsi | Caption | WhatsApp | Kalender) · Riwayat
    ├─ Siapin       Pilih tujuan · Checklist · Panduan · Ringkasan Usaha
    ├─ Cilin        Chat umum
    └─ Pengaturan   Ekspor · Impor · Hapus data · Privasi · Tentang
Cekin dibuka dari Beranda (kartu "Cek kondisi usaha") dan dari sapaan pertama Cilin.
```

---

## 8. Layar utama (wireframe)

Wireframe untuk lebar ponsel 360 px. Kotak menunjukkan tata letak, bukan tampilan akhir.

### 8.1 Sapaan pertama dan Cekin

```
┌──────────────────────────────────┐
│   [Cilin senang 96px]            │
│  "Halo Kak, aku Cilin! Aku bantu │
│   cek usaha, bikin konten,       │
│   nyatat, dan nyiapin berkas."   │
│                                  │
│  [ Cek kondisi usahaku ]  ← utama│
│  [ Langsung coba Catetin ]       │
│                                  │
│  🛈 Data tersimpan di HP Kakak.  │
│    Teks yang diketik diproses    │
│    layanan AI. Jangan tulis      │
│    nomor rekening/KTP.           │
└──────────────────────────────────┘
```
(Penanda 🛈 diganti ikon `Info`.)

Layar pertanyaan Cekin (satu pertanyaan per layar):

```
┌──────────────────────────────────┐
│ ← Kembali          Lewati        │
│ Pertanyaan 3 dari 7  ▓▓▓░░░░     │
│                                  │
│ [Cilin 40px] "Seberapa rutin     │
│  Kakak promosi atau posting?"    │
│                                  │
│  ( ) Tiap minggu                 │
│  ( ) Kadang-kadang               │
│  ( ) Hampir tidak pernah         │
│                                  │
│  atau ceritakan sendiri:         │
│  [ ketik di sini...          ]   │
│                                  │
│  [ Lanjut ]                      │
└──────────────────────────────────┘
```

Pilihan jawaban berupa tombol radio besar (area sentuh ≥ 48 px). Kolom cerita bebas bersifat opsional.

### 8.2 Beranda dan Kartu Kondisi

```
┌──────────────────────────────────┐
│ Halo, Kak!                  ⚙    │
│ ┌──────────────────────────────┐ │
│ │ [Cilin] "Hari ini kita mulai │ │
│ │ dari catat penjualan, ya."   │ │
│ │ [ Catat sekarang ]           │ │
│ └──────────────────────────────┘ │
│ Kondisi usaha         Ulangi cek │
│ ┌────────────┐ ┌────────────┐    │
│ │ Pemasaran  │ │ Keuangan   │    │
│ │ ⚠ PRIORITAS│ │ ⚠ PERLU... │    │
│ │ "Belum ada │ │ "Kadang    │    │
│ │ kanal..."  │ │ mencatat"  │    │
│ └────────────┘ └────────────┘    │
│ ┌────────────┐ ┌────────────┐    │
│ │ Legalitas  │ │ Digital    │    │
│ │ ✓ AMAN     │ │ ✓ AMAN     │    │
│ └────────────┘ └────────────┘    │
│ Rencana 30 hari  Minggu 1 dari 4 │
│  ☐ Catat semua penjualan 7 hari  │
│  ☐ Buat 3 caption produk andalan │
│ Perkiraan untung minggu ini      │
│ Rp 320.000                       │
├──────────────────────────────────┤
│ 🏠   📝    📣    📁    💬        │
│Beranda Catetin Ramein Siapin Cilin│
└──────────────────────────────────┘
```

Tiap kartu area memuat lencana status (ikon + teks), satu kalimat alasan, dan dapat diketuk menuju modul terkait. Langkah rencana yang selesai ditandai otomatis bila aksinya terdeteksi (misalnya penjualan sudah tercatat di 7 hari berbeda).

### 8.3 Catetin: catat lewat chat

```
┌──────────────────────────────────┐
│ Catetin       [Riwayat][Laporan] │
│                                  │
│ [Cilin] "Ceritakan penjualan atau│
│  belanjamu hari ini, Kak."       │
│                                  │
│            ┌─────────────────────┤
│            │tadi jual 20 es teh  │
│            │5 ribuan, beli gula  │
│            │30 ribu              │
│            └─────────────────────┤
│ [Cilin berpikir...]              │
├──────────────────────────────────┤
│ (jual 5 es teh) (beli tepung)    │
│ [ ketik transaksi...       ] [➤] │
├──────────────────────────────────┤
│ 🏠   📝    📣    📁    💬        │
└──────────────────────────────────┘
```

Sheet konfirmasi (muncul setelah AI mengurai):

```
┌──────────────────────────────────┐
│            ───                   │
│ Aku catat begini, benar Kak?     │
│                                  │
│ ↑ Masuk  es teh   20 × Rp5.000   │
│                     Rp100.000 ✎🗑│
│ ↓ Keluar gula      1 × Rp30.000  │
│                     Rp30.000  ✎🗑│
│ ⚠ Cek dulu ya: ... (bila ragu)   │
│ ☐ Tandai sebagai uang pribadi    │
│                                  │
│ Hari ini: masuk Rp100.000        │
│           keluar Rp30.000        │
│ [ Simpan 2 transaksi ]           │
│ [ Batal ]                        │
└──────────────────────────────────┘
```

Bila AI mengajukan pertanyaan balik, bilah chip menampilkan jawaban cepat dan **tidak ada** sheet konfirmasi sampai informasinya lengkap. Setelah tersimpan: toast "Beres! Sudah kucatat." dan Cilin *berhasil* selama 1,5 detik.

### 8.4 Catetin: laporan

```
┌──────────────────────────────────┐
│ ← Laporan     [Hari|Minggu|Bulan]│
│ Minggu ini, 15 - 21 Des          │
│                                  │
│ Perkiraan untung jualan          │
│ Rp 410.000                       │
│ Belum termasuk keripik karena    │
│ modalnya belum dihitung. [Hitung]│
│                                  │
│ Masuk      Keluar     Sisa uang  │
│ 1.250.000  930.000    320.000    │
│ Belanja stok ikut terhitung...   │
│ [Grafik batang per hari  ▂▅▃▇▂]  │
│ Pengeluaran terbesar             │
│  1. Tepung   Rp 400.000          │
│  2. Telur    Rp 250.000          │
│ ✦ [Cilin] Penjelasan singkat     │
│   (angka dari kode, kata dari AI)│
│ Dibuat dengan bantuan AI         │
└──────────────────────────────────┘
```

Grafik batang adalah SVG buatan sendiri, dengan **tabel data alternatif** yang dapat dibaca pembaca layar. Transaksi pribadi tidak diikutkan, dan hal ini dinyatakan di bawah ringkasan: "Uang pribadi tidak dihitung."

### 8.5 Catetin: kalkulator HPP (4 langkah)

```
Langkah 1: Produk & hasil per batch  (nama produk, hasil per batch)
Langkah 2: Bahan  (daftar: nama, harga beli, jumlah beli, jumlah dipakai)
Langkah 3: Biaya lain  (tenaga kerja, gas/listrik, kemasan per unit, alat)
Langkah 4: Hasil
┌──────────────────────────────────┐
│ HPP per gelas        ≈ Rp 1.926  │
│ Total biaya batch    Rp 38.525   │
│                                  │
│ Untung yang Kakak mau:  [ 50 % ] │
│ Harga jual disarankan  Rp 3.000  │
│                                  │
│ Harga sekarang: [ Rp 2.000 ]     │
│ ⚠ TIPIS: untung ±4% per gelas    │
│ [ Pakai Rp 3.000 ] [ Simpan ]    │
│ ✦ Penjelasan Cilin               │
└──────────────────────────────────┘
```

Contoh angka sama dengan contoh di SDD 7.3: harga Rp2.000 sedikit di atas HPP Rp1.926,25 (untung ± 3,8%), jadi statusnya **tipis**, bukan rugi. Status **rugi** hanya muncul bila harga sekarang di bawah HPP. Status harga (rugi, tipis, cukup) ditampilkan dengan ikon dan teks.

### 8.6 Ramein

```
┌──────────────────────────────────┐
│ Ramein                           │
│ Produk yang mau dipromosikan     │
│ Nama produk*   [ Keripik singkong]│
│ Harga*         [ Rp 15.000      ]│
│ Keunggulan     [ pedas manis    ]│
│ Untuk siapa    [ anak sekolah   ]│
│ Gaya bahasa    (Santai)(Sopan)(Ceria)│
│ Klaim yang BOLEH disebut         │
│ [ tanpa MSG ]  + tambah          │
│ Ket: Cilin tidak akan menambah   │
│ klaim di luar ini.               │
│ [ Bikin konten ]                 │
└──────────────────────────────────┘
```

Layar hasil memakai tab: **Deskripsi | Caption | WhatsApp | Kalender**.

```
┌──────────────────────────────────┐
│ ← Keripik singkong               │
│ [Deskripsi][Caption][WA][Kalender]│
│ ┌──────────────────────────────┐ │
│ │ Caption santai               │ │
│ │ "Renyahnya bikin susah..."   │ │
│ │ [Salin] [Edit]               │ │
│ └──────────────────────────────┘ │
│ ┌ Caption promo ───────────────┐ │
│ ┌ Caption bercerita ───────────┐ │
│ ✦ Dibuat dengan bantuan AI.      │
│   Ini draf, boleh diedit.        │
│ [ Bikin ulang ]                  │
└──────────────────────────────────┘
```

Tab Kalender menampilkan 7 kartu hari (Hari 1 sampai 7) berisi jenis konten (diberi ikon dan teks), ide, dan teks pembuka yang dapat disalin.

### 8.7 Siapin

```
┌──────────────────────────────────┐
│ Siapin                           │
│ Mau siapin berkas untuk apa?     │
│ ┌ NIB ──────────── 2 dari 5 ✓ ─┐ │
│ ┌ KUR ──────────── 0 dari 6   ─┐ │
│ ┌ PIRT (pangan) ──── 0 dari 5 ─┐ │
│ [ Ringkasan Usaha ]              │
│ ⚠ Syarat bisa berubah. Cek ulang │
│   di situs resmi.                │
└──────────────────────────────────┘
```

Jumlah dokumen pada wireframe hanya ilustrasi; angka sebenarnya mengikuti basis pengetahuan yang sudah diverifikasi. Kartu "Sertifikasi halal" baru ditampilkan bila entrinya sudah diverifikasi (PRD SIA-01).

Layar checklist: daftar dokumen dengan pilihan status (*Belum*, *Sedang diurus*, *Siap*), tautan "Cara mengurus" ke panduan langkah demi langkah (memuat tautan sumber resmi dan tanggal verifikasi), serta kolom "Tanya Cilin soal berkas" (hanya dijawab dari basis pengetahuan). Tidak ada skor kelayakan atau janji pinjaman.

### 8.8 Chat umum Cilin

Mirip layar chat di 8.3 tetapi tanpa batasan modul. Balasan Cilin dapat menyertakan **tombol aksi** sesuai niat yang dikenali ("Buka Catetin", "Bikin konten", "Cek kondisi usaha"). Tombol aksi hanya menavigasi atau membuka alur yang sudah ada.

### 8.9 Pengaturan

Bagian: **Data saya** (Ekspor, Impor, Hapus semua data), **Privasi** (penjelasan singkat), **Pasang di landing page** (panduan dan satu baris kode tombol "Kelola usaha" di dalam sheet), **Tampilan** (ukuran teks, mode gelap bila ada), **Tentang** (versi, tim, lisensi aset, tautan GitHub, penjelasan penggunaan AI).

---

## 9. Suara dan teks (microcopy)

### 9.1 Pedoman

- Bahasa Indonesia sehari-hari, kalimat pendek, sapaan **"Kak"**.
- Satu gagasan per kalimat; hindari istilah teknis. Bila perlu, jelaskan (HPP = modal untuk bikin satu produk).
- Aktif dan ramah, tidak menggurui dan tidak berlebihan.
- Jangan menjanjikan hasil ("pasti laris", "pasti disetujui").
- Selalu katakan apa yang terjadi dan apa langkah berikutnya.

| Hindari | Pakai |
|---|---|
| Input transaksi | Catat penjualan |
| Terjadi kesalahan sistem | Wah, ada yang tidak beres. Coba lagi ya, Kak. |
| Laba bersih | Perkiraan untung jualan (dari HPP) |
| Selisih kas | Sisa uang (jangan disebut untung) |
| Harga pokok produksi | Modal per produk (HPP) |
| Validasi gagal | Ada yang perlu dicek dulu |
| Skor kelayakan kredit | *(tidak dipakai)* |

### 9.2 Teks kunci

| Konteks | Teks |
|---|---|
| Sapaan | "Halo Kak, aku Cilin! Mau mulai dari mana?" |
| Memuat | "Sebentar ya Kak, aku pikirkan dulu..." |
| Berhasil simpan | "Beres! Sudah kucatat." |
| Pertanyaan balik | "Jualnya berapa, Kak? Aku belum menemukan harganya." |
| Tidak yakin | "Hmm, aku belum yakin soal itu, Kak. Lebih aman cek di situs resminya ya." |
| Galat jaringan | "Lagi tidak ada internet. Pencatatan manual tetap bisa dipakai." |
| Galat AI | "Aku lagi kesulitan menjawab. Coba lagi sebentar lagi ya, Kak." |
| Kuota habis | "Hari ini jatah bantuan AI sudah habis. Kakak tetap bisa mencatat manual, besok kita lanjut." |
| Keadaan kosong (Catetin) | "Belum ada catatan. Ketik penjualan pertama Kakak, aku bantu catat." |
| Penanda AI | "Dibuat dengan bantuan AI. Ini draf, boleh diedit." |
| Privasi | "Data usaha disimpan di HP Kakak. Teks yang diketik untuk fitur AI diproses layanan AI pihak ketiga, dan suara dari tombol mikrofon diolah layanan bawaan browser. Jangan sebut nomor rekening, PIN, atau KTP." |
| Peringatan harga rugi | "Harga jual Kakak di bawah modal per produk. Setiap penjualan bisa bikin rugi." |
| Peringatan Siapin | "Syarat bisa berubah. Cek ulang di situs resmi sebelum mengurus." |
| Sebelum hapus semua | "Semua catatan, produk, dan konten di HP ini akan terhapus dan tidak bisa dikembalikan. Sudah ekspor cadangan?" |
| Gagal menyalin | "Belum bisa menyalin otomatis, Kak. Blok teksnya, lalu salin sendiri ya." |
| Penolakan data sensitif | "Sebaiknya jangan tulis nomor rekening, PIN, atau KTP di sini, Kak. Hapus dulu ya." |

---

## 10. Aksesibilitas (WCAG 2.2 AA)

| Area | Ketentuan |
|---|---|
| Bahasa | `<html lang="id">` |
| Kontras | Seluruh pasangan warna lulus tabel pada bagian 3.1 |
| Target sentuh | ≥ 44 × 44 px dengan jarak memadai antartarget |
| Keyboard | Semua fungsi dapat dioperasikan; urutan fokus logis; indikator fokus jelas (garis 3 px `--green-700`, offset 2 px) |
| Pembaca layar | Tiap halaman punya judul tab sendiri, dan fokus pindah ke judul halaman saat layar berganti; label pada semua kolom; `aria-live="polite"` untuk pesan chat baru dan status memuat; lencana status memiliki teks; grafik memiliki tabel alternatif |
| Warna | Status tidak hanya dibedakan warna: selalu ada ikon dan teks |
| Gerak | Menghormati `prefers-reduced-motion`; tidak ada kedipan |
| Ukuran teks | `rem`; tata letak tetap utuh sampai pembesaran teks 200% |
| Formulir | Galat dijelaskan dalam teks dekat kolom dan diumumkan; tidak mengandalkan *placeholder* sebagai label |
| Sheet | Fokus terkunci di dalam, kembali ke pemicu saat ditutup, dapat ditutup dengan Esc |
| Waktu | Tidak ada batas waktu yang memaksa; toast bertombol Urungkan tidak menghilangkan akses lain |

---

## 11. Responsif

| Lebar | Tata letak |
|---|---|
| < 600 px (ponsel, target utama 360 px) | Satu kolom; navigasi bawah; sheet bawah |
| 600 sampai 1023 px (tablet) | Satu kolom berlebar maks 640 px di tengah; navigasi bawah |
| ≥ 1024 px (desktop, termasuk saat juri menilai) | Rel navigasi kiri (ikon + label), konten tengah maks 720 px, **panel chat Cilin di kanan** (360 px) yang dapat diciutkan; sheet menjadi dialog tengah |

Gunakan `dvh` untuk tinggi layar dan `env(safe-area-inset-*)` untuk area aman. Gambar dan SVG fluid. Hindari gulir horizontal.

---

## 12. Landing page

Tujuan: dalam satu gulir, juri memahami **masalah**, **solusi**, dan **bukti bahwa produk berfungsi**, lalu mencobanya dalam satu klik. Landing page adalah karya yang dinilai, sehingga harus rapi, cepat, dan responsif.

### 12.1 Struktur

Urutan, tata letak, gerak, dan teks setiap bagian ditetapkan di **[`design-brief.md`](design-brief.md) bagian 5**. Ringkasnya:

| No | Bagian | Isi |
|---|---|---|
| 1 | **Hero** | Pesan utama "Teman cerdik untuk usaha kecilmu." dengan warung Bu Rina dalam 3D dan Cilin di kasirnya; tombol **Coba BANTUIN** dan **Lihat cara kerja** |
| 2 | **Demo: coba Cilin** | Jendela aplikasi interaktif dengan tab 4 modul; cerita Bu Rina → konfirmasi → sisa uangnya terjawab; tanpa AI. Diikuti daftar **Empat modul** |
| 3 | **Masalah** | Angka besar 70,2% dengan sumber dan tahun + 3 poin masalah |
| 4 | **Cara kerja (jalan Bu Rina)** | Gerobak melaju mengikuti gulir melewati empat langkah, satu langkah per modul; nomornya terisi saat dilewati |
| 5 | **Ngobrol jadi hasil** | Percakapan contoh di kiri → Kartu Kondisi / Laporan / Caption di kanan |
| 6 | **Janji Cilin** | 4 janji (konfirmasi dulu, angka dihitung kode, jujur kalau tidak yakin, data di HP) |
| 7 | **Kartu fitur** | 4 kartu berilustrasi: ngobrol atau ketuk, bahasa sehari-hari, tanpa sinyal, pasang di HP |
| 8 | **Tanya jawab** | 6 pertanyaan dalam akordeon |
| 9 | **CTA akhir + panorama** | "Mulai dari satu catatan." + panorama Jalan Cilin dengan 4 gelembung |
| 10 | **Footer** | Modul, tentang, karya (GitHub, video bila sudah ada), tim dan sekolah, penafian satu baris |

"Kenalan dengan Cilin" dibagi ke kalimat hero, demo (ekspresi Cilin), dan Janji Cilin. "Tentang tim" dan "AI, privasi, dan batasan" berada di Janji Cilin, Tanya jawab, dan footer.

### 12.2 Draf teks

**Hero** (pesan utama; cerita es teh hanya untuk gambar dan demo, keputusan owner 24 Desember 2026)
- Eyebrow: *Untuk UMKM mikro di Indonesia*
- Judul: **Teman cerdik untuk usaha kecilmu.**
- Subjudul: *Ceritakan usahamu ke Cilin. Cilin bantu catat untung-rugi, bikin konten promosi, dan siapkan berkas.*
- Tombol: **Coba BANTUIN** · Lihat cara kerja
- Catatan kecil: *Tanpa daftar akun. Data tersimpan di HP-mu.*
- Deskripsi halaman (meta): *BANTUIN membantu UMKM mengenali masalah, memasarkan produk, mencatat untung-rugi, dan menyiapkan berkas. Cukup ngobrol dengan Cilin.*

**Masalah** (ganti angka bila ada sumber yang lebih baru; selalu tulis tahun dan sumber)

| Angka | Keterangan | Sumber |
|---|---|---|
| **70,2%** | pemilik UMKM bermasalah saat memasarkan produk | DSInnovate, 2023, 1.500 pemilik UMKM |

Landing hanya menampilkan satu angka supaya teksnya tidak menumpuk (26 Desember 2026). Cadangan untuk poster, video, atau presentasi: **51%** UMKM terkendala akses modal (Apindo, 2023, 1.083 responden) dan **> 90%** UMKM disebut belum memanfaatkan AI dalam bisnis (Menteri UMKM, Juli 2026).

Kalimat akar masalah: *"Masalah UMKM sering berakar dari minimnya pembeli. Karena itu BANTUIN mulai dari pemasaran dan catatan usaha."*

**Empat modul**

| Modul | Manfaat satu kalimat |
|---|---|
| Cekin | Ceritakan usahamu, dapat rencana 30 hari. |
| Ramein | Bikin deskripsi, caption, dan kalender konten dalam hitungan detik. |
| Catetin | Catat lewat chat, tahu untung-rugi dan harga jual yang aman. |
| Siapin | Cek dokumen yang masih kurang dan rangkum usahamu. |

**Cara kerja:** 1) *Ceritakan* dengan bahasa sehari-hari. 2) *Konfirmasi* hasil yang kubuat. 3) *Selesai*, datamu tersimpan di HP-mu.

**Janji Cilin:** *Aku jujur kalau tidak tahu. Aku tanya dulu sebelum menyimpan. Aku tidak pernah minta nomor rekening atau PIN.*

**Penafian (footer):** *BANTUIN adalah alat bantu berbasis AI, bukan penasihat keuangan, pajak, atau hukum.* Cukup sekali di footer; soal data yang diproses AI, kemungkinan salah, dan pinjaman dijawab di Tanya jawab.

### 12.3 Tata letak

- Hero: teks dan tombol lebih dulu, warung 3D di bawahnya. Mulai 900 px teks di kiri dan warung di kanan. Panorama yang bisa digeser menyamping ada di penutup. Detail di design-brief 4.7, 5.1, dan 5.9.
- Latar bergantian krem dan putih; satu bagian berlatar hijau tua (Cilin dan janji) dengan teks putih.
- Tombol utama selalu terlihat tanpa menggulir pada layar pertama.
- Tautan Coba BANTUIN membuka `/app` dalam satu klik, tanpa masuk akun.
- Gambar: WebP/AVIF; maskot SVG; cuplikan layar dengan `width` dan `height` eksplisit untuk menghindari pergeseran tata letak.
- Demonstrasi utama adalah demo Catetin interaktif. Tombol dan tautan video tidak ditampilkan selama videonya belum ada (keputusan owner, 24 Desember 2026); keduanya muncul begitu tautannya diisi di `components/landing/identitas.ts`.

### 12.4 Kinerja dan aksesibilitas

Sasaran: Performance ≥ 90, Accessibility ≥ 95 (Lighthouse mobile), LCP ≤ 2,5 detik, JavaScript awal ≤ 170 KB gzip (SDD 5.5).

---

## 13. Poster

Berkas PDF, maksimal 10 MB. Ketentuan dari panduan lomba dipatuhi sebagai berikut:

```
┌───────────────────────────────────────────────┐
│ [Logo UII] [Logo Sekolah]        ← KIRI ATAS  │
│                                               │
│  BANTUIN                                      │
│  Teman cerdik untuk usaha kecilmu             │
│                          [Cilin senang besar] │
│  MASALAH   (3 angka + sumber + tahun)         │
│  SOLUSI    (4 modul: ikon + 1 kalimat)        │
│  CARA KERJA (3 langkah) + 3 cuplikan layar    │
│  AI & KUALITAS (hasil uji, cara kerja AI)     │
│                                               │
│ [Foto] [Foto] [Foto] [Foto]   (foto + nama)   │
│                                               │
│ Nama Tim                           [QR GitHub]│
│ Nama Sekolah                       [QR YouTube]
│ Anggota: A, B, C, D        ← KIRI BAWAH       │
│                            KANAN BAWAH →      │
└───────────────────────────────────────────────┘
```

Daftar periksa poster:
- Logo UII (unduh dari tautan panitia) dan logo sekolah di **kiri atas**.
- **Dua kode QR di kanan bawah**: repositori GitHub dan video YouTube, masing-masing berlabel jelas.
- **Foto dan nama** setiap anggota; **nama tim, nama sekolah, dan nama anggota di kiri bawah**.
- Tautan QR **sama persis** dengan yang dikirim lewat Google Form dan dengan README.
- Uji pindai QR dari jarak cetak dan dari layar sebelum diekspor.
- Palet dan font mengikuti bagian 3; kontras teks lulus; sumber angka dicantumkan lengkap dengan tahun.
- Ekspor PDF dan periksa ukuran berkas (≤ 10 MB).

---

## 14. Storyboard video demo (3 sampai 5 menit)

Target durasi ± 4 menit 30 detik. Unggah ke YouTube dan pastikan tautan dapat dibuka tanpa izin.

| Waktu | Bagian | Isi layar | Narasi inti |
|---|---|---|---|
| 0:00 – 0:20 | **Pembuka identitas** (wajib) | Nama tim dan anggota, nama sekolah, **logo sekolah dan logo UII**, judul BANTUIN | Perkenalan singkat tim |
| 0:20 – 0:50 | Masalah | 3 angka masalah dengan sumber dan tahun | Mengapa UMKM butuh bantuan |
| 0:50 – 1:20 | **Gambaran karya** (product overview) | Landing page, Cilin, empat modul | Apa itu BANTUIN dan bagaimana alurnya |
| 1:20 – 1:50 | Demo Cekin | Kuesioner, Kartu Kondisi, rencana 30 hari | "Mulai dari mengenali kondisi usaha" |
| 1:50 – 2:50 | Demo **Catetin** | Catat lewat chat, konfirmasi, laporan, HPP dan saran harga | Fitur inti; tekankan konfirmasi dan angka dihitung kode |
| 2:50 – 3:30 | Demo **Ramein** | Formulir, deskripsi, caption, kalender 7 hari | Konten tanpa menulis perintah AI |
| 3:30 – 3:55 | Demo Siapin | Checklist, Ringkasan Usaha, peringatan cek ulang | Menyiapkan berkas tanpa janji pinjaman |
| 3:55 – 4:15 | AI dan proses vibe coding | Cuplikan proses, hasil uji | Bagaimana AI dipakai dan dijaga kualitasnya |
| 4:15 – 4:30 | Penutup | Tim, tautan, ajakan mencoba | Terima kasih |

Tips rekam: gunakan **data contoh** yang sudah disiapkan; rekam saat koneksi stabil; siapkan mode demo sebagai cadangan; beri teks pada layar untuk bagian penting; pastikan suara jelas dan tidak ada data pribadi nyata di layar.

---

## 15. Daftar periksa mutu desain

| Item | Diperiksa |
|---|---|
| Semua teks berbahasa Indonesia sehari-hari, sapaan "Kak" konsisten | ☐ |
| Tidak ada teks putih di atas oranye | ☐ |
| Semua target sentuh ≥ 44 px | ☐ |
| Status selalu berupa ikon + teks + warna | ☐ |
| Hasil AI selalu memiliki penanda dan dapat diedit | ☐ |
| Ada konfirmasi sebelum menyimpan dan sebelum menghapus | ☐ |
| Ekspresi Cilin sesuai keadaan (memuat, berhasil, ragu) | ☐ |
| `prefers-reduced-motion` dihormati | ☐ |
| Tampilan diuji pada 360 px, 768 px, dan 1280 px | ☐ |
| Teks tetap utuh pada pembesaran 200% | ☐ |
| Ikon antarmuka hanya dari Phosphor; ilustrasi dan ikon modul buatan sendiri | ☐ |
| Tidak ada kode, gambar, atau ikon yang disalin dari Lokerin atau sumber tanpa lisensi | ☐ |
| Font, ikon, aset: lisensi tercatat di README | ☐ |
| Tidak ada klaim yang menjanjikan hasil (laris, pinjaman disetujui) | ☐ |
| Landing page: sumber dan tahun tertera pada semua angka | ☐ |
| QR poster sama dengan tautan pengumpulan | ☐ |

---

## 16. Aset yang perlu disiapkan

| Aset | Format | Catatan |
|---|---|---|
| Maskot Cilin (4 ekspresi) | SVG | Diekspor dari ilustrasi vektor; palet pada bagian 2.2 |
| Ilustrasi Jalan Cilin | Komponen SVG (React) | Tampak depan, dibangun dari primitif; lihat design-brief bagian 4 dan ADR-012 |
| Ikon modul line-art (4) | Komponen SVG 48 × 48 | Garis 2 px tinta, satu aksen warna modul; dibuat sendiri |
| Logo BANTUIN | SVG | Logotype + garis oranye |
| Ikon PWA | PNG 192 dan 512 px, versi *maskable* | Cilin senang di atas latar krem |
| Cuplikan layar | WebP | Dari data contoh; tanpa data pribadi nyata |
| Font | WOFF2 | Plus Jakarta Sans *variable* dan JetBrains Mono 500, subset Latin |
| Logo UII dan logo sekolah | Sesuai berkas panitia/sekolah | Hanya untuk poster dan pembuka video |
| Foto anggota | JPG/WebP | Izin dari tiap anggota |

---

## Lampiran. Catatan untuk agen koding

- **Antarmuka mobile:** gunakan skill `apple-design`. Terapkan target sentuh, *safe area*, hierarki, sheet, dan navigasi bawah seperti pada dokumen ini.
- **Kode web modern:** gunakan skill `modern-web-guidance` (GoogleChrome). Manfaatkan `<dialog>`, CSS nesting, `container queries`, `dvh`, dan `Intl`.
- **Ikon:** Phosphor Icons untuk antarmuka; ikon modul dan ilustrasi digambar sendiri sebagai SVG.
- **Tema:** ikuti `design-brief.md`. Jangan menyalin kode, gambar, atau ikon dari repo Lokerin.
- Semua nilai warna, jarak, radius, dan gerak harus berasal dari token pada bagian 3 (variabel CSS), bukan angka acak di komponen.
- Bangun komponen mengikuti spesifikasi pada bagian 5 dan uji kontras serta fokus pada tiap komponen.

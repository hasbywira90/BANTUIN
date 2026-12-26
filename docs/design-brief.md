# BANTUIN: Design Brief "Jalan Cilin"

| | |
|---|---|
| **Versi / status** | 0.3, draf kerja |
| **Tanggal** | 21 Desember 2026 |
| **Melengkapi** | [`DESIGN.md`](DESIGN.md) (token, komponen aplikasi, microcopy, aksesibilitas). Dokumen ini mengatur **gaya visual, landing page, ilustrasi, dan komponen dasar**. Bila ada beda soal hal-hal itu, dokumen ini yang berlaku. |
| **Isi dan identitas** | `BANTUIN_Dokumen_Konsep.pdf`: masalah dan angka, 4 modul, Cilin, warna hijau-krem-oranye, batasan yang tidak diklaim |
| **Acuan suasana** | [lokerin.site](https://lokerin.site/): ritme halaman (hero di tengah, demo interaktif dalam bingkai, bagian bereyebrow, satu bagian khas yang bergerak saat di-scroll, panorama penutup). **Hanya acuan suasana.** Motif, demo, bagian khas, warna, dan teks BANTUIN sengaja berbeda (bagian 1.1). Repo Lokerin tidak berlisensi, jadi kode, gambar, logo, dan ikonnya tidak boleh disalin (ADR-011). |

---

## 1. Ide

Landing BANTUIN terasa seperti **berjalan di jalan kampung bersama Cilin**. Halaman dibuka dengan judul besar di tengah dan, samar di belakangnya, deretan lapak UMKM yang digambar line-art. Tepat di bawahnya ada **jendela aplikasi yang bisa dicoba**: pengunjung mengetuk contoh kalimat, Cilin mencatatnya, lalu laporan langsung berubah.

Bagian khas di tengah halaman adalah **buku catatan yang terisi sendiri saat di-scroll**. Satu baris per modul, dengan Cilin ikut turun di pinggir halaman. Halaman ditutup dengan panorama jalan kampung yang lengkap: empat usaha berkanopi oranye dan gelembung chat di atasnya.

Kesan yang dituju: tenang, lega, hangat, terasa "dekat rumah". Tidak ramai, tidak kekanak-kanakan.

### 1.1 Mirip di mana, beda di mana

| Aspek | Lokerin | BANTUIN |
|---|---|---|
| Ritme halaman | Hero tengah → demo berbingkai → bagian bereyebrow → bagian khas scroll → panorama penutup | **Sama polanya** (yang diambil) |
| Latar hero | Kota isometrik samar | Jalan kampung **tampak depan** samar (deretan lapak, kabel listrik) |
| Demo di bawah hero | Peta kota, pin → kartu lowongan | **Chat Cilin yang bisa dicoba**: kalimat → sheet konfirmasi → laporan, dengan tab 4 modul |
| Bagian khas scroll | Jalur berkelok yang terisi oranye | **Buku catatan bergaris** yang barisnya tertulis satu per satu, dicentang, Cilin ikut turun |
| Penanda di ilustrasi | Pin peta oranye | **Gelembung chat** berisi kalimat pemilik usaha + chip modul |
| Tokoh | Kurir naik motor | **Cilin** (maskot dengan 4 ekspresi) |
| Panorama penutup | Gunung, bukit, sawah, jalan berkelok | Jalan kampung: ruko, warung tenda, gerobak, layangan, trotoar ubin |
| Warna aksen antarmuka | Oranye | **Hijau tua** (dari PDF); oranye hanya di ilustrasi, titik eyebrow, tombol aksen |
| Eyebrow | Pil berfont piksel | Pil berfont mono (JetBrains Mono), tanpa font piksel |
| Fitur khusus | Mode baca-dengar, kartu kerja QR | Pencatatan lewat chat, data di HP, mode demo |

---

## 2. Aturan warna

Semua token didefinisikan di [`DESIGN.md`](DESIGN.md) 3.1 dan 3.4.

| Warna | Boleh | Tidak boleh |
|---|---|---|
| `--green-700` | Tombol utama, judul baris kedua, tautan, teks eyebrow, ikon aktif, tinta "tulisan" di buku catatan | Isian besar di ilustrasi |
| `--orange-500` | Kanopi 4 usaha yang disorot, titik eyebrow, layangan, syal Cilin, garis bawah logotype, tombol aksen (teks tinta), stabilo di buku catatan | **Teks putih di atasnya**; teks oranye di bawah 19 px (pakai `--orange-700`) |
| `--art-line` | Semua garis ilustrasi dan ikon modul | Teks |
| `#EFE6D6` | Bidang bayangan di ilustrasi | Teks |
| `--cream` / `--surface` / `--sand` | Latar halaman / kartu, gelembung, jendela demo / ubin dan kolom input | – |
| Warna modul (`--m-*`) | Chip modul, garis atas ubin, titik di baris buku catatan | Satu-satunya pembeda informasi; latar besar |

Rumus singkat: **ilustrasi = garis + krem + oranye; antarmuka = tinta + hijau + putih.**

---

## 3. Tipografi, bentuk, tombol

### 3.1 Tipografi

| Elemen | Ketentuan |
|---|---|
| Judul hero | Plus Jakarta Sans 800, `clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem)`, `line-height: 1.08`, `letter-spacing: -.035em`, `text-wrap: balance`, rata tengah. Baris kedua `--green-700`, `display: block` |
| Judul bagian (H2) | 800, `clamp(1.75rem, 1.4rem + 1.6vw, 2.5rem)`, `letter-spacing: -.025em`, rata kiri. Bagian yang ditekankan diberi warna `--green-700` |
| Angka besar | 800, `clamp(2.5rem, 2rem + 2vw, 3.5rem)`, `--green-700`, `tabular-nums` |
| Badan landing | 500, 18 px di ponsel, `line-height: 1.6` |
| Badan aplikasi | 400 sampai 500, 16 px (DESIGN 3.2) |
| Eyebrow | Pil putih bergaris tipis; di dalamnya titik oranye 8 px + JetBrains Mono 500, 12 px, kapital, `letter-spacing: .14em`, `--green-700` |
| Penomoran | JetBrains Mono, 13 px, `--ink-muted`, format "01 / 04" |
| Tulisan di buku catatan | Plus Jakarta Sans 600 miring tipis (`font-style: italic` bila tersedia, atau `skewX(-4deg)`), `--green-700`. Tidak memakai font tulisan tangan tambahan |
| Angka uang | `font-variant-numeric: tabular-nums` |

### 3.2 Bentuk

- Kartu dan ubin: radius 16, garis 1 px `--line`, bayangan hampir tidak ada (`0 1px 2px rgb(34 34 34 / .04)`).
- Tombol, chip, lencana, eyebrow: pil (radius 999).
- Jendela demo: radius 20, garis `--line`, bayangan `0 24px 56px -16px rgb(34 34 34 / .18)`; bilah atas krem dengan tiga titik abu dan alamat `bantuin.app · Warung Bu Rina`.
- Gelembung chat: radius `16 16 16 4` untuk Cilin (ekor kiri bawah), `16 16 4 16` untuk pengguna; Cilin putih bergaris, pengguna `--green-700` teks putih.
- Kepala halaman: menempel di atas, latar `rgb(255 247 234 / .82)` dengan `backdrop-filter: blur(12px)` dan garis bawah tipis.

### 3.3 Tombol pil bertekstur

```css
.tombol {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 48px; padding: 10px 22px; border: 1px solid transparent;
  border-radius: var(--r-pill); font-weight: 700; line-height: 1.3;
  transition: filter var(--t-fast), transform var(--t-fast);
  &:active:not(:disabled) { transform: translateY(1px); }
  &:disabled { opacity: .5; cursor: not-allowed; }
}
.tombol-utama {
  background: var(--btn-utama); border-color: #174A3B; color: #fff;
  box-shadow: inset 0 2px 2px rgb(255 255 255 / .35), inset 0 -3px 5px rgb(0 40 30 / .3), 0 3px 10px rgb(31 92 74 / .3);
}
.tombol-aksen {
  background: var(--btn-aksen); border-color: #D46E10; color: var(--ink);
  box-shadow: inset 0 2px 2px rgb(255 255 255 / .5), inset 0 -3px 5px rgb(140 60 0 / .25), 0 3px 10px rgb(242 140 40 / .3);
}
.tombol-garis {
  background: var(--btn-garis); border-color: var(--line); color: var(--ink);
  box-shadow: inset 0 1px 0 #fff, 0 3px 10px rgb(34 34 34 / .1);
}
```

Kontras: putih di titik paling terang gradasi hijau 5,15:1; tinta di titik paling gelap gradasi oranye 5,4:1. Keduanya lulus AA.

Fokus terlihat di semua elemen interaktif: `outline: 3px solid var(--green-700); outline-offset: 2px`.

---

## 4. Ilustrasi "Jalan Cilin"

Satu set primitif dipakai di tiga tempat: **latar hero** (samar), **panorama penutup** (penuh), dan **ilustrasi kecil** di beberapa bagian (6.x).

### 4.1 Lapisan panorama (dari belakang ke depan)

| Lapisan | Isi |
|---|---|
| 1. Langit | Latar krem polos; 2 sampai 3 awan pipih bergaris; satu **layangan oranye** dengan benang tipis |
| 2. Kabel | Dua kabel listrik melengkung melintang, tiang di kiri dan kanan, 3 sampai 5 burung kecil di kabel |
| 3. Latar belakang | Siluet atap rumah dan pohon kelapa/pisang, garis lebih pucat (opasitas 0,5) |
| 4. Deretan usaha | 8 sampai 10 bangunan berdempetan, **tampak depan**: ruko dua lantai, warung tenda, kios pulsa, toko kelontong, rumah produksi kecil, gerobak. Papan nama, jendela, pintu lipat, kursi plastik, galon, rak |
| 5. Trotoar | Satu garis tanah lurus, trotoar ubin kotak-kotak, selokan, pot tanaman |
| 6. Tokoh | Cilin berjalan membawa buku catatan (ekspresi *senang*); 1 sampai 2 pembeli sederhana |
| 7. Gelembung (HTML) | 4 gelembung chat di atas usaha yang disorot (4.2) |

Gaya garis: bidang depan putih, bidang bayangan `#EFE6D6`, garis `--art-line` 1,25 px dengan ujung bulat. Oranye hanya untuk 4 kanopi bergaris (oranye-putih), layangan, dan syal Cilin.

### 4.2 Usaha yang disorot

Nama memakai persona fiktif dari PRD bagian 4. Contoh angka harus sama dengan data contoh di aplikasi dan di demo.

| Usaha | Chip | Gelembung |
|---|---|---|
| Kedai Kopi Pak Dedi | **Cekin** | "Mulai benahin dari mana ya?" |
| Warung Dimsum Bu Rina | **Catetin** | "Laku 20 es teh 5 ribuan." → Cilin: "Sudah kucatat, Kak." |
| Lapak Baju Kak Sinta | **Ramein** | "Caption buat besok sudah siap." |
| Keripik Mbak Ani | **Siapin** | "Berkas PIRT: 2 dari 5 siap." |

### 4.3 Tiga pemakaian

| Tempat | Perlakuan |
|---|---|
| Latar hero | Lapisan 2 sampai 5 saja, opasitas ± 0,35, `mask-image` gradasi agar memudar ke atas dan ke bawah, gradasi radial krem di belakang teks agar judul tetap kontras. Tanpa gelembung, tanpa Cilin. `aria-hidden="true"` |
| Panorama penutup | Semua lapisan, penuh warna, selebar layar, di bawah CTA akhir dan di atas footer. Gelembung muncul bergantian saat masuk layar |
| Ilustrasi kecil | Potongan primitif (satu warung, gerobak, papan) untuk bagian Masalah, Janji Cilin, dan kartu fitur |

### 4.4 Gerak dan interaksi panorama

- Gelembung muncul satu per satu dari kiri ke kanan (jeda 600 ms, naik 8 px + memudar 250 ms) saat panorama masuk layar. Tanpa gerak berulang.
- Gelembung adalah `<button>` berlabel lengkap; mengetuknya menggulir ke demo (bagian 5.2) dan membuka tab modul itu.
- `prefers-reduced-motion: reduce`: semua gelembung langsung tampil.
- Ponsel (< 600 px): panggung `min-width: 880px` di wadah yang bisa digeser menyamping, posisi awal di tengah.

### 4.5 Implementasi

```
apps/web/src/ilustrasi/
├─ primitif.tsx       # Ruko, Warung, Kanopi(bergaris), Gerobak, Kios, Pohon, TiangKabel, Burung,
│                     #   Layangan, TrotoarUbin; tampak depan, ukuran dalam grid 8 px
├─ JalanCilin.tsx     # menyusun lapisan; prop `varian: 'latar' | 'panorama'`; ekspor USAHA
├─ GelembungUsaha.tsx # tombol HTML di atas SVG, posisi dari USAHA
├─ BukuCatatan.tsx    # bagian khas (5.4)
└─ ikon-modul.tsx     # 4 ikon line-art 48×48 (7.2)
```

- SVG murni dalam komponen React, `viewBox="0 0 1600 420"`, `preserveAspectRatio="xMidYMax slice"`, tanpa bitmap. Target ≤ 40 KB sebelum gzip.
- **Cadangan bila waktu habis (ADR-012):** panorama hanya lapisan 4 sampai 7; latar hero dihilangkan.

---

## 5. Landing page

### 5.0 Urutan bagian

| No | Bagian | Eyebrow | Padanan di Lokerin |
|---|---|---|---|
| 1 | Hero | UNTUK UMKM MIKRO DI INDONESIA | Hero |
| 2 | Demo: coba Cilin | – (menempel di bawah hero) | Peta berbingkai |
| 3 | Masalah | KENAPA BANTUIN | Kenapa Lokerin |
| 4 | Buku catatan (bagian khas) | CARA KERJA | Jalannya lamaran |
| 5 | Ngobrol jadi hasil | NGOBROL JADI HASIL | Obrolan jadi CV |
| 6 | Janji Cilin | BISA DIPERCAYA | Bisa dipercaya |
| 7 | Kartu fitur | RAMAH UNTUK SEMUA | Untuk semua orang |
| 8 | Tanya jawab | TANYA JAWAB | Tanya jawab |
| 9 | CTA akhir + panorama | – | CTA + panorama |
| 10 | Footer | – | Footer |

Bagian "Tim" dan "Demo video" (DESIGN 12.1) masuk ke footer dan bagian 9, agar ritme halaman tetap ringkas. Latar bagian bergantian krem `--cream` dan putih, dipisah garis tipis `--line`.

### 5.1 Hero

```
┌──────────────────────────────────────────────────────────────────────────┐
│ BANTUIN▁     Modul   Cara kerja   Janji Cilin   Tanya jawab  (Coba BANTUIN)│ ← kepala menempel
├──────────────────────────────────────────────────────────────────────────┤
│  ░░ latar samar: kabel, atap, deretan lapak tampak depan ░░░░░░░░░░░░░░░  │
│                 ( ● UNTUK UMKM MIKRO DI INDONESIA )                       │
│                         Teman cerdik                                      │
│                    untuk usaha kecilmu.   ← hijau                         │
│        Ceritakan usahamu ke Cilin. Cilin bantu catat untung-rugi,         │
│              bikin konten promosi, dan siapkan berkas.                    │
│                 ( Coba BANTUIN )   ( Lihat cara kerja )                   │
│            Tanpa daftar akun. Data tersimpan di HP-mu.                    │
│  ┌──────────────────── jendela demo (5.2) ──────────────────────────┐     │
```

| Elemen | Teks |
|---|---|
| Judul | Teman cerdik / untuk usaha kecilmu. |
| Kalimat | Ceritakan usahamu ke Cilin. Cilin bantu catat untung-rugi, bikin konten promosi, dan siapkan berkas. |
| Tombol | **Coba BANTUIN** (ke `/app`) · **Lihat cara kerja** (ke bagian 4) |
| Catatan kecil | Tanpa daftar akun. Data tersimpan di HP-mu. |

Judul hero adalah elemen LCP. Latar ilustrasi dimuat setelahnya dan tidak boleh menggeser tata letak.

### 5.2 Demo: coba Cilin

Jendela aplikasi selebar konten (maks 1120 px) yang menimpa bagian bawah hero.

```
┌─ ● ● ●        bantuin.app · Warung Bu Rina          ● Mode demo · tanpa AI ─┐
│ [Catetin] [Cekin] [Ramein] [Siapin]  ← tab modul                            │
├──────────────────────────────────────────────┬──────────────────────────────┤
│ [Cilin] Ceritakan penjualan atau belanjamu   │ HASIL                        │
│         hari ini, Kak.                       │ Hari ini · 21 Des            │
│                 ┌──────────────────────────┐ │ Masuk     Rp100.000          │
│                 │jual 20 es teh 5 ribuan,  │ │ Keluar    Rp30.000           │
│                 │beli gula 30 ribu         │ │ Sisa uang Rp70.000           │
│                 └──────────────────────────┘ │ [batang ▂▅]                  │
│ [Cilin berpikir → berhasil]                  │                              │
│ ┌ Aku catat begini, benar Kak? ───────────┐  │ Angka dihitung kode,         │
│ │ ↑ es teh 20 × Rp5.000   Rp100.000       │  │ bukan AI.                    │
│ │ ↓ gula                  Rp30.000        │  │                              │
│ │ ( Simpan )  ( Batal )                   │  │                              │
│ └─────────────────────────────────────────┘  │                              │
│ (jual 20 es teh 5 ribuan…) (beli tepung 50rb) (kemarin laku 12 brownies @35rb)│
└──────────────────────────────────────────────┴──────────────────────────────┘
  Contoh data. Di aplikasi, kalimat bebasmu diproses AI dan selalu kamu cek dulu.
```

Aturan demo:
- **Tidak memanggil AI dan tidak menyimpan apa pun.** Pengunjung memilih chip contoh kalimat (bukan mengetik bebas). Hasil urai diambil dari fixture yang sama dengan mode demo (API.md bagian 6), lalu diubah ke angka oleh `parseRupiah()` dan dihitung oleh fungsi laporan asli dari `packages/shared`. Jadi demo memperlihatkan logika sungguhan tanpa biaya dan tanpa risiko.
- Urutan per kalimat: gelembung pengguna → Cilin *berpikir* 700 ms → sheet konfirmasi → **Simpan** → Cilin *berhasil*, panel Hasil diperbarui dengan animasi angka singkat. **Batal** mengosongkan sheet.
- Tab modul mengganti isi jendela:

| Tab | Interaksi | Panel Hasil |
|---|---|---|
| Catetin (bawaan) | 3 chip kalimat seperti di atas | Ringkasan hari ini + batang |
| Cekin | 3 pertanyaan pilihan cepat (kanal jual, pencatatan, NIB) | Kartu Kondisi Usaha 4 area dari mesin aturan asli |
| Ramein | Pilih produk contoh (Keripik singkong / Dimsum / Kaos) dan nada | 3 caption dari fixture + tombol Salin + penanda AI |
| Siapin | Pilih tujuan (NIB / KUR / PIRT), centang dokumen | Persentase kesiapan + peringatan "Syarat bisa berubah" |

- Label "Mode demo · tanpa AI" selalu tampil di bilah atas. Tombol **Coba di aplikasi** di pojok kanan bawah membuka `/app`.
- Ponsel: tab menjadi chip yang bisa digeser; panel Hasil pindah ke bawah chat; bilah alamat disembunyikan.
- Aksesibilitas: area chat `role="log"` `aria-live="polite"`; tab memakai pola `tablist`; semua kontrol dapat dipakai dengan keyboard.
- Anggaran: kode demo dimuat *lazy* saat jendela mendekati layar (`IntersectionObserver`), agar JavaScript awal landing tetap ≤ 100 KB gzip.

### 5.3 Masalah

Dua kolom (ponsel: bertumpuk).

| Kiri | Kanan |
|---|---|
| H2: "Usaha kecil jarang kurang semangat. **Sering kurang pembeli.**" | Ilustrasi kecil: mockup HP berisi Kartu Kondisi Usaha, dikelilingi 3 sampai 4 kertas catatan miring yang melayang ("utang Bu Ijah 20rb?", "harga naik lagi", "caption apa ya…", "NIB itu apa?") |
| Angka besar **70,2%** + keterangan "pemilik UMKM bermasalah saat memasarkan produk (DSInnovate, 2023, 1.500 responden)" | |
| 3 kartu poin, masing-masing ikon kecil + judul + satu kalimat: **Bingung mulai dari mana** · **Untung-rugi tidak tercatat** · **Berkas belum siap** | |
| Paragraf akar masalah: "Masalah UMKM sering berakar dari minimnya pembeli [5]. Karena itu BANTUIN mulai dari promosi dan catatan usaha." | |
| Baris sumber kecil: 51% terkendala modal (Apindo, 2023) · > 90% belum memakai AI (Menteri UMKM, Juli 2026) | |

Semua angka wajib menyertakan sumber dan tahun (PRD LAN-01). Kertas catatan melayang naik-turun 4 px pelan; diam bila `prefers-reduced-motion`.

### 5.4 Bagian khas: buku catatan yang terisi

Bagian setinggi ± 2,5 layar dengan panggung yang menempel (`position: sticky`) selama digulir.

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ( ● CARA KERJA )                                                         │
│ Satu obrolan, empat urusan beres.  ← "empat urusan beres" hijau           │
│                                                                          │
│   ┌─ buku catatan bergaris (spiral di kiri) ─────────────────┐   [Cilin] │
│   │ 01  ✓ Cek kondisi usaha            Cekin   ● biru        │    ↕      │
│   │     "Prioritas: promosi & catatan"                       │   ikut    │
│   │ 02  ✓ Catat penjualan lewat chat   Catetin ● hijau       │   baris   │
│   │     "Untung minggu ini Rp320.000"                        │   aktif   │
│   │ 03  … Bikin konten promosi         Ramein  ● oranye      │           │
│   │ 04    Siapkan berkas               Siapin  ● ungu        │           │
│   └──────────────────────────────────────────────────────────┘           │
└──────────────────────────────────────────────────────────────────────────┘
```

- Buku catatan: kertas putih dengan garis biru pucat horizontal, margin merah tipis di kiri, spiral di sisi kiri. Digambar SVG + CSS, bukan gambar.
- Saat digulir, tiap baris **"ditulis"** berurutan: judul muncul dengan efek garis tulisan (lebar teks bertambah dari 0 lewat `clip-path`), lalu centang hijau digambar (`stroke-dashoffset`), lalu catatan kecil di bawahnya muncul dengan **stabilo oranye** tipis di bawah angka.
- Cilin berdiri di sisi kanan buku dan turun mengikuti baris aktif. Ekspresinya *berpikir* saat baris sedang ditulis dan *berhasil* setelah dicentang.
- Isi baris (teks dari PDF):

| No | Judul | Catatan kecil | Modul |
|---|---|---|---|
| 01 | Cek kondisi usaha | Jawab 7 pertanyaan, dapat rencana 30 hari | Cekin |
| 02 | Catat penjualan lewat chat | "jual 20 es teh 5 ribuan" → Rp100.000, dicek dulu baru disimpan | Catetin |
| 03 | Bikin konten promosi | Deskripsi, 3 caption, teks WhatsApp, kalender 7 hari | Ramein |
| 04 | Siapkan berkas | Checklist NIB, KUR, PIRT dan Ringkasan Usaha | Siapin |

- Penggerak: progres gulir bagian dihitung dari event `scroll` milik **Lenis** (`lenis.on('scroll', …)`, lihat 9.1), dibantu `IntersectionObserver` untuk mengaktifkan bagian. Tanpa pustaka animasi tambahan.
- `prefers-reduced-motion` dan peramban tanpa JavaScript: semua baris langsung tampil tertulis dan tercentang, tanpa sticky.
- Ponsel: buku selebar layar, Cilin kecil di pojok kanan atas buku, sticky dimatikan; baris tertulis saat masing-masing masuk layar.
- Pembaca layar membaca daftar biasa (`<ol>`) dengan teks lengkap; efek tulisan hanya visual.

### 5.5 Ngobrol jadi hasil

```
( ● NGOBROL JADI HASIL )
Cukup cerita. Cilin yang merapikan.  ← "Cilin yang merapikan" hijau

┌ Ngobrol dengan Cilin ─ [Cilin] ── 01:12 ┐            ┌ KARTU KONDISI USAHA ───────┐
│ Cilin: Jualan apa, Kak?                 │            │ Kedai Kopi Pak Dedi         │
│ Kamu:  Kopi susu, di depan kampus.      │  ─ JADI ─▶ │ [Pemasaran] Prioritas      │
│ Cilin: Jualnya di mana aja?             │            │ [Keuangan]  Perlu perhatian│
│ Kamu:  Cuma langsung, belum online.     │            │ [Legalitas] Aman           │
│ Cilin: Udah rutin nyatat?               │            │ [Digital]   Aman           │
│ Kamu:  Di buku, kadang lupa.            │            │ Minggu 1: catat 7 hari,    │
└─────────────────────────────────────────┘            │ buat 3 caption kopi susu   │
                                                       └────────────────────────────┘
```

- Tab di atas kartu hasil: **Kartu Kondisi** · **Laporan** · **Caption**. Mengganti tab mengganti percakapan contoh di kiri dan hasil di kanan (tiga pasangan tetap).
- Saat bagian masuk layar, gelembung chat muncul bergantian, lalu baris kartu hasil yang terkait disorot sebentar (latar `--green-50`). Diam bila `prefers-reduced-motion`.
- Catatan kecil di bawah: "Hasil AI ditandai dan selalu bisa diedit. Status di Kartu Kondisi dihitung aturan, bukan ditebak AI."

### 5.6 Janji Cilin (bisa dipercaya)

Dua kolom: kiri judul + kisi 2 × 2 poin; kanan ilustrasi papan.

| Elemen | Isi |
|---|---|
| H2 | "Cilin jujur, **dan datamu tetap milikmu.**" |
| Poin 1 | **Tanya dulu sebelum menyimpan.** Semua hasil Cilin tampil dulu dan bisa diubah. |
| Poin 2 | **Angka dihitung kode.** Untung-rugi dan HPP tidak ditebak AI. |
| Poin 3 | **Bilang kalau tidak yakin.** Untuk aturan legalitas, Cilin menunjuk situs resmi. |
| Poin 4 | **Data di HP-mu.** Tidak ada akun. Nomor rekening, PIN, dan KTP tidak pernah diminta. |
| Ilustrasi | Papan klip line-art berisi 3 baris janji dengan centang hijau, stempel miring **"JANJI CILIN"** bergaris hijau, dan Cilin kecil menempel di pojok papan. Satu label gantung oranye kecil: "Draf, boleh diedit" |

Bagian ini juga memuat penafian singkat dari PDF: bukan pengganti akuntan, tidak menjamin pinjaman, syarat bisa berubah.

### 5.7 Kartu fitur (ramah untuk semua)

H2: "Dipakai sambil **melayani pembeli.**" Empat kartu sejajar (ponsel 1 kolom, tablet 2 kolom), masing-masing ilustrasi kecil di panel `--sand` + judul + satu kalimat.

| Kartu | Ilustrasi | Teks |
|---|---|---|
| Ngobrol atau ketuk | HP dengan gelembung chat dan chip | Ketik seperti chat WhatsApp, atau ketuk pilihan yang sudah ada. |
| Bahasa sehari-hari | Gelembung "5 ribuan = Rp5.000" | "5rb", "lima ribu", "1,5 juta" dipahami. Istilah sulit dijelaskan. |
| Tetap jalan tanpa sinyal | HP dengan ikon tanpa sinyal dan buku catatan | Pencatatan manual dan laporan bisa dipakai tanpa internet. |
| Pasang di layar HP | HP dengan ikon BANTUIN di layar utama | Bisa dipasang seperti aplikasi, tanpa toko aplikasi. |

### 5.8 Tanya jawab

Dua kolom: kiri judul "Yang sering **ditanyakan.**" + kalimat "Belum ketemu? Tanyakan ke Cilin di aplikasi."; kanan akordeon (`<details>`), ikon plus berputar jadi silang.

1. Apakah BANTUIN berbayar?
2. Data usahaku disimpan di mana?
3. Apakah Cilin bisa salah?
4. Apakah BANTUIN bisa bantu dapat pinjaman?
5. Harus bisa pakai AI dulu?
6. Bagaimana kalau tidak ada internet?

Jawaban mengikuti PRD dan PDF (misalnya no. 4: membantu menyiapkan berkas dan ringkasan usaha, tetapi tidak memproses atau menjamin pinjaman).

### 5.9 CTA akhir dan panorama

Teks rata tengah di atas panorama Jalan Cilin penuh (4.3):

| Elemen | Teks |
|---|---|
| Judul | Mulai dari satu catatan. / **Cilin bantu sisanya.** |
| Kalimat | Coba catat penjualan hari ini. Cukup satu kalimat. |
| Tombol | **Coba BANTUIN** · **Tonton demo** (video YouTube, pemuat *facade*) |

### 5.10 Footer

Krem `--sand`. Kolom: logotype + satu kalimat + nama tim dan sekolah · **Modul** (Cekin, Ramein, Catetin, Siapin) · **Tentang** (Cara kerja, Janji Cilin, Tanya jawab, Sistem desain) · **Karya** (GitHub, Video demo, VibeIT 2026). Baris bawah: "© 2026 Tim BANTUIN · Informatics Expo UII 2026" dan penafian singkat. Tautan sumber data menuju daftar sumber.

---

## 6. Responsif ringkas

| Lebar | Perlakuan |
|---|---|
| ≥ 1024 px | Seperti sketsa; kontainer `min(100% - 48px, 1200px)` |
| 600 sampai 1023 px | Bagian dua kolom menjadi satu kolom; kartu fitur 2 kolom; demo tetap dua panel bila ≥ 768 px |
| < 600 px | Semua satu kolom; tombol hero lebar penuh bertumpuk; demo dan buku catatan selebar layar; panorama bisa digeser menyamping |

Tidak ada gulir horizontal halaman. Target sentuh ≥ 44 px di semua ukuran.

---

## 7. Komponen dasar

### 7.1 Daftar

| Komponen | Isi | Catatan |
|---|---|---|
| `Tombol` | Varian `utama`, `aksen`, `garis`, `bahaya`; ukuran `md` (48 px) dan `sm` (40 px, area sentuh 44 px) | 3.3 |
| `Eyebrow` | Pil + titik oranye + teks mono | `<p>`, bukan heading |
| `JudulBagian` | H2 dengan bagian `<em>` berwarna hijau | `<em>` diberi `font-style: normal` |
| `UbinModul` | Ikon modul 48 px, nama, "0n / 04", panah bulat | Satu `<a>`; garis atas 3 px warna modul |
| `JendelaDemo` | Bilah atas, tab modul, panel chat, panel hasil | 5.2; dimuat *lazy* |
| `GelembungChat` | Cilin / pengguna | Dipakai di demo, 5.5, dan aplikasi |
| `GelembungUsaha` | Chip modul + teks + ekor | `<button>`; 4.4 |
| `BukuCatatan` | Kertas bergaris, baris bernomor, centang, stabilo | 5.4 |
| `KertasMelayang` | Kertas catatan kecil miring | Dekoratif, `aria-hidden` |
| `MockupHP` | Bingkai HP CSS | Disembunyikan di ponsel |
| `KepalaLanding` | Logotype, tautan jangkar, tombol | Menempel dan buram saat digulir |
| `LencanaStatus` | Ikon + teks + warna | DESIGN bagian 5 |

### 7.2 Ikon modul line-art

Grid 48 × 48, garis 2 px, ujung dan sambungan bulat, satu aksen warna modul. Digambar sendiri.

| Modul | Gambar | Aksen |
|---|---|---|
| Cekin | Papan klip dengan kaca pembesar | Lensa `--m-cekin` |
| Ramein | Toa dengan tiga garis suara | Garis suara `--m-ramein` |
| Catetin | Buku catatan terbuka dengan koin | Koin `--m-catetin` |
| Siapin | Map berkas dengan centang | Centang `--m-siapin` |

Ikon antarmuka lainnya dari Phosphor (DESIGN bagian 4).

---

## 8. Halaman `/desain` (Could)

Etalase internal: Warna, Huruf, Logo, Cilin (4 ekspresi), Ikon modul, Tombol, Eyebrow, Ubin, Gelembung, Buku catatan, Jendela demo, potongan ilustrasi, Lencana status. Untuk tangkapan layar README dan poster. Tidak ditautkan dari navigasi utama (hanya dari footer "Sistem desain").

---

## 9. Aturan

- Teks berbahasa Indonesia sehari-hari, pendek dan konkret. Tanpa slogan kosong dan tanpa klaim hasil ("pasti laris", "pasti disetujui").
- Semua angka masalah memakai sumber dan tahun dari PDF, dan mengikuti catatan "batasan data" di PDF.
- Responsif 360 px sampai desktop, WCAG 2.2 AA, keyboard, fokus terlihat, `aria-label` pada tombol ikon, SVG dekoratif `aria-hidden="true"`.
- Gulir halus memakai **Lenis** (9.1). Gerak lain hanya dengan CSS dan Web Animations API, tanpa pustaka animasi lain. Semua gerak punya versi diam untuk `prefers-reduced-motion`.
- Anggaran: JavaScript awal landing ≤ 100 KB gzip, LCP ≤ 2,5 detik (SDD 5.5). Demo, buku catatan, dan panorama dimuat *lazy*.

### 9.1 Gulir halus dengan Lenis

Landing memakai [Lenis](https://github.com/darkroomengineering/lenis) (`lenis`, lisensi MIT) untuk gulir yang halus dan sebagai satu sumber progres gulir bagi buku catatan (5.4), panorama (4.4), dan kertas melayang (5.3). Keputusan: ADR-016.

| Aturan | Ketentuan |
|---|---|
| Cakupan | **Hanya di landing (`/`).** Aplikasi `/app` memakai gulir bawaan peramban, karena berisi daftar, sheet, dan kolom input yang harus terasa langsung |
| Pemasangan | Komponen `ReactLenis` dari `lenis/react` dengan opsi `root`, dibungkus di `LandingLayout`; impor `lenis/dist/lenis.css` |
| Opsi awal | `lerp: 0.07` (0,1 bawaan Lenis terasa terlalu mirip gulir biasa), `smoothWheel: true`, `syncTouch: false` (sentuhan di HP tetap gulir bawaan), `anchors: { offset: -72 }` agar tautan jangkar tidak tertutup kepala halaman |
| Gerak dikurangi | Bila `prefers-reduced-motion: reduce`, Lenis **tidak dipasang** sama sekali; halaman memakai gulir bawaan dan semua animasi berbasis gulir menampilkan keadaan akhir |
| Tautan jangkar | Tautan navigasi dan tombol "Lihat cara kerja" memakai `lenis.scrollTo('#id')`; fokus keyboard dipindah ke judul bagian tujuan setelah gulir selesai |
| Progres bagian | Hook `useProgresGulir(ref)` membaca `lenis.on('scroll')` dan menghitung 0–1 untuk bagian itu; komponen hanya memperbarui variabel CSS (`--progres`), bukan state React di setiap bingkai |
| Elemen dengan gulir sendiri | Wadah panorama yang bisa digeser menyamping dan akordeon panjang diberi atribut `data-lenis-prevent` |
| Dialog dan sheet | Saat dialog terbuka: `lenis.stop()`; saat ditutup: `lenis.start()` |
| `position: sticky` | Tetap dipakai untuk panggung buku catatan; Lenis menggulir dokumen asli sehingga sticky bekerja normal |
| Anggaran | Lenis ± 4 KB gzip, masuk anggaran JavaScript awal landing ≤ 100 KB |

### 9.2 Daftar periksa orisinalitas

| Item | Diperiksa |
|---|---|
| Tidak ada kota isometrik, gunung, jalur berkelok, atau pin peta seperti Lokerin | ☐ |
| Demo hero adalah chat Cilin, bukan peta | ☐ |
| Teks semua bagian ditulis ulang dari PDF BANTUIN, bukan disadur dari Lokerin | ☐ |
| Tidak ada berkas, kode, atau CSS yang disalin dari repo Lokerin | ☐ |
| Ilustrasi, logo, ikon modul, dan maskot dibuat sendiri oleh tim | ☐ |
| Font dan ikon Phosphor berlisensi jelas dan tercatat di README | ☐ |
| README menyebut Lokerin sebagai acuan suasana, bukan sumber | ☐ |
| Surat pernyataan mencantumkan penggunaan AI di produk dan proses | ☐ |

# BANTUIN: Design Brief "Jalan Cilin"

| | |
|---|---|
| **Versi / status** | 0.6, toko 3D di hero landing (Phase E1, ADR-022, menunggu pengesahan owner) |
| **Tanggal** | 24 Desember 2026 |
| **Melengkapi** | [`DESIGN.md`](DESIGN.md) (token, komponen aplikasi, microcopy, aksesibilitas). Dokumen ini mengatur **gaya visual, landing page, ilustrasi, dan komponen dasar**. Bila ada beda soal hal-hal itu, dokumen ini yang berlaku. |
| **Isi dan identitas** | `BANTUIN_Dokumen_Konsep.pdf`: masalah dan angka, 4 modul, Cilin, warna hijau-krem-oranye, batasan yang tidak diklaim |
| **Acuan suasana** | [lokerin.site](https://lokerin.site/): ritme halaman (hero di tengah, demo interaktif dalam bingkai, bagian bereyebrow, satu bagian khas yang bergerak saat di-scroll, panorama penutup). **Hanya acuan suasana.** Motif, demo, bagian khas, warna, dan teks BANTUIN sengaja berbeda (bagian 1.1). Repo Lokerin tidak berlisensi, jadi kode, gambar, logo, dan ikonnya tidak boleh disalin (ADR-011). |

---

## 1. Ide

Landing BANTUIN terasa seperti **berjalan di jalan kampung bersama Cilin**. Halaman dibuka dengan pesan utama BANTUIN, "Teman cerdik untuk usaha kecilmu.", bersama **warung Bu Rina dalam 3D** dengan Cilin di meja kasirnya. Tepat di bawahnya ada **jendela aplikasi yang bisa dicoba**: pengunjung mengetuk cerita Bu Rina, Cilin mencatatnya, lalu untungnya terjawab.

**Cerita es teh hanya untuk gambar dan demo.** Judul, deskripsi, dan keunggulan produk memakai versi sebelum C3 dan tidak diganti dengan cerita itu (keputusan owner, 24 Desember 2026).

Bagian khas di tengah halaman adalah **gerobak Bu Rina yang melaju melewati empat langkah mengikuti gulir**, satu langkah per modul. Halaman ditutup dengan panorama jalan kampung yang lengkap: empat usaha berkanopi oranye, gerobak es teh tadi, dan gelembung chat di atasnya.

Kesan yang dituju: tenang, lega, hangat, terasa "dekat rumah". Tidak ramai, tidak kekanak-kanakan.

### 1.1 Mirip di mana, beda di mana

| Aspek | Lokerin | BANTUIN |
|---|---|---|
| Ritme halaman | Hero tengah → demo berbingkai → bagian bereyebrow → bagian khas scroll → panorama penutup | **Sama polanya** (yang diambil), kecuali hero di layar lebar: teks di kiri, warung di kanan |
| Gambar hero | Kota isometrik samar bergaya garis | **Satu warung 3D** penuh warna bergaya miniatur tanah liat, dengan Cilin dan gerobak es teh Bu Rina (4.7) |
| Demo di bawah hero | Peta kota, pin → kartu lowongan | **Chat Cilin yang bisa dicoba**: kalimat → konfirmasi → laporan, dengan tab 4 modul |
| Bagian khas scroll | Jalur berkelok yang terisi oranye | **Gerobak yang melaju** di jalan lurus melewati empat langkah; nomor langkah terisi saat dilewati |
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
| `--green-700` | Tombol utama, judul baris kedua, tautan, teks eyebrow, ikon aktif | Isian besar di ilustrasi |
| `--orange-500` | Kanopi 4 usaha yang disorot dan lapak Bu Rina, titik eyebrow, layangan, syal Cilin, garis bawah logotype, coretan di bawah "kecilmu.", tombol aksen (teks tinta) | **Teks putih di atasnya**; teks oranye di bawah 19 px (pakai `--orange-700`) |
| `--art-line` | Semua garis ilustrasi dan ikon modul | Teks |
| `#EFE6D6` | Bidang bayangan di ilustrasi | Teks |
| `--cream` / `--surface` / `--sand` | Latar halaman / kartu, gelembung, jendela demo / ubin dan kolom input | – |
| Warna modul (`--m-*`) | Chip modul, garis atas ubin, nomor dan titik di langkah Cara kerja | Satu-satunya pembeda informasi; latar besar |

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

Gerobak di samping warung Bu Rina bertulisan "Es Teh": usaha yang sama dengan warung di hero (4.7) dan gerobak di Cara kerja (4.6).

### 4.3 Tiga pemakaian

| Tempat | Perlakuan |
|---|---|
| Latar Beranda aplikasi | Lapisan 2 sampai 5 saja (`varian="latar"`), samar dan memudar di tepinya. Tanpa gelembung, tanpa Cilin. `aria-hidden="true"`. Hero landing tidak lagi memakainya (4.7) |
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
├─ Panorama.tsx       # panorama penutup: geser menyamping dan gelembung bergantian (4.4)
├─ Lapak.tsx          # gerobak es teh Bu Rina (4.6), dipakai di Cara kerja
├─ AlurCara.tsx       # bagian khas: gerobak melewati empat langkah (5.4)
└─ ikon-modul.tsx     # 4 ikon line-art 48×48 (7.2)
```

- SVG murni dalam komponen React, `viewBox="0 0 1600 420"`, `preserveAspectRatio="xMidYMax slice"`, tanpa bitmap. Target ≤ 40 KB sebelum gzip.
- **Cadangan bila waktu habis (ADR-012):** panorama hanya lapisan 4 sampai 7.

### 4.6 Lapak Bu Rina (benang gambar landing)

Gerobak es teh yang sama muncul di tiga tempat: parkir di depan warung 3D di hero (4.7), melaju di Cara kerja (5.4), lalu terlihat kecil di panorama penutup. Di hero ia hanya gambar. Ceritanya baru dijalankan di demo (5.2), dengan angka yang sama. Tabel ini mengatur versi SVG-nya di Cara kerja.

| Hal | Ketentuan |
|---|---|
| Gambar | Tampak depan, `viewBox="0 0 240 216"`: kanopi bergaris oranye-putih, papan "Es Teh Bu Rina", stoples dan tiga gelas, papan "5 RIBU", dua roda, satu pot tanaman. Semua warna dari token |
| Angka | 20 gelas × Rp5.000 dan gula Rp30.000, sama dengan contoh pertama di demo (`DEMO_PARSE`) |
| Gerak | Badan bergeser dan roda berputar mengikuti gulir, mundur bila digulir balik. Roda tidak selip: 598° untuk setiap satu lebar gerobak. Pot tetap di tempatnya, sehingga terlihat gerobak yang pergi |
| Tanpa dukungan `animation-timeline`, atau gerak dikurangi | Gerobak diam di tempat berangkat. Isi halaman tidak berubah |
| Aksesibilitas | Dekoratif, `aria-hidden="true"`; ceritanya tertulis lengkap di demo |

### 4.7 Toko 3D di hero

Gambar utama hero sejak Phase E1. Keputusan teknisnya di ADR-022.

| Hal | Ketentuan |
|---|---|
| Isi | Warung beratap genteng hijau dan kanopi oranye-putih; di dalamnya meja kasir dan buku kas, etalase es teh, papan kondisi usaha, dan rak berkas; Cilin di meja kasir; papan promosi, gerobak es teh, bangku, pot, dan kucing di depannya; papan nama Jl. Cilin di sudut. Benda yang mewakili modul: kasir (Catetin), papan kondisi (Cekin), papan promosi (Ramein), rak berkas (Siapin) |
| Gaya | Bentuk membulat, satu warna per bidang, tanpa garis tepi dan tanpa tekstur gambar. Bayangan lembut dari satu matahari. Warnanya dari palet ilustrasi (`toko/tata.ts`) |
| Tulisan | Nama usaha dan angkanya sama dengan demo: Rp5.000 per gelas dan sisa uang Rp70.000 (diuji terhadap `DEMO_PARSE`) |
| Letak | Di bawah 900 px warung berada di bawah teks dan tombol. Mulai 900 px teks di kiri dan warung di kanan, boleh melewati wadah sampai 130 px. Tidak pernah ada teks di atas gambar |
| Poster | Gambar diam dari adegan yang sama, sudut isometrik. Selalu tampil lebih dulu, dan tetap dipakai bila 3D tidak bisa atau tidak perlu dijalankan |
| Kamera | Lensa sempit. Berayun ± 2,4° mendatar dan ± 0,7° tegak; tetikus menambah paling banyak 4,5° dan 2°. Tidak pernah berputar dan tidak menangkap gulir |
| Gerak kecil | Cilin bernapas dan berkedip, ekor kucing bergoyang. Berhenti saat hero tidak terlihat atau tab tersembunyi |
| Tombol jeda | Ikon jeda 44 px di sudut kanan bawah, hanya ada saat warungnya bergerak |
| Gerak dikurangi | Posternya saja. 3D tidak diunduh |
| Aksesibilitas | Poster punya teks alternatif yang menyebut isi warung. Kanvasnya tidak bisa difokus |
| Belum ada (Phase E2) | Sorotan benda, panel, respons Cilin, dan perubahan adegan saat digulir |

Bila bentuk, warna, atau cahayanya berubah, buat ulang posternya: `npm run poster -w @bantuin/web`.

---

## 5. Landing page

### 5.0 Urutan bagian

| No | Bagian | Eyebrow | Padanan di Lokerin |
|---|---|---|---|
| 1 | Hero | UNTUK UMKM MIKRO DI INDONESIA | Hero |
| 2 | Demo: coba Cilin | – (menempel di bawah hero) | Peta berbingkai |
| 2b | Empat modul | EMPAT MODUL | – |
| 3 | Masalah | KENAPA BANTUIN | Kenapa Lokerin |
| 4 | Gerobak melewati empat langkah (bagian khas) | CARA KERJA | Jalannya lamaran |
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
│  ( ● UNTUK UMKM MIKRO DI INDONESIA )                                      │
│  Teman cerdik                              ┌───────────────────────────┐  │
│  untuk usaha kecilmu.  ← hijau, dicoret    │                           │  │
│                          oranye            │     warung Bu Rina 3D     │  │
│  Ceritakan usahamu ke Cilin. Cilin bantu   │   Cilin di meja kasir,    │  │
│  catat untung-rugi, bikin konten promosi,  │  gerobak es teh di depan  │  │
│  dan siapkan berkas.                       │                           │  │
│  ( Coba BANTUIN → ) ( Lihat cara kerja ↓ ) │                       (⏸) │  │
│  Tanpa daftar akun. Data tersimpan di HP-mu└───────────────────────────┘  │
│  ┌──────────────────── jendela demo (5.2) ──────────────────────────┐     │
```

| Elemen | Teks |
|---|---|
| Eyebrow | Untuk UMKM mikro di Indonesia |
| Judul | Teman cerdik / untuk usaha kecilmu. |
| Kalimat | Ceritakan usahamu ke Cilin. Cilin bantu catat untung-rugi, bikin konten promosi, dan siapkan berkas. |
| Tombol | **Coba BANTUIN** (ke `/app`) · **Lihat cara kerja** (ke bagian 4) |
| Catatan kecil | Tanpa daftar akun. Data tersimpan di HP-mu. |

- Teks di tabel ini adalah pesan utama landing. Perubahannya perlu persetujuan owner.
- Sketsa di atas untuk layar 900 px ke atas. Di bawahnya teks rata tengah dan warungnya di bawah tombol, sehingga judul dan kedua tombol selalu tampil lebih dulu (4.7).
- Judul dua baris dan kedua tombol berdampingan sampai lebar 320 px. Di bawah 390 px judulnya sedikit lebih kecil dan panah di tombol disembunyikan.
- Tempat warung sudah dipesan (perbandingan 6:5), sehingga poster dan 3D-nya tidak menggeser tata letak. Posternya diminta bersama render pertama, sehingga teks tidak menunggunya, dan biasanya menjadi elemen LCP. Berkas 3D baru diminta setelah poster tampil.

### 5.2 Demo: coba Cilin

Jendela aplikasi selebar konten (maks 1120 px) yang menimpa bagian bawah hero.

```
┌─ ● ● ●        bantuin.app · Warung Bu Rina          ● Mode demo · tanpa AI ─┐
│ [Catetin] [Cekin] [Ramein] [Siapin]  ← tab modul                            │
├──────────────────────────────────────────────┬──────────────────────────────┤
│ [Cilin] Ketuk cerita Bu Rina di bawah,       │ HASIL                        │
│         nanti ketahuan sisa uangnya.         │ Hari ini · 21 Des            │
│                 ┌──────────────────────────┐ │ Masuk     Rp100.000          │
│                 │jual 20 es teh 5 ribuan,  │ │ Keluar    Rp30.000           │
│                 │beli gula 30 ribu         │ │ Sisa uang Rp70.000           │
│                 └──────────────────────────┘ │ [batang ▂▅]                  │
│ [Cilin berpikir → berhasil]                  │                              │
│ ┌ Aku catat begini, benar Kak? ───────────┐  │ Angka dihitung kode,         │
│ │ ↑ es teh 20 × Rp5.000   Rp100.000       │  │ bukan AI.                    │
│ │ ↓ gula                  Rp30.000        │  │                              │
│ │ ( Simpan 2 transaksi )  ( Batal )       │  │                              │
│ └─────────────────────────────────────────┘  │                              │
│ [Cilin] Beres! Sudah kucatat. Sisa uang      │                              │
│         hari ini Rp70.000, Kak.              │                              │
│ (jual 20 es teh 5 ribuan…) (beli tepung 50rb) (kemarin laku 12 brownies @35rb)│
└──────────────────────────────────────────────┴──────────────────────────────┘
  Contoh data. Di aplikasi, kalimat bebasmu diproses AI dan selalu kamu cek dulu.
```

Aturan demo:
- **Tidak memanggil AI dan tidak menyimpan apa pun.** Pengunjung memilih chip contoh kalimat (bukan mengetik bebas). Hasil urai diambil dari fixture yang sama dengan mode demo (API.md bagian 6), lalu diubah ke angka oleh `parseRupiah()` dan dihitung oleh fungsi laporan asli dari `packages/shared`. Jadi demo memperlihatkan logika sungguhan tanpa biaya dan tanpa risiko.
- Urutan per kalimat: gelembung pengguna → Cilin *berpikir* 700 ms → kartu konfirmasi → **Simpan** → Cilin *berhasil* menyebut sisa uangnya, panel Hasil diperbarui dengan animasi angka singkat. **Batal** membuang draf. Kalimat sisa uang memakai angka dari fungsi laporan; bila minus atau nol, kalimatnya mengikuti.
- Pesan dan kartu konfirmasi terbaru selalu digulir ke dalam panel, dan fokus pindah ke kartu konfirmasi, sehingga tombol Simpan langsung terlihat di semua ukuran layar.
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
- Anggaran: kode demo dimuat *lazy* saat jendela mendekati layar (`IntersectionObserver`). Demo tidak boleh ikut mengunduh Dexie atau zod (diuji di `e2e/umum/pemuatan.spec.ts`). Tinggi wadahnya dipesan lebih dulu (`--tinggi-demo`) agar halaman tidak bergeser.
- Label hari di grafik minimal 12 px.

### 5.3 Masalah

Dua kolom (ponsel: bertumpuk).

| Kiri | Kanan |
|---|---|
| H2: "Usaha kecil jarang kurang semangat. **Sering kurang pembeli.**" | Ilustrasi kecil: mockup HP berisi Kartu Kondisi Usaha, dikelilingi 4 kertas catatan miring ("utang Bu Ijah 20rb?", "harga naik lagi", "caption apa ya…", "NIB itu apa?"). Di ponsel hanya kertasnya yang tampil, sebagai pembuka bagian |
| Angka besar **70,2%** + keterangan "pemilik UMKM bermasalah saat memasarkan produk (DSInnovate, 2023, 1.500 responden)" | |
| 3 kartu poin, masing-masing ikon kecil + judul + satu kalimat: **Bingung mulai dari mana** · **Untung-rugi tidak tercatat** · **Berkas belum siap** | |
| Paragraf akar masalah: "Masalah UMKM sering berakar dari minimnya pembeli [5]. Karena itu BANTUIN mulai dari promosi dan catatan usaha." | |
| Baris sumber kecil: 51% terkendala modal (Apindo, 2023) · > 90% belum memakai AI (Menteri UMKM, Juli 2026) | |

Semua angka wajib menyertakan sumber dan tahun (PRD LAN-01). Kertas catatan diam dan tidak boleh menutupi tulisan di layar HP: di samping HP bila kolomnya cukup lebar, di atas dan bawahnya pada 900 sampai 1199 px.

### 5.4 Bagian khas: gerobak melewati empat langkah

Lapak Bu Rina (4.6) melaju di atas empat langkah mengikuti gulir. Nomor langkah terisi warna modulnya saat gerobak lewat di atasnya, dan kosong lagi bila pengunjung menggulir balik.

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ( ● CARA KERJA )                                                         │
│ Satu obrolan, empat urusan beres.  ← "empat urusan beres" hijau           │
│                                                                          │
│  [gerobak] ──────────────▶ mengikuti gulir                               │
│ ═════════════════════════════════════════════════════════════ jalan ═════ │
│ 01 biru            02 hijau             03 oranye          04 ungu       │
│ Cek kondisi usaha  Catat penjualan      Bikin konten       Siapkan berkas│
│                    lewat chat           promosi                          │
│ ● CEKIN            ● CATETIN            ● RAMEIN           ● SIAPIN      │
└──────────────────────────────────────────────────────────────────────────┘
```

- Isi langkah (teks dari PDF):

| No | Judul | Catatan kecil | Modul |
|---|---|---|---|
| 01 | Cek kondisi usaha | Jawab 7 pertanyaan, dapat rencana 30 hari | Cekin |
| 02 | Catat penjualan lewat chat | "jual 20 es teh 5 ribuan" → Rp100.000, dicek dulu baru disimpan | Catetin |
| 03 | Bikin konten promosi | Deskripsi, 3 caption, teks WhatsApp, kalender 7 hari | Ramein |
| 04 | Siapkan berkas | Checklist NIB, KUR, PIRT dan Ringkasan Usaha | Siapin |

- Penggerak: CSS `animation-timeline` (`view-timeline`) di dalam `@supports`, tanpa JavaScript dan tanpa pustaka tambahan. Lenis hanya menghaluskan gulirnya (ADR-019).
- `prefers-reduced-motion` atau peramban tanpa dukungan: gerobak diam di awal jalan dan semua nomor langsung terisi.
- Ponsel dan tablet (< 900 px): langkah bertumpuk dengan garis warna modul di kirinya; gerobak tetap melaju di jalan di atasnya.
- Pembaca layar membaca daftar biasa (`<ol>`) dengan teks lengkap; gerobak dekoratif.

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
| Tombol | **Coba BANTUIN**. **Tonton demo** baru tampil setelah tautan video diisi di `identitas.ts` |

### 5.10 Footer

Krem `--sand`. Kolom: logotype + satu kalimat + nama tim dan sekolah · **Modul** (Cekin, Ramein, Catetin, Siapin) · **Tentang** (Cara kerja, Janji Cilin, Tanya jawab, Sistem desain) · **Karya** (GitHub, VibeIT 2026, dan Video demo setelah tautannya ada). Baris bawah: "© 2026 Tim BANTUIN · Informatics Expo UII 2026" dan penafian singkat. Tautan sumber data menuju daftar sumber.

---

## 6. Responsif ringkas

| Lebar | Perlakuan |
|---|---|
| ≥ 1024 px | Seperti sketsa; kontainer `min(100% - 48px, 1200px)` |
| 600 sampai 1023 px | Bagian dua kolom menjadi satu kolom, kecuali hero yang sudah dua kolom mulai 900 px; kartu fitur 2 kolom; demo tetap dua panel bila ≥ 768 px |
| < 600 px | Semua satu kolom; dua tombol hero berdampingan dan turun baris bila tidak muat; demo dan langkah Cara kerja selebar layar; panorama bisa digeser menyamping |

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
| `TokoHero` | Poster warung, adegan 3D, dan tombol jeda | Hanya di landing; 4.7 |
| `Lapak` | Gerobak es teh Bu Rina | Dekoratif, `aria-hidden`; 4.6 |
| `AlurCara` | Jalan, gerobak, dan empat langkah bernomor | 5.4 |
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

Etalase internal: Warna, Huruf, Logo, Cilin (4 ekspresi), Ikon modul, Tombol, Eyebrow, Ubin, Gelembung, Lapak, Jendela demo, potongan ilustrasi, Lencana status. Untuk tangkapan layar README dan poster. Tidak ditautkan dari navigasi utama (hanya dari footer "Sistem desain").

---

## 9. Aturan

- Teks berbahasa Indonesia sehari-hari, pendek dan konkret. Tanpa slogan kosong dan tanpa klaim hasil ("pasti laris", "pasti disetujui").
- Semua angka masalah memakai sumber dan tahun dari PDF, dan mengikuti catatan "batasan data" di PDF.
- Responsif 360 px sampai desktop, WCAG 2.2 AA, keyboard, fokus terlihat, `aria-label` pada tombol ikon, SVG dekoratif `aria-hidden="true"`.
- Gulir halus memakai **Lenis** (9.1) dan warung di hero memakai **three.js** (4.7). Gerak lain hanya dengan CSS dan Web Animations API, tanpa pustaka animasi lain. Semua gerak punya versi diam untuk `prefers-reduced-motion`.
- Anggaran: JavaScript awal landing ≤ 170 KB gzip, LCP ≤ 2,5 detik (SDD 5.5). Toko 3D punya batas sendiri, 150 KB gzip, dan tidak ikut JavaScript awal (ADR-022). Demo dan panorama dimuat *lazy*, dengan tinggi wadah yang dipesan lebih dulu.

### 9.1 Gulir halus dengan Lenis

Landing memakai [Lenis](https://github.com/darkroomengineering/lenis) (`lenis`, lisensi MIT) untuk gulir yang halus dan tautan jangkar. Animasi yang mengikuti gulir memakai CSS `animation-timeline`, bukan event Lenis. Keputusan: ADR-016, diperbarui ADR-019.

| Aturan | Ketentuan |
|---|---|
| Cakupan | **Hanya di landing (`/`).** Aplikasi `/app` memakai gulir bawaan peramban, karena berisi daftar, sheet, dan kolom input yang harus terasa langsung |
| Pemasangan | Komponen `ReactLenis` dari `lenis/react` dengan opsi `root`, dibungkus di `LandingLayout`; impor `lenis/dist/lenis.css` |
| Opsi awal | `lerp: 0.07` (0,1 bawaan Lenis terasa terlalu mirip gulir biasa), `smoothWheel: true`, `syncTouch: false` (sentuhan di HP tetap gulir bawaan), `anchors: true`. Jarak untuk kepala halaman cukup dari CSS `scroll-padding-top: 72px`, yang sudah dibaca Lenis; jangan ditambah lagi di opsi |
| Gerak dikurangi | Bila `prefers-reduced-motion: reduce`, Lenis **tidak dipasang** sama sekali; halaman memakai gulir bawaan dan semua animasi berbasis gulir menampilkan keadaan akhir |
| Tautan jangkar | Tautan navigasi dan tombol "Lihat cara kerja" memakai hook `useGulirKe()`; fokus keyboard dipindah ke judul bagian atau tab demo setelah sampai. Gulir pengguna sendiri selalu menghentikan gulir jangkar |
| Gerak mengikuti gulir | CSS `animation-timeline` di dalam `@supports` dan `.landing[data-gerak]`: gerobak (4.6), nomor langkah (5.4), garis progres di kepala |
| Penataan bertahap | Bagian di bawah demo ditata satu per satu setelah hero tampil (ADR-020). Bagian baru di bawah demo ikut otomatis; menggulir lewat kode harus memakai `useGulirKe()` agar tidak kebablasan |
| Elemen dengan gulir sendiri | Wadah panorama yang bisa digeser menyamping dan akordeon panjang diberi atribut `data-lenis-prevent` |
| Dialog dan sheet | Saat dialog terbuka: `lenis.stop()`; saat ditutup: `lenis.start()` |
| `position: sticky` | Dipakai kepala halaman; Lenis menggulir dokumen asli sehingga sticky bekerja normal |
| Anggaran | Lenis ± 4 KB gzip, masuk anggaran JavaScript awal landing ≤ 170 KB |

### 9.2 Daftar periksa orisinalitas

| Item | Diperiksa |
|---|---|
| Tidak ada kota isometrik, gunung, jalur berkelok, atau pin peta seperti Lokerin. Hero-nya satu warung 3D buatan sendiri, bukan kota | ☐ |
| Demo hero adalah chat Cilin, bukan peta | ☐ |
| Teks semua bagian ditulis ulang dari PDF BANTUIN, bukan disadur dari Lokerin | ☐ |
| Tidak ada berkas, kode, atau CSS yang disalin dari repo Lokerin | ☐ |
| Ilustrasi, logo, ikon modul, dan maskot dibuat sendiri oleh tim | ☐ |
| Font dan ikon Phosphor berlisensi jelas dan tercatat di README | ☐ |
| README menyebut Lokerin sebagai acuan suasana, bukan sumber | ☐ |
| Surat pernyataan mencantumkan penggunaan AI di produk dan proses | ☐ |

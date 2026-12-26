# Arah desain BANTUIN untuk ditinjau

[Audit dan bukti](README.md) · [Bandingkan navigasi](http://localhost:4321/tinjau)

**Usulan untuk keputusan owner.** Hanya navigasi yang punya prototipe berjalan. Sketsa di bawah menggambarkan urutan baca, ukuran relatif dan letak aksi. Semua angka contoh berasal dari alur demo. Data usaha pengguna tetap menentukan isi aplikasi.

## Jalan Cilin di landing

Ceritakan satu hari di lapak es teh. Kakak menceritakan penjualan, melihat draf, lalu mengecek hasil setelah menyimpan. Pertanyaan berikutnya menghubungkan pencatatan dengan tiga bantuan lain. Pertahankan semua tautan bagian, empat demo, sumber angka, informasi privasi, identitas tim, FAQ, dan CTA.

### Ponsel, 320 sampai 430 px

```text
 BANTUIN                         Menu
      Teman cerdik
     untuk usaha kecilmu.
  Atap dan lapak samar di tepi bawah

         [ Coba BANTUIN ]
         Lihat cara kerja
    Tanpa daftar akun · Data di HP
 ───────────────────────────────────
       Coba Cilin · Mode demo
 [Catetin]  Cekin  Ramein  Siapin
 Cilin   Hari ini laku berapa, Kak?
 [20 es teh, beli gula …]       ›
 Draf   2 transaksi        Edit
       [ Simpan 2 transaksi ]
 ───────── Sesudah Simpan ──────────
 Masuk                   Rp 100.000
 Keluar                   Rp 30.000
 Untung                   Rp 70.000
         [ Coba di aplikasi ]
```

- Biarkan judul menjadi elemen utama. Pertahankan hijau di baris kedua, ilustrasi jalan tampak depan, CTA utama sebelum batas layar 320 × 568. Bawa Cilin ke percakapan pertama sesuai brief. Gunakan dua baris tab bila empat label tidak muat setelah pembesaran teks.
- Demo mengalir vertikal. Pesan, pilihan dan draf mendapat tinggi sesuai isi. Hasil di bawahnya dengan tempat stabil untuk angka. Sesudah konfirmasi, umumkan hasil, tampilkan grafik yang sama dan pertahankan cara mengulang. Demo tetap lokal, terpisah dari IndexedDB usaha.
- Hubungkan `#modul` dengan pilihan demo. Hindari menjelaskan keempat manfaat tiga kali. Pertahankan jalan pintas ke modul. Lanjutkan ke masalah nyata, lalu ke bagian Cara kerja. Gunakan satu baris catatan per langkah saat masuk layar, tanpa memaksa gulir atau menahan layar.
- Berikutnya tampilkan contoh hasil lain, Janji Cilin, fitur saat melayani pembeli dan FAQ. Tutup dengan CTA sebelum panorama. Posisikan satu lapak dan bagian lapak berikutnya dalam area geser lokal. Ketukan gelembung membawa fokus ke tab demo terkait. Beri padanan tautan yang dapat dijangkau keyboard.

### Desktop dan tablet

```text
 BANTUIN       Modul    Cara kerja    Janji Cilin    Tanya jawab      [Coba BANTUIN]
                   Langit krem, judul dua baris di tengah
                       [Coba BANTUIN]  Lihat cara kerja
  lapak ───────────────────── garis atap Jalan Cilin ────────────────────── lapak

         ┌── Catetin ── Cekin ── Ramein ── Siapin ────── Mode demo ─────┐
         │ Cilin dan percakapan               │ Masuk · Keluar · Untung │
         │ Contoh → draf → konfirmasi         │ Grafik dengan label    │
         └────────────────────────────────────┴────────────────────────┘
      Masalah → catatan langkah → bukti hasil → janji → FAQ → CTA → panorama
```

Batas lebar mengikuti `design-brief.md`, kontainer 1200 px dan demo 1120 px. Mulai 768 px gunakan dua kolom demo bila kedua panel dapat memuat isinya. Di tablet tetap prioritaskan ruang membaca dan jangan mengunci gulir. Pada desktop gunakan bidang catatan yang menetap hanya selama langkah terkait terlihat. Gambar garis atau centang sekali ketika langkah berubah. Dengan gerak dikurangi, tampilkan seluruh langkah langsung. Lenis tetap khusus `/` dengan jalur gulir bawaan saat pengguna mengurangi gerak.

**Keputusan konten.** [Landing.tsx](../../apps/web/src/routes/landing/Landing.tsx) saat ini menyertakan `PanelModul` di antara demo dan Masalah, lalu [AlurCara](../../apps/web/src/ilustrasi/AlurCara.tsx) menggambarkan empat langkah. [Brief bagian 5](../design-brief.md) menggambarkan buku catatan. Usulan mempertahankan fungsi dan jangkar keduanya, serta menyatukan empat langkah dalam ilustrasi buku. Ukur keberhasilan dari kemampuan mencoba satu contoh sampai hasil dan menemukan bantuan kedua tanpa arahan.

## Aplikasi

### Ponsel

```text
 Beranda dengan data              Catetin saat menulis
 ───────────────────────────      ───────────────────────────
 Halo, Kak         Pengaturan      Catetin
 Untung minggu ini                [Catat] Tutup toko Manual ›
 Rp 70.000                        Cilin   Ceritakan jualannya
 Masuk           Rp 100.000       Kakak   20 es teh …
 Keluar           Rp 30.000       Draf → periksa → simpan
 Lihat laporan                    Status, galat, coba lagi
 Langkah yang disarankan          [Pakai contoh …]
 [Aksi yang sesuai kondisi]       [Ketik transaksi …]   Kirim
 ───── lima tujuan tetap ───      ───── lima tujuan tetap ───
```

### Desktop

```text
 Rel 96 px    Konten sesuai lebar yang tersisa                 Cilin 360 px
 ┌──────────┬──────────────────────────────────────────────────┬───────────┐
 │Beranda   │ Ringkasan minggu ini        Langkah berikutnya   │ Obrolan   │
 │Catetin   │ Nominal + laporan           Saran Cilin          │ terkait   │
 │Ramein    │ Progres rencana             Aksi lain            │ halaman   │
 │Siapin    │                                                  │           │
 │Cilin     │ Di halaman modul, tugas utama tetap di kiri      │ Input     │
 │Pengaturan│ Formulir dan Cekin tetap selebar kolom baca      │ Ciutkan   │
 └──────────┴──────────────────────────────────────────────────┴───────────┘
```

Di 768 px tetap satu kolom dengan navigasi bawah. Di 1024 px rel dan panel terbuka menyisakan 568 px sebelum padding. Tentukan jumlah kolom dari lebar konten yang tersedia. Pertahankan pilihan ciut pengguna, panel tunggal saat membuka Cilin, serta batas 640, 720 dan 1080 px dari `shell.css`. Pertahankan label asli “Pengaturan” di rel.

| Layar | Prioritas interaksi | Cara menilai usulan |
| --- | --- | --- |
| Sapaan dan Beranda | Sapaan awal tetap memberi pilihan Cekin atau Catetin dan informasi privasi. Setelah masuk, gunakan angka minggu ini dan satu saran dari logika yang sudah ada. Saat kosong, dahulukan Catat penjualan. Tetap sediakan Cekin, Tutup toko dan akses modul lain. | Kakak bisa menyebut untung, pengeluaran dan tindakan selanjutnya. Semua digit terlihat juga di 320 px. |
| Catetin | Letakkan Catat sebagai awal. Pertahankan keenam tautan, urutan dan URL. Tampilkan petunjuk geser, geser hanya wadah ke tab aktif saat kembali atau membuka tautan langsung. Ringkas judul saat menulis. Draf tetap dapat diedit dan dibatalkan. | Dari Catat, temukan Riwayat, Laporan dan HPP. Batal tidak menambah transaksi. Pada layar sempit, satuan dan nominal pindah baris sebagai kelompok utuh. |
| Cekin | Pertahankan satu pertanyaan per layar, fokus judul, langkah ke-n dari tujuh, Kembali, dan jalur cerita opsional. Hasil menonjolkan prioritas dari mesin yang sama, alasan singkat dan aksi pertama. | Ketujuh langkah terbaca dan jawaban terjaga saat kembali. Empat area tetap dapat dibuka. Ikon status tidak menyusut. |
| Ramein | Nama dan harga di awal. Dekatkan tombol contoh dengan masukan. Saat membuat konten, tahan ruang untuk status. Saat hasil siap, pindahkan fokus ke judul produk. Tampilkan Salin dan Edit berdekatan pada tiap materi, beserta umpan balik. Pertahankan Kalender, WhatsApp, riwayat, dan konfirmasi simpan. | Kolom salah pertama terlihat, caption dapat disalin dan diedit, draf tidak masuk riwayat sebelum disimpan. |
| Siapin | Tampilkan jumlah siap dari total, status per dokumen, langkah tersisa, sumber resmi dan Ringkasan Usaha. Saat panduan kosong, tonjolkan Ringkasan yang sudah tersedia. | Persentase hanya berasal dari data checklist. Pesan keterbatasan dan peringatan sumber tetap terlihat. |
| Cilin | Gunakan ekspresi berpikir saat menunggu, ragu saat butuh klarifikasi, berhasil sesudah konfirmasi. Satu status teks cukup. Di desktop hindari menggandakan panel pada halaman chat. | Pengguna bisa membaca pesan terakhir, mengulang setelah galat dan tetap melihat input. |
| Pengaturan | Kelompokkan preferensi dan data perangkat. Pertahankan konsekuensi hapus, dialog konfirmasi, Batal dan pemulihan fokus. | Tab dan Escape tetap aman. Tindakan destruktif tidak dijalankan selama audit. |

## Penyempurnaan sistem yang sudah ada

Semua rujukan berasal dari [tokens.css](../../apps/web/src/styles/tokens.css). Tujuannya mengurangi pengecualian lokal pada [base.css](../../apps/web/src/styles/base.css), [umum.css](../../apps/web/src/components/umum/umum.css) dan [shell.css](../../apps/web/src/app/shell.css).

| Bagian | Aturan yang diusulkan untuk B dan C |
| --- | --- |
| Huruf | Pakai `--font`, pasangan `--fs-*` dan `--lh-*`. Judul aplikasi memakai `--fs-judul-app` dan `text-wrap: balance`. Isi 16/24, bantuan 14/20, label tab 12/16 pada setelan normal. Gunakan angka tabular untuk rupiah. Pisahkan nama produk yang bisa membungkus dari nominal utuh. |
| Kontainer | Jarak tepi `--s-4` pada ponsel dan `--s-6` di desktop. Gunakan `minmax(0, 1fr)` pada grid, `min-inline-size: 0` pada anak yang dapat mengecil. Pindah ke satu kolom sebelum nominal bertabrakan. Jangan menyamarkan masalah dengan memotong halaman. |
| Permukaan | Latar `--cream`, permukaan `--surface`, pemisah `--line`. `--r-md` untuk isian, `--r-lg` untuk kartu, `--r-xl` untuk sheet. Pisahkan kelompok di dalam kartu dengan ruang atau garis. Bayangan `--shadow-1` untuk permukaan ringan dan `--shadow-2` untuk lapisan di atas konten. |
| Aksi dan isian | Satu aksi utama paling menonjol per tugas. Pertahankan tombol bertekstur, teks `--ink` pada oranye. Gunakan `--sentuh` minimal 44 px juga untuk tautan mandiri dan pemilih satuan, tinggi tombol utama `--tombol-tinggi`. Validasi punya teks, `aria-describedby` dan fokus ke kolom salah pertama. |
| Pilihan | Chip memakai `aria-pressed` untuk pilihan, link rute memakai `aria-current`, panel lokal memakai `DaftarTab` dengan panah, Home dan End. Perlihatkan fokus `--fokus` di dalam area yang bisa digulir. Status selalu ikon Phosphor, teks dan warna. Batasi hover untuk pointer halus. |
| Menunggu dan galat | Tahan dimensi area yang akan terisi. Skeleton statis hanya untuk isi yang belum diketahui. Beri status singkat melalui `role="status"`. Tombol selama proses tetap menampilkan nama tindakan dan mencegah pengiriman ganda. Galat yang perlu tindakan punya `role="alert"`, sebab dan cara mencoba lagi. Keadaan kosong punya satu ajakan yang sesuai. |
| Sheet, dialog dan toast | Pertahankan `dialog.showModal()`, Escape, tombol tutup, pemulihan fokus dan ruang bawah aman. Kunci tindakan utama dalam jangkauan ibu jari. Bila pemicu sudah hilang, fokuskan isian asal. Pesan sukses di atas input, jangan hilangkan Urungkan. |
| Gerak | `--t-fast` untuk tekan dan umpan balik, `--t-sheet` untuk indikator dan sheet, `--ease-keluar` untuk penyingkapan langkah. Ubah transformasi atau opasitas sekali per perubahan. Progres mengikuti nilai sebenarnya. Mode kurangi gerak langsung ke hasil akhir. |

## Batas keputusan

B mencakup komponen umum, fokus, kerangka dan navigasi. C mencakup perbaikan modul, demo dan cerita Jalan Cilin. Pertahankan React Router, Vite, TypeScript, CSS, SVG orisinal, perhitungan di shared, validasi dan penyimpanan yang ada. Toko Kakak baru dievaluasi di D, terpisah dari dasbor dan tanpa engine 3D di produksi.

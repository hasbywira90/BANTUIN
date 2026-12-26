# PR-004: Ramein, Cekin, Siapin, Beranda

| | |
|---|---|
| **Target** | 25–27 Des 2026 |
| **Estimasi** | 2 hari |
| **Prioritas** | Ramein dan Cekin: Must · Siapin: Should · chat umum Cilin: Must (ringan) |
| **Dependensi** | PR-003 |
| **Branch** | `feature/pr-004-ramein-cekin-siapin` |
| **Rujukan** | PRD 8.2, 8.3, 8.5; DESIGN 8.1, 8.2, 8.6–8.8; SDD 7.4, 10; API.md 3.4–3.9 |

## Tujuan

Melengkapi tiga modul lainnya dan menyatukan alur: Cekin mengarahkan, Catetin menyuplai data, Ramein membantu jualan, Siapin memakai data Catetin.

## Scope

1. **Ramein:**
   - Form terpandu: nama*, harga*, keunggulan, untuk siapa, nada (Santai/Sopan/Ceria), daftar klaim yang boleh disebut.
   - Hasil bertab: Deskripsi | Caption (3 gaya) | WhatsApp | Kalender 7 hari; Salin, Edit, Bikin ulang; tanda `perluTinjau`; penanda AI.
   - Simpan produk dan riwayat konten per produk (Dexie).
   - Rekomendasi kanal dari jenis usaha dan hasil Cekin (Should).
2. **Cekin:**
   - 7 pertanyaan, satu per layar, Stepper, Lewati, Kembali; kolom cerita bebas opsional → `cekin/interpret` → konfirmasi (Should).
   - Status dari `packages/shared`, Kartu Kondisi Usaha dengan alasan singkat.
   - Rencana 30 hari dari `susunRencana` + `cekin/plan` untuk ringkasan dan alasan (fallback alasan bawaan bila AI gagal); tombol tiap langkah ke rute modul.
   - Simpan `HasilCekin`; simpan profil usaha (jenis, kanal).
3. **Beranda:** saran Cilin, Kartu Kondisi 4 area, rencana minggu berjalan dengan centang otomatis (mis. penjualan tercatat di 7 hari berbeda → CAT-A1), ringkasan untung minggu ini, pengingat ekspor setelah 7 hari.
4. **Siapin:**
   - Pilih tujuan NIB / KUR / PIRT (halal hanya bila entri KB terverifikasi); checklist status belum/diurus/siap + persentase.
   - Panduan langkah dari KB dengan tautan sumber dan tanggal verifikasi; peringatan "Syarat bisa berubah" di semua halaman.
   - Tanya Cilin soal berkas (`siapin/ask`), jawaban tidak yakin ditampilkan jujur.
   - Ringkasan Usaha: tanya lama usaha bila belum ada, angka dari Catetin, narasi `siapin/summary`, edit lalu Salin/Unduh (teks).
5. **Chat umum Cilin** (`/app/cilin`): `chat` dengan `niat` → tombol aksi navigasi saja.

## Di luar scope

Unggah foto produk, ekspor PDF, mode gelap, riwayat perbandingan Cekin (CEK-06), landing.

## Kriteria penerimaan

| # | Kriteria | Rujukan |
|---|---|---|
| 1 | Ramein hanya mewajibkan nama dan harga; tidak ada kolom "prompt" | RAM-01 |
| 2 | Hasil berisi deskripsi, 3 caption berbeda, teks WA (nama, harga, ajakan), 7 entri kalender dengan maks 2 `promo` | RAM-02–05 |
| 3 | Tanpa klaim pengguna, tidak ada kata terlarang di hasil yang tampil | RAM-06 |
| 4 | Cekin selesai ≤ 3 menit; jawaban sama → hasil sama | CEK-01, CEK-02 |
| 5 | Rencana 12 langkah, semuanya dari katalog, tiap langkah membuka modul yang benar | CEK-04 |
| 6 | Checklist tersimpan dan persentase kesiapan tampil; tujuan tanpa entri KB tidak tampil | SIA-01 |
| 7 | Ringkasan Usaha memakai angka Catetin; narasi tidak menambah angka | SIA-03 |
| 8 | Tidak ada skor kelayakan kredit, janji pinjaman, atau permintaan data sensitif | SIA-06 |
| 9 | Seluruh alur Cekin → Catetin → Ramein → Siapin dapat diperagakan dengan mode demo | PRD 7 |

## Uji wajib

Testing Library: form Ramein (validasi wajib), tab hasil, Stepper Cekin, checklist Siapin. Playwright: Cekin → Kartu Kondisi → tombol rencana membuka Catetin; Ramein → Salin; Siapin → Ringkasan Usaha berisi angka dari transaksi contoh.

## Catatan

- Isi KB Siapin dikerjakan tim di luar PR ini. Selama penanda `[ISI` masih ada, tampilkan entri dengan label "Contoh, belum diverifikasi" hanya di mode pengembangan.
- Bila 27 Des belum selesai, pakai jalur darurat di [README](README.md).

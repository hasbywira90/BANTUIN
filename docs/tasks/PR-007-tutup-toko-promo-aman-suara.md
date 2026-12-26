# PR-007: Tutup Toko, Promo Aman, input suara

| | |
|---|---|
| **Target** | 22–24 Des 2026 |
| **Estimasi** | 2 hari |
| **Prioritas** | Should (ditambahkan PRD v0.3, disetujui 22 Des) |
| **Dependensi** | PR-003 (Catetin, bilah chat), PR-004 (Ramein, Beranda) |
| **Branch** | `feature/pr-007-tutup-toko-promo-aman-suara` |
| **Rujukan** | PRD CAT-12, CAT-13, RAM-09, alur langkah 6; API.md 3.4; SDD 9.4 butir 6, 11; ADR-018 |

## Tujuan

Menyatukan modul jadi satu alur harian yang jelas: catat → tahu untung → promo besok yang tidak bikin rugi. Inilah pembeda BANTUIN dari generator caption biasa: konten memakai data jualan dan HPP pengguna.

## Scope

1. **Logika shared (murni, diuji):**
   - `logic/ramein/promo.ts`: `hargaSetelahDiskon` (ke atas ke Rp100), `batasPromo` (untung ≥ `MARKUP_TIPIS`, langkah 5%, maks 50%), `nilaiPromo`, `pilihanDiskon` (4 terkecil).
   - `logic/catetin/tutup-toko.ts`: `rekapPenjualan` (penjualan non-pribadi per item untuk satu tanggal, untung bila HPP ada), `pilihAndalan` (untung terbesar, lalu paling laku).
2. **API content:** field `promo` opsional yang diperiksa konsistensinya; prompt `content-v2`; pemeriksaan angka harga/diskon; fixture demo es teh dengan dan tanpa promo.
3. **Web:**
   - `PromoAman` di form Ramein dan di Tutup Toko; tanpa HPP → tautan ke kalkulator HPP.
   - Rute `/app/catetin/tutup` (tab "Tutup toko") dan kartu di Beranda; penanda selesai per tanggal di `localStorage`.
   - `usePengenalSuara` + tombol mikrofon di `BilahInputChat` (prop `suara`), dipakai di Catat dan Tutup Toko.
   - Ramein bisa diisi dari tautan `?produk=&harga=`.

## Di luar scope

Menyimpan teks promo Tutup Toko ke riwayat konten, notifikasi pengingat sore, diskon nominal atau "beli 2 gratis 1", pengenal suara di luar browser.

## Kriteria selesai

- Angka rekap, batas diskon, dan harga promo hanya dari fungsi shared; AI hanya menulis teks.
- Tidak ada data tersimpan tanpa Simpan (transaksi lewat sheet konfirmasi; teks promo tidak disimpan).
- Uji: Vitest shared (promo, tutup-toko), API (promo valid/tidak cocok/karangan, demo), web (suara, Promo Aman, Tutup Toko); Playwright alur Tutup Toko mode demo + Promo Aman + tombol mikrofon; tata letak `/app/catetin/tutup` di 360/768/1280 px.

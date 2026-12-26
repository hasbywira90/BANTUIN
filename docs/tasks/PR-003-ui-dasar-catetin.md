# PR-003: UI dasar, shell aplikasi, Catetin

| | |
|---|---|
| **Target** | 23–25 Des 2026 |
| **Estimasi** | 2 hari |
| **Prioritas** | Must |
| **Dependensi** | PR-001, PR-002 |
| **Branch** | `feature/pr-003-ui-dasar-catetin` |
| **Rujukan** | DESIGN 2–11; design-brief 2, 3, 7; SDD 5, 6.2, 6.3; PRD 8.1, 8.4 |

## Tujuan

Aplikasi `/app` bisa dipasang, menyimpan data di perangkat, dan modul inti **Catetin** berjalan penuh: catat lewat chat, konfirmasi, laporan, dan HPP.

## Scope

1. **Token dan gaya dasar:** `styles/tokens.css` (DESIGN 3.4), `base.css`, font Plus Jakarta Sans + JetBrains Mono lewat fontsource (subset Latin).
2. **Komponen dasar:** Tombol (utama/aksen/garis/bahaya), Kartu, Chip, LencanaStatus, KolomUang, Sheet (`<dialog>`), Toast dengan Urungkan, KeadaanKosong, Stepper, BannerLuring, PenandaAI, NavBawah (5 tab) dan rel kiri desktop.
3. **Cilin:** 4 SVG ekspresi (senang, berpikir, berhasil, ragu), komponen `Cilin` dengan cross-fade 150 ms, `GelembungChat`, `BilahInputChat` dengan chip contoh.
4. **Data:** Dexie `db.version(1)` (SDD 6.2), retensi chat 100 pesan per modul, ekspor/impor/hapus semua di **Pengaturan** (dengan konfirmasi).
5. **Klien API:** `api/` bertipe dari skema shared, hook `useAI` dengan `AbortController`, batas 20 detik, status → ekspresi Cilin, label "Mode demo" bila header demo.
6. **Shell:** React Router dengan rute lazy (SDD 5.1), `ErrorBoundary` per rute, sapaan pertama + pemberitahuan privasi, PWA (`vite-plugin-pwa`, ikon, manifest), deteksi luring.
7. **Catetin:**
   - Chat catat → `parse-transactions` → `parseRupiah` → **sheet konfirmasi** yang bisa diedit/hapus per baris, tanda pribadi, baris ragu "Cek dulu ya" → Simpan → toast "Beres! Sudah kucatat." + Cilin *berhasil*.
   - Pertanyaan balik bila `perluKlarifikasi` (chip jawaban cepat, tanpa sheet).
   - Form manual (tanpa AI).
   - Riwayat: cari, edit, hapus (Urungkan 5 detik).
   - Laporan hari/minggu/bulan: perkiraan untung (HPP), masuk, keluar, sisa uang, grafik batang SVG + tabel alternatif, 5 pengeluaran terbesar, "Uang pribadi tidak dihitung", penjelasan Cilin (`explain`, Should).
   - Kalkulator HPP 4 langkah, harga saran, status rugi/tipis/cukup, "Pakai harga ini", simpan per produk.
8. **Peringatan data sensitif:** pola angka panjang di teks sebelum dikirim → peringatan (SDD 11).

## Di luar scope

Ramein, Cekin, Siapin, Beranda lengkap, chat umum Cilin (PR-004), landing (PR-005).

## Kriteria penerimaan

| # | Kriteria | Rujukan |
|---|---|---|
| 1 | Dari membuka `/app` sampai transaksi pertama tersimpan tanpa layar login, ≤ 60 detik dengan mode demo | G1, UMU-01 |
| 2 | Tidak ada transaksi tersimpan sebelum Simpan ditekan | CAT-03 |
| 3 | Kalimat ambigu memunculkan pertanyaan balik, bukan nilai karangan | CAT-04 |
| 4 | Pencatatan manual, riwayat, laporan, dan HPP berjalan tanpa internet | CAT-05, UMU-09 |
| 5 | Angka laporan dan HPP di layar sama dengan fungsi shared (uji komponen) | CAT-07, CAT-08 |
| 6 | Muat ulang tidak menghilangkan data; ekspor → hapus → impor memulihkan semua data | UMU-04, UMU-05 |
| 7 | Ekspresi Cilin: *berpikir* saat AI berjalan, *berhasil* saat tersimpan, *ragu* saat galat + Coba lagi | UMU-03 |
| 8 | Target sentuh ≥ 44 px, kontras sesuai DESIGN 3.1, fokus terlihat, sheet mengunci fokus dan tertutup dengan Esc | DESIGN 10 |
| 9 | Hasil AI berpenanda "Dibuat dengan bantuan AI" | UMU-08 |
| 10 | Tampil baik di 360 px, 768 px, 1280 px | DESIGN 11 |

## Uji wajib

Vitest + Testing Library: sheet konfirmasi (edit, hapus, simpan), KolomUang, laporan, HPP, ekspor/impor. Satu skenario Playwright: catat lewat chat (mode demo) → laporan menampilkan angka benar.

## Catatan

- Tidak ada `dangerouslySetInnerHTML`. Semua nilai visual dari token.
- Jaga JavaScript awal rute aplikasi ≤ 200 KB gzip (SDD 5.5).

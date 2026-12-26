# BANTUIN: Daftar PR

Pekerjaan kode dibagi menjadi **6 PR** agar terkejar sebelum batas **31 Desember 2026 pukul 23.00 WIB**. Konten tim (isi basis pengetahuan Siapin, uji pengguna) dan materi lomba (poster, video, surat pernyataan) tidak masuk daftar ini.

Cara pakai di session baru: `implementasikan PR-003` (agen membaca berkas PR itu, lalu AGENTS.md dan dokumen yang dirujuk).

| PR | Judul | Target | Dependensi | Estimasi | Prioritas |
|---|---|---|---|---|---|
| [PR-001](PR-001-fondasi-shared.md) | Monorepo + logika bersama dan tesnya | 21–22 Des | – | 1 hari | Must |
| [PR-002](PR-002-api-proxy-ai.md) | API proxy AI + mode demo | 22–23 Des | PR-001 | 1,5 hari | Must |
| [PR-003](PR-003-ui-dasar-catetin.md) | UI dasar, shell aplikasi, Catetin | 23–25 Des | PR-001, PR-002 | 2 hari | Must |
| [PR-004](PR-004-ramein-cekin-siapin.md) | Ramein, Cekin, Siapin, Beranda | 25–27 Des | PR-003 | 2 hari | Must (Siapin: Should) |
| [PR-005](PR-005-landing.md) | Landing page "Jalan Cilin" | 27–29 Des | PR-003 (komponen), PR-001 (logika demo) | 2 hari | Must (demo: Should, buku catatan: Could) |
| [PR-006](PR-006-kualitas-rilis.md) | Kualitas, CI, dan rilis | CI sejak 22 Des; akhir 29–30 Des | Semua | 1 hari + berjalan | Must |
| [PR-007](PR-007-tutup-toko-promo-aman-suara.md) | Tutup Toko, Promo Aman, input suara | 22–24 Des | PR-003, PR-004 | 2 hari | Should (ditambahkan PRD v0.3) |
| [PR-008](PR-008-tombol-bantuin-di-landing-umkm.md) | Tombol "Kelola usaha" di landing page UMKM | 26–27 Des | PR-003, PR-006 (hosting) | – | Should (ditambahkan PRD v0.5) |

```
PR-001 ─► PR-002 ─► PR-003 ─► PR-004
   │                  │
   └──────────────────┴─► PR-005
PR-006: CI dipasang segera setelah PR-001, sisanya di akhir
```

## Aturan bersama untuk semua PR

- Ikuti [`AGENTS.md`](../../AGENTS.md). Jangan menambah fitur di luar berkas PR tanpa persetujuan tim.
- **Struktur folder per modul** (AGENTS.md, bagian Struktur folder): di setiap workspace, berkas dikelompokkan ke subfolder `umum/`, `catetin/`, `cekin/`, `ramein/`, `siapin/` (web: + `beranda/`, `cilin/`, `pengaturan/`), termasuk uji. Jangan menumpuk berkas beda modul di satu folder datar.
- Satu branch per PR: `feature/pr-00n-<ringkas>`. Commit kecil, Conventional Commits berbahasa Inggris.
- **Definisi selesai (berlaku untuk tiap PR):** semua kriteria penerimaan di berkas PR lolos; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` hijau; tidak ada galat konsol pada alur yang disentuh; tidak ada rahasia di diff; dokumen di `docs/` diperbarui bila implementasi berbeda dari rancangan.
- Bila waktu menipis, potong dari prioritas **Could**, lalu **Should**. Jangan memotong uji untuk logika angka.

## Jalur darurat (bila tertinggal)

| Kondisi pada | Tindakan |
|---|---|
| 25 Des, PR-003 belum selesai | Catetin tanpa chat umum Cilin; laporan hanya mingguan |
| 27 Des, PR-004 belum selesai | Siapin hanya checklist NIB + Ringkasan Usaha tanpa tanya-jawab AI |
| 29 Des, PR-005 belum selesai | Landing tanpa buku catatan dan panorama; demo hanya tab Catetin |
| 30 Des | Bekukan fitur. Hanya perbaikan bug, deploy, dan rekam video |

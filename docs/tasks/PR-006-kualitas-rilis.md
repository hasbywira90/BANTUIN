# PR-006: Kualitas, CI, dan rilis

| | |
|---|---|
| **Target** | Bagian A segera setelah PR-001 (22 Des); bagian B 29–30 Des 2026 |
| **Estimasi** | 0,5 hari (A) + 1 hari (B) |
| **Prioritas** | Must |
| **Dependensi** | A: PR-001 · B: PR-002 sampai PR-005 |
| **Branch** | `chore/pr-006a-ci`, `chore/pr-006b-rilis` |
| **Rujukan** | SDD 9.6, 11, 12, 13, 14; PRD 3.3, 9, 12; DESIGN 15 |

## Tujuan

Memastikan BANTUIN aman, teruji, dan bisa dibuka juri dari tautan publik sebelum batas waktu, dengan bukti kualitas yang bisa dicantumkan di README.

## Scope

### Bagian A: CI (dipasang awal)

1. `.github/workflows/ci.yml`: install → `lint` → `typecheck` → `test` → `build` → `gitleaks` → `npm audit --audit-level=high`.
2. Uji rilis: gagal bila masih ada penanda `[ISI` di `packages/shared/src/kb/siapin/` (hanya pada job rilis/`main`, agar pengembangan tidak terblokir).

### Bagian B: kualitas dan rilis (di akhir)

1. **Evaluasi AI** (`eval/`, `npm run eval`, butuh kunci): 30 kasus parsing (≥ 90% akurasi per field, kalimat ambigu dinilai dari `perluKlarifikasi`), 10 produk tanpa klaim (0 kata terlarang), 10 pertanyaan di luar KB (10/10 `yakin=false`). Hasil ke `eval/last-run.md`.
2. **E2E lengkap** Playwright di Chromium dan WebKit: Cekin → catat → laporan; Ramein → salin; HPP → saran harga; ekspor → hapus → impor; landing → `/app`.
3. **Aksesibilitas:** `@axe-core/playwright` untuk semua rute utama; periksa keyboard manual; zoom teks 200%.
4. **Kinerja:** Lighthouse CI (mobile) untuk `/` dan `/app`; ukur ukuran bundel terhadap anggaran SDD 5.5.
5. **Keamanan:** CSP (SDD 11) dan `frame-src` YouTube hanya di landing; periksa tidak ada rahasia di riwayat git sebelum repo dibuat publik; `ALLOWED_ORIGIN` produksi.
6. **Deploy** opsi A (satu layanan Node) dengan variabel lingkungan di hosting; uji `/api/health`; catat cara pemanasan sebelum penjurian.
7. **README final:** status, cara jalan, hasil uji dan eval, tautan landing, lisensi aset, inspirasi Lokerin, batasan, penggunaan AI.
8. **Cek tautan** dari jendela penyamaran dan akun lain: repo publik, landing, aplikasi.

## Di luar scope

Poster, video, surat pernyataan, pengisian Google Form (materi lomba, dikerjakan tim).

## Kriteria penerimaan

| # | Kriteria | Rujukan |
|---|---|---|
| 1 | CI hijau di `main`; gitleaks tanpa temuan | SDD 14.3 |
| 2 | Eval: parsing ≥ 90%, konten 0 kata terlarang, Siapin 10/10 jujur; hasil tersimpan | PRD 3.3, SDD 9.6 |
| 3 | E2E hijau di Chromium dan WebKit | SDD 13 |
| 4 | axe: nol pelanggaran serius | PRD 9 |
| 5 | Lighthouse mobile `/`: Performance ≥ 90, Accessibility ≥ 95, LCP ≤ 2,5 dtk | PRD 3.3 |
| 6 | Unit test akurasi perhitungan 100% cocok hitungan manual | PRD 3.3 |
| 7 | Aplikasi produksi dapat dibuka tanpa login; mode demo dapat diaktifkan bila kuota habis | UMU-07 |
| 8 | Semua tautan terbuka dari penyamaran; README memuat hasil uji | PRD 14 |
| 9 | Daftar periksa mutu desain DESIGN 15 diisi | DESIGN 15 |

## Catatan

- Jalankan eval lebih awal (setelah PR-002) bila kunci sudah tersedia, agar prompt sempat diperbaiki.
- Rekam video demo **sebelum** deploy akhir sebagai cadangan.
- Mulai 30 Des: bekukan fitur, hanya perbaikan bug.

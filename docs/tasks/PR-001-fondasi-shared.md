# PR-001: Monorepo + logika bersama dan tesnya

| | |
|---|---|
| **Target** | 21–22 Des 2026 |
| **Estimasi** | 1 hari |
| **Prioritas** | Must |
| **Dependensi** | – |
| **Branch** | `develop` |
| **Rujukan** | SDD 3, 4, 6, 7; API.md 3; ADR-003, 004, 005, 014 |

## Tujuan

Menyiapkan kerangka repo dan seluruh **logika angka** yang dipakai aplikasi, server, dan demo landing, lengkap dengan uji. Setelah PR ini, semua perhitungan BANTUIN sudah benar dan teruji walau belum ada UI.

## Scope

1. **Monorepo npm workspaces:** `apps/web`, `apps/api`, `packages/shared`. TypeScript strict, ESLint, Prettier, Vitest. Skrip root: `dev`, `build`, `lint`, `typecheck`, `test`.
2. **Kerangka kosong** `apps/web` (Vite + React + TS) dan `apps/api` (Express + TS) yang bisa di-build, belum berisi fitur.
3. **Berkas repo:** `.gitignore` (termasuk `.env*` kecuali `.env.example`), `.env.example` tanpa nilai (SDD 14.2), `.nvmrc`/`engines` Node LTS.
4. **`packages/shared/src/schemas/`** (per modul: `umum/`, `catetin/`, `cekin/`, `ramein/`, `siapin/`): semua skema zod dari API.md bagian 3 (`Tanggal`, `Rupiah`, enum bersama, `Parse*`, `Explain*`, `Content*`, `CekinInterpret*`, `CekinPlan*`, `SiapinAsk*`, `SiapinSummary*`, `Chat*`, `Health*`) dan tipe data SDD 6.1 (`Transaksi`, `Produk`, `PerhitunganHPP`, `HasilCekin`, `JawabanCekin`, `LangkahRencana`, dst.).
5. **`packages/shared/src/logic/`** (dikelompokkan per modul: `catetin/`, `cekin/`, `umum/`):
   - `rupiah.ts`: `parseRupiah(teks): number | null` (SDD 7.1) dan `formatRupiah(n)`.
   - `transaksi.ts`: hitung `total` dari `jumlah`, `hargaSatuan`, atau total langsung (SDD 7.2).
   - `laporan.ts`: ringkasan harian/mingguan (Senin–Minggu)/bulanan, abaikan `pribadi`, 5 pengeluaran terbesar per item.
   - `hpp.ts`: konversi satuan (`kg↔g`, `l↔ml`), HPP per unit penuh, `ceilKe500`, harga saran, status `rugi`/`tipis`/`cukup` dengan konstanta `MARKUP_TIPIS = 0.15` (SDD 7.3).
   - `cekin.ts`: skor 7 pertanyaan → status 4 area → urutan fokus (SDD 7.4).
   - `aksi.ts`: katalog 15 aksi + `susunRencana(status)` → 12 aksi, 3 per minggu, giliran antararea, prasyarat terjaga, alasan bawaan per aksi.
   - `ekspor.ts`: skema dan validasi berkas ekspor `{ app, schemaVersion, exportedAt, data }` (SDD 6.3).

## Di luar scope

UI, Dexie, server Express yang berfungsi, panggilan AI, landing.

## Berkas yang disentuh

`package.json`, `tsconfig*.json`, `eslint.config.*`, `.prettierrc`, `.gitignore`, `.env.example`, `apps/web/*` (kerangka), `apps/api/*` (kerangka), `packages/shared/**`.

## Kriteria penerimaan

| # | Kriteria | Rujukan |
|---|---|---|
| 1 | `npm install && npm run build && npm test` berhasil dari repo bersih | – |
| 2 | Semua 16 kasus `parseRupiah` di SDD 7.1 lolos | CAT-02 |
| 3 | Contoh HPP es teh menghasilkan total batch 38.525, HPP 1.926,25, harga saran 3.000; harga Rp2.000 berstatus `tipis`, Rp1.500 `rugi`, Rp3.000 `cukup` | CAT-08, CAT-09 |
| 4 | Laporan mengabaikan transaksi `pribadi` dan cocok dengan hitungan manual pada data uji | CAT-06, CAT-07 |
| 5 | Mesin Cekin: jawaban terbaik → 4 `aman`; terburuk → 4 `prioritas` berurutan Pemasaran, Keuangan, Legalitas, Digital; deterministik | CEK-02 |
| 6 | `susunRencana` selalu 12 aksi unik, 3 per minggu, prasyarat (CAT-A3→A4, RAM-A3→A4, CAT-A1→A5) tidak terbalik, untuk semua kombinasi status | CEK-04 |
| 7 | Skema zod menolak contoh tidak valid dan menerima contoh di API.md (uji kontrak) | API.md |
| 8 | Impor berkas dengan `app`/`schemaVersion` tidak dikenal ditolak | UMU-05, UMU-06 |
| 9 | Tidak ada dependensi runtime di `packages/shared` selain `zod` | ADR-004 |

## Uji wajib

Vitest di `packages/shared/src/__tests__/`, dikelompokkan per modul (sama dengan `src/logic/` dan `src/schemas/`): `catetin/` (`rupiah`, `transaksi`, `laporan`, `hpp`, `schemas`), `cekin/` (`cekin`, `aksi` termasuk uji semua 3⁴ kombinasi status, `schemas`), `ramein/` (`schemas`), `siapin/` (`schemas`), `umum/` (`ekspor`, `schemas`). Semua berakhiran `.test.ts`.

## Catatan

- Uang selalu bilangan bulat; HPP per unit disimpan pecahan penuh, dibulatkan hanya saat tampil.
- Zona waktu: fungsi tanggal menerima `hariIni` sebagai parameter, jangan memanggil `new Date()` di dalam logika agar uji deterministik.

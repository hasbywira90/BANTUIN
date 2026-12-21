# PR-002: API proxy AI + mode demo

| | |
|---|---|
| **Target** | 22–23 Des 2026 |
| **Estimasi** | 1,5 hari |
| **Prioritas** | Must |
| **Dependensi** | PR-001 |
| **Branch** | `feature/pr-002-api-proxy-ai` |
| **Rujukan** | SDD 8, 9, 10, 11, 12; API.md (semua); ADR-002, 006, 007, 010 |

## Tujuan

Server Express tanpa status yang menyembunyikan kunci API, menyusun prompt, memvalidasi keluaran AI, dan tetap bisa dipakai untuk demo tanpa AI.

## Keputusan yang perlu diambil di awal PR

- **Penyedia dan model AI** (`AI_PROVIDER`, `AI_MODEL`). Tanyakan ke tim lewat `AskUserQuestion` sebelum menulis implementasi penyedia; periksa harga dan kuota resmi saat itu.

## Scope

1. **Aplikasi Express** (`apps/api/src/index.ts`): `helmet`, `cors` (`ALLOWED_ORIGIN`), `express.json` dengan batas ukuran per rute, `trust proxy`, penanganan galat terpusat dengan bentuk galat API.md 1.1, log tanpa isi permintaan.
2. **Middleware:** batas laju (60/menit semua `/api`, 12/menit `/api/ai/*`), anggaran harian `DAILY_AI_BUDGET` (memori, reset 00.00 WIB), batas waktu 20 detik.
3. **Penyedia AI** (`ai/provider.ts`): antarmuka `AIProvider.generateJSON` + satu implementasi sesuai keputusan + implementasi `demo`. Validasi zod, satu ulangan dengan pesan perbaikan, lalu `ai_invalid_output`.
4. **Prompt berversi** (`ai/prompts/<modul>/`, persona di `ai/persona.ts`): blok persona Cilin + prompt per endpoint (SDD 9.3). Teks pengguna dibungkus `<pesan_pengguna>`.
5. **9 endpoint** di API.md bagian 2, berkas rute per modul di `routes/<modul>/` (AGENTS.md, Struktur folder), termasuk pemeriksaan pasca-proses:
   - `content`: kata terlarang → ulang sekali → hapus + `perluTinjau`.
   - `explain`, `siapin/summary`: tolak angka yang tidak ada di masukan.
   - `cekin/plan`: tolak bila himpunan `id` berubah.
   - `siapin/ask`: pencarian kata kunci di KB, di bawah ambang → `yakin=false` tanpa AI; `sumber` hanya URL dari KB.
6. **Basis pengetahuan** (`kb/*.json`): kerangka entri NIB, KUR, PIRT sesuai format SDD 10.2 dengan penanda `[ISI ...]`. Isi diverifikasi tim, bukan agen.
7. **Mode demo**: data fixture untuk semua endpoint (API.md 6) di `packages/shared/src/demo/<modul>.ts` dan diekspor dari `@bantuin/shared` agar dipakai demo landing (PR-005); `apps/api/src/ai/demo/<modul>.ts` hanya mencocokkan masukan. Header `X-Bantuin-Mode: demo`.
8. **Penyajian statis**: di produksi, Express menyajikan `apps/web/dist` dan fallback SPA (opsi A SDD 14.1).

## Di luar scope

UI, eval AI dengan kunci sungguhan (PR-006), isi KB final.

## Kriteria penerimaan

| # | Kriteria | Rujukan |
|---|---|---|
| 1 | Dengan `DEMO_MODE=true` dan tanpa kunci, semua 9 endpoint mengembalikan respons demo yang lolos skema `...Res` | UMU-07 |
| 2 | Masukan di luar skema → 400 `validation_error`; isi kebesaran → 413 | API.md 1.1 |
| 3 | Permintaan ke-13 dalam semenit ke `/api/ai/*` → 429 `rate_limited` dengan `Retry-After` | API.md 4 |
| 4 | Keluaran AI tiruan yang salah skema diulang sekali lalu menjadi 502 `ai_invalid_output` | SDD 9.4 |
| 5 | Konten tanpa klaim pengguna tidak pernah memuat kata terlarang di respons akhir | RAM-06 |
| 6 | `siapin/ask` untuk pertanyaan di luar KB → `yakin=false` tanpa memanggil penyedia | SIA-04 |
| 7 | Kunci API tidak muncul di respons, log, atau bundel klien (`grep` di `apps/web/dist`) | SDD 11 |
| 8 | Log hanya metode, jalur, status, durasi, kode galat | SDD 11 |
| 9 | `GET /api/health` mengembalikan `{ ok, versi, mode, penyedia }` | API.md 3.1 |

## Uji wajib

Vitest + `supertest` di `apps/api/src/__tests__/`, per modul (`umum/`, `catetin/`, `cekin/`, `ramein/`, `siapin/`) dan `inti/` untuk middleware serta penyedia: validasi, galat, batas laju, anggaran, ulangan keluaran tidak valid (penyedia tiruan), pasca-proses tiap endpoint, mode demo lolos skema, pencarian KB.

## Catatan

- Penyedia tiruan (`FakeProvider`) dipakai di uji; uji tidak boleh memanggil layanan AI sungguhan.
- Uji rilis yang memblokir penanda `[ISI` dipasang di PR-006, bukan di sini.

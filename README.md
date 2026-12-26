# BANTUIN

Asisten AI berbahasa sehari-hari untuk pemilik UMKM mikro. Pemilik usaha cukup ngobrol dengan **Cilin**, maskot kancil kecil, lalu dibantu di empat hal:

| Modul | Yang dikerjakan |
|---|---|
| **Cekin** | 7 pertanyaan singkat → Kartu Kondisi Usaha dan rencana aksi 30 hari |
| **Ramein** | Deskripsi produk, 3 caption, teks promo WhatsApp, kalender konten 7 hari |
| **Catetin** | Catat transaksi lewat chat, laporan uang masuk-keluar dan perkiraan untung, Tutup Toko, kalkulator HPP dan saran harga |
| **Siapin** | Checklist dokumen (NIB, KUR, PIRT) dan Ringkasan Usaha |

Prinsipnya: **AI menafsirkan dan menulis, angka dihitung oleh kode.** Semua hasil AI tampil dulu sebagai draf dan baru disimpan setelah pengguna setuju.

Karya untuk **VibeIT 2026 (Vibe Coding Landing Page UMKM), Informatics Expo UII 2026**.

> **Status (26 Des 2026):** keempat modul, landing page, dan mode demo sudah berjalan. Yang belum:
> - Isi Siapin (NIB, KUR, PIRT) masih draf dari sumber resmi dan **belum tampil di produksi** sampai tim memeriksanya. Lihat [Memverifikasi isi Siapin](#memverifikasi-isi-siapin).
> - Penerapan ke hosting dan uji ke pemilik usaha.

---

## Dokumen

| Dokumen | Isi |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Kebutuhan produk: tujuan, ruang lingkup, kebutuhan fungsional dan kriteria penerimaan, jadwal |
| [`docs/SDD.md`](docs/SDD.md) | Rancangan sistem: arsitektur, model data, logika bisnis, integrasi AI, keamanan, pengujian, penerapan |
| [`docs/API.md`](docs/API.md) | Kontrak API: endpoint, skema, galat, batas laju, mode demo |
| [`docs/ADR.md`](docs/ADR.md) | Catatan keputusan arsitektur |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Desain antarmuka: maskot, token, komponen, layar, microcopy, aksesibilitas, poster, video |
| [`docs/design-brief.md`](docs/design-brief.md) | Tema visual "Jalan Cilin" dan spesifikasi landing page |
| `BANTUIN_Dokumen_Konsep.pdf` | Konsep, riset masalah, dan daftar sumber (bernomor [1] sampai [23]) |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Panduan memasang BANTUIN di VPS |
| [`docs/tasks/`](docs/tasks/README.md) | Pembagian kerja: 6 PR dengan target tanggal dan kriteria penerimaan |
| [`AGENTS.md`](AGENTS.md) | Aturan untuk agen koding |

## Tumpukan teknologi

- **Klien:** React + Vite + TypeScript, React Router, Dexie (IndexedDB), CSS Modules dengan token, Phosphor Icons, `vite-plugin-pwa`, Lenis (gulir halus di landing)
- **Server:** Node.js + Express + TypeScript, sebagai proxy AI tanpa status (`helmet`, `cors`, `express-rate-limit`)
- **Bersama:** skema `zod` dan fungsi perhitungan murni di `packages/shared`
- **Uji:** Vitest dan Playwright; CI di GitHub Actions (lint, tipe, uji, build, gitleaks, `npm audit`)
- **Data:** local-first. Data usaha tersimpan di perangkat pengguna, tanpa akun dan tanpa basis data server.

Detail dan alasannya ada di [`docs/SDD.md`](docs/SDD.md) dan [`docs/ADR.md`](docs/ADR.md).

## Menjalankan

Butuh Node.js 24 atau lebih baru.

```bash
npm install
cp .env.example .env        # lalu isi; jangan pernah commit .env
npm run dev                 # klien di http://localhost:5173 dan server API
```

Pemeriksaan:

```bash
npm run lint
npm run typecheck
npm test                    # uji unit dan kontrak, tanpa memanggil AI
npm run build
npm run e2e -w @bantuin/web # uji di browser memakai mode demo
npm run eval                # evaluasi AI, butuh kunci dan memakai kuota (± 75 panggilan)
```

Uji di browser butuh Chromium milik Playwright; pasang sekali dengan `npx playwright install chromium`.

Tanpa kunci API, set `DEMO_MODE=true` agar alur demo berjalan dengan jawaban tersimpan.

## Memverifikasi isi Siapin

Persyaratan NIB, KUR, dan PIRT sama untuk semua usaha, jadi disimpan sebagai berkas di [`packages/shared/src/kb/siapin/`](packages/shared/src/kb/siapin/). Status berkas tiap pengguna tersimpan di perangkatnya masing-masing.

1. Buka tautan di `sumber`, lalu cocokkan dokumen dan langkahnya.
2. Perbaiki yang berbeda. Jangan mengisi dari ingatan atau jawaban AI.
3. Ganti `diverifikasiPada` dari `2026-12-DD` menjadi tanggal pemeriksaan. Entri itu lalu tampil di produksi.

CI di `main` gagal selama masih ada entri yang belum diverifikasi.

## Variabel lingkungan

| Nama | Contoh | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port server |
| `ALLOWED_ORIGIN` | `https://bantuin.example` | Asal yang diizinkan CORS |
| `AI_PROVIDER` | `gemini` | Penyedia AI. Saat ini hanya `gemini` yang didukung |
| `AI_API_KEY` | *(rahasia)* | Hanya di server, tidak pernah di repositori |
| `AI_MODEL` | *(nama model)* | Model kecil dan cepat |
| `DEMO_MODE` | `false` | `true` memakai jawaban tersimpan |
| `DAILY_AI_BUDGET` | `500` | Batas permintaan AI per hari |
| `VITE_API_BASE` | `/api` | Basis URL API di klien (bukan rahasia) |
| `DOMAIN` | `bantuin.example` | Domain di VPS, hanya dipakai Caddy |

## Penerapan

Satu layanan Node yang menyajikan API dan berkas statis hasil build (SDD 14.1, opsi A). Dipasang di VPS memakai Docker, dengan HTTPS otomatis dari Caddy. Langkahnya ada di [`docs/DEPLOY.md`](docs/DEPLOY.md). Kunci API hanya diisi di `.env` pada VPS.

## Penggunaan AI

**Sebagai fitur produk:** mengurai kalimat transaksi menjadi data, menulis konten promosi, menafsirkan jawaban bebas di Cekin, menulis alasan rencana aksi, menjawab pertanyaan Siapin hanya dari basis pengetahuan yang dikurasi, dan menjelaskan angka dengan bahasa sederhana. AI tidak menghitung angka apa pun.

**Sebagai alat pengembangan (vibe coding):** _(diisi selama pengembangan: alat yang dipakai, contoh prompt penting, dan keputusan desain yang diambil bersama AI)_

**Hasil evaluasi** (26 Des 2026, `gemini-3.5-flash-lite`, rincian di [`eval/last-run.md`](eval/last-run.md)):

| Uji | Hasil | Target |
|---|---|---|
| Mencatat transaksi, 30 kalimat | 100% field benar | ≥ 90% |
| Konten 10 produk tanpa klaim terlarang | 10/10 | 10/10 |
| Siapin mengaku tidak tahu saat jawabannya tidak ada | 10/10 | 10/10 |

Jawaban AI bisa berbeda tiap kali. Dua putaran sebelumnya hari itu mendapat 99,4% untuk transaksi. Temuannya dipakai untuk memperbaiki pembacaan harga seperti "2500an" dan cara Cilin menyebut syarat KUR. Kalimat ujinya buatan tim, bukan rekaman ucapan pemilik usaha.

## Aset, lisensi, dan inspirasi

| Aset | Lisensi |
|---|---|
| Plus Jakarta Sans, JetBrains Mono | SIL Open Font License |
| Phosphor Icons | MIT |
| Lenis, three.js | MIT |
| Maskot Cilin, ilustrasi Jalan Cilin, toko 3D di landing, ikon modul | Dibuat oleh tim BANTUIN |

Suasana landing page (ritme bagian dan panorama line-art) terinspirasi [Lokerin](https://github.com/al-dioooo/lokerin-web); isi ilustrasi dan komponennya berbeda, dan hero-nya toko 3D buatan sendiri. Tidak ada kode, gambar, atau ikon dari proyek itu yang dipakai.

## Batasan

- BANTUIN adalah alat bantu, bukan penasihat keuangan, pajak, atau hukum.
- Tidak menjamin pinjaman disetujui dan tidak membuat skor kelayakan kredit.
- Data tersimpan di peramban. Menghapus data peramban akan menghapus catatan; gunakan fitur ekspor untuk cadangan.

## Tim

| Peran | Nama |
|---|---|
| Ketua | _(isi)_ |
| Anggota | _(isi)_ |

Tim: PastiMenang · Sekolah: SMKN 4 Bandung · Video demo: _(tautan YouTube)_ · Landing page: _(tautan)_

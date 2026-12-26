# BANTUIN

Asisten AI berbahasa sehari-hari untuk pemilik UMKM mikro. Pemilik usaha cukup ngobrol dengan **Cilin**, maskot kancil kecil, lalu dibantu di empat hal:

| Modul | Yang dikerjakan |
|---|---|
| **Cekin** | 7 pertanyaan singkat → Kartu Kondisi Usaha dan rencana aksi 30 hari |
| **Ramein** | Deskripsi produk, 3 caption, teks promo WhatsApp, kalender konten 7 hari |
| **Catetin** | Catat transaksi lewat chat, laporan untung-rugi, kalkulator HPP dan saran harga |
| **Siapin** | Checklist dokumen (NIB, KUR, PIRT) dan Ringkasan Usaha |

Prinsipnya: **AI menafsirkan dan menulis, angka dihitung oleh kode.** Semua hasil AI tampil dulu sebagai draf dan baru disimpan setelah pengguna setuju.

Karya untuk **VibeIT 2026 (Vibe Coding Landing Page UMKM), Informatics Expo UII 2026**.

> **Status:** tahap perancangan. Dokumen sudah ada, kode belum. Bagian "Menjalankan" di bawah adalah rencana dan akan diperbarui saat kode masuk.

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
| [`docs/tasks/`](docs/tasks/README.md) | Pembagian kerja: 6 PR dengan target tanggal dan kriteria penerimaan |
| [`AGENTS.md`](AGENTS.md) | Aturan untuk agen koding |

## Tumpukan teknologi

- **Klien:** React + Vite + TypeScript, React Router, Dexie (IndexedDB), CSS Modules dengan token, Phosphor Icons, `vite-plugin-pwa`, Lenis (gulir halus di landing)
- **Server:** Node.js + Express + TypeScript, sebagai proxy AI tanpa status (`helmet`, `cors`, `express-rate-limit`)
- **Bersama:** skema `zod` dan fungsi perhitungan murni di `packages/shared`
- **Uji:** Vitest, Playwright, axe, Lighthouse CI
- **Data:** local-first. Data usaha tersimpan di perangkat pengguna, tanpa akun dan tanpa basis data server.

Detail dan alasannya ada di [`docs/SDD.md`](docs/SDD.md) dan [`docs/ADR.md`](docs/ADR.md).

## Menjalankan (rencana)

Butuh Node.js LTS terbaru.

```bash
npm install
cp .env.example .env        # isi AI_API_KEY; jangan pernah commit .env
npm run dev                 # klien dan server bersamaan
npm test                    # uji unit dan kontrak
npm run eval                # evaluasi AI (butuh kunci API)
npm run build
```

Tanpa kunci API, set `DEMO_MODE=true` agar alur demo berjalan dengan jawaban tersimpan.

## Variabel lingkungan

| Nama | Contoh | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port server |
| `ALLOWED_ORIGIN` | `https://bantuin.example` | Asal yang diizinkan CORS |
| `AI_PROVIDER` | `gemini` | Penyedia AI terpilih |
| `AI_API_KEY` | *(rahasia)* | Hanya di server, tidak pernah di repositori |
| `AI_MODEL` | *(nama model)* | Model kecil dan cepat |
| `DEMO_MODE` | `false` | `true` memakai jawaban tersimpan |
| `DAILY_AI_BUDGET` | `500` | Batas permintaan AI per hari |
| `VITE_API_BASE` | `/api` | Basis URL API di klien (bukan rahasia) |

## Penerapan

Satu layanan Node yang menyajikan API dan berkas statis hasil build (SDD 14.1, opsi A). Kunci API disimpan di pengaturan lingkungan layanan hosting. Panggil `/api/health` beberapa menit sebelum penjurian bila layanan bisa tertidur.

## Penggunaan AI

**Sebagai fitur produk:** mengurai kalimat transaksi menjadi data, menulis konten promosi, menafsirkan jawaban bebas di Cekin, menulis alasan rencana aksi, menjawab pertanyaan Siapin hanya dari basis pengetahuan yang dikurasi, dan menjelaskan angka dengan bahasa sederhana. AI tidak menghitung angka apa pun.

**Sebagai alat pengembangan (vibe coding):** _(diisi selama pengembangan: alat yang dipakai, contoh prompt penting, dan keputusan desain yang diambil bersama AI)_

**Hasil evaluasi:** _(diisi dari `eval/last-run.md`)_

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

Sekolah: _(isi)_ · Video demo: _(tautan YouTube)_ · Landing page: _(tautan)_

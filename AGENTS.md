# AGENTS.md

Aturan untuk agen koding (Claude Code, Antigravity, Codex, dan sejenisnya) yang bekerja di repo BANTUIN.

## Baca dulu

Urutan baca sebelum menulis kode. Bila diminta mengerjakan PR tertentu, baca dulu berkasnya di [`docs/tasks/`](docs/tasks/README.md); scope PR itu yang berlaku.

1. [`docs/PRD.md`](docs/PRD.md): apa yang dibangun, prioritas (Must/Should/Could), kriteria penerimaan
2. [`docs/SDD.md`](docs/SDD.md): arsitektur, model data, logika bisnis (bagian 7), integrasi AI (bagian 9)
3. [`docs/API.md`](docs/API.md): kontrak endpoint dan skema zod
4. [`docs/DESIGN.md`](docs/DESIGN.md) dan [`docs/design-brief.md`](docs/design-brief.md): token, komponen, layar, landing page
5. [`docs/ADR.md`](docs/ADR.md): keputusan yang sudah diambil. Jangan dibalik tanpa persetujuan tim; bila perlu berubah, tambahkan ADR baru.

## Tumpukan

React + Vite + TypeScript (klien), Express + TypeScript (proxy AI), npm workspaces: `apps/web`, `apps/api`, `packages/shared`. Bukan Next.js, bukan Tailwind (ADR-008, ADR-013). Pakai npm dan `package-lock.json`.

## Aturan inti

- **AI tidak menghitung angka.** Total, laba-rugi, HPP, harga saran, skor dan status Cekin, serta susunan rencana dihitung oleh fungsi murni di `packages/shared/src/logic/`.
- **Konfirmasi sebelum simpan.** Hasil AI tampil sebagai draf yang bisa diedit; tidak ada data tersimpan sebelum pengguna menekan Simpan.
- **Setiap keluaran AI lolos skema zod.** Teks dari AI dirender sebagai teks, tidak pernah lewat `dangerouslySetInnerHTML`.
- **Rahasia.** Kunci API hanya di variabel lingkungan server. Jangan pernah di kode klien, `VITE_*`, log, atau berkas yang di-commit. Hanya `.env.example` (tanpa nilai) yang masuk repo.
- **Log server** tidak boleh memuat isi permintaan atau respons.
- **Siapin** hanya menjawab dari basis pengetahuan di `packages/shared/src/kb/siapin/` (ADR-017). Jangan mengisi persyaratan legalitas dari ingatan atau dari keluaran AI; penanda `[ISI` harus diisi tim dari situs resmi.
- **Cakupan.** Jangan menambah fitur di luar Must dan Should pada PRD tanpa persetujuan tim.

## Struktur folder: kelompokkan per modul

Berlaku untuk **semua** workspace (`packages/shared`, `apps/api`, `apps/web`) dan folder baru apa pun. Jangan menumpuk berkas dari modul yang berbeda di satu folder datar.

- **Pola:** folder lapisan tetap (`schemas/`, `logic/`, `routes/`, `ai/prompts/`, `components/`, `__tests__/`, dst.), lalu di dalamnya **subfolder per modul**: `umum/`, `catetin/`, `cekin/`, `ramein/`, `siapin/` (web menambah `beranda/`, `cilin/`, `pengaturan/`).
- **`umum/`** untuk hal yang dipakai lebih dari satu modul (tipe dasar, galat, health, chat, komponen dasar seperti tombol dan kartu). Jangan menaruh berkas khusus satu modul di `umum/`.
- **Infrastruktur lintas modul** (mis. `middleware/`, `ai/provider.ts`, `db/`, `api/`, `styles/`, `hooks/` umum) boleh berada di folder lapisannya tanpa subfolder modul.
- **Uji mengikuti modul** yang diuji: `__tests__/<modul>/…test.ts`. Uji infrastruktur lintas modul (middleware, penyedia AI, Dexie) di `__tests__/inti/`.
- Contoh dan peta lengkap ada di [SDD bagian 4](docs/SDD.md#4-struktur-repositori). Bila membuat folder baru, ikuti pola yang sama dan perbarui SDD bagian 4.

## Tampilan

- Semua warna, jarak, radius, dan gerak dari token CSS (DESIGN 3.4). Tanpa angka acak di komponen.
- Ikon antarmuka hanya **Phosphor Icons**, impor per ikon. Ilustrasi Jalan Cilin dan ikon modul digambar sendiri sebagai SVG.
- **Jangan menyalin apa pun dari repo Lokerin** (kode, CSS, gambar, logo, ikon). Repo itu hanya acuan gaya dan tidak berlisensi (ADR-011).
- Teks putih tidak boleh di atas oranye. Target sentuh ≥ 44 px. Status selalu ikon + teks + warna.
- Teks antarmuka berbahasa Indonesia sehari-hari, sapaan "Kak", kalimat pendek. Pakai teks dari DESIGN 9.2 bila tersedia.
- Landing page memakai **Lenis** untuk gulir halus (hanya di `/`, mati saat `prefers-reduced-motion`). Ikuti design-brief 9.1 dan ADR-016; jangan pasang Lenis di `/app`.
- Acuan tambahan bila tersedia: skill `apple-design` (pola mobile) dan `modern-web-guidance` (fitur platform web modern).

## Urutan kerja yang disarankan

1. `packages/shared`: skema zod dan fungsi murni (`parseRupiah`, laporan, HPP, mesin Cekin, penyusun rencana) beserta uji Vitest dari SDD bagian 7.
2. `apps/api`: Express, middleware (batas laju, galat, anggaran), penyedia AI, prompt, mode demo, uji kontrak.
3. `apps/web`: token dan komponen dasar, lalu Catetin → Ramein → Cekin → Siapin → landing page (urutan jadwal PRD 13).

## Sebelum menyatakan selesai

Jalankan `npm run lint`, `npm run typecheck`, `npm test`, dan `npm run build`. Laporkan apa yang lolos, gagal, dan tidak dijalankan. Jangan melemahkan atau menghapus uji agar lolos.

## Git

Pesan commit memakai Conventional Commits dalam bahasa Inggris, misalnya `feat(catetin): add confirmation sheet`. Commit kecil dan fokus. Jangan commit `.env*`. Jangan commit atau push kecuali diminta.

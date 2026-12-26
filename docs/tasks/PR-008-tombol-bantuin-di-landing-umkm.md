# PR-008: Tombol "Kelola usaha" di landing page UMKM

| | |
|---|---|
| **Target** | 26–27 Des 2026 |
| **Prioritas** | Should (ditambahkan PRD v0.5, disetujui tim 26 Des) |
| **Dependensi** | PR-003 (Pengaturan), PR-006 (hosting BANTUIN) |
| **Branch** | `feature/pr-008-tombol-landing-umkm` |
| **Rujukan** | PRD UMU-12; DESIGN 8.9; ADR-023, ADR-024 |

## Tujuan

Tim membuatkan landing page untuk UMKM, dan sebagian UMKM sudah punya sendiri. Pemilik usaha perlu jalan pintas ke BANTUIN dari sana, tanpa membingungkan pengunjung.

## Cara kerja

1. Di BANTUIN, buka Pengaturan → "Pasang di landing page" → Salin kode. Isinya satu baris:

   ```html
   <script src="https://bantuin.cedexprt.cloud/pasang.js" defer></script>
   ```

2. Pembuat landing page menempelnya sekali. Tombol mencari navbar dan masuk sendiri.

   | Landing page | Tempat menempel |
   |---|---|
   | HTML, PHP, Blade | Sebelum `</body>`, di tiap halaman atau di layout bersama |
   | React + Vite, Vue | `index.html`, sebelum `</body>` |
   | Next.js | `app/layout.tsx`: `<Script src="https://bantuin.cedexprt.cloud/pasang.js" />` dari `next/script`, di dalam `<body>` |
   | WordPress | Kolom footer di plugin penyisip kode, misalnya WPCode |

   Bila tombol masuk ke menu yang salah, tunjuk navbarnya: `data-navbar=".menu-atas"` pada tag yang sama.

3. Pemilik membuka alamat landing page ditambah `#kelola-usaha` di HP-nya. Tombol "Kelola usaha" muncul di HP itu saja, juga di kunjungan berikutnya. `#sembunyikan-usaha` menyembunyikannya lagi.

## Scope

- `components/pengaturan/kode-tombol.ts`: penyusun satu baris kode.
- `public/pasang.js`: plugin yang mencari navbar, meniru gaya tautannya, dan memasang tombol. Tanpa navbar yang terlihat, tombolnya melayang di kiri bawah.
- `components/pengaturan/PasangTombol.tsx`: kartu di Pengaturan dengan panduan dan tombol Salin.

## Batasan

- **Menyembunyikan tombol bukan pengaman.** Yang menjaga catatan usaha adalah tempat simpannya, yaitu browser pemilik. Orang lain yang menemukan alamatnya hanya melihat BANTUIN kosong. Siapa pun yang memegang HP pemilik tetap bisa membukanya.
- Landing page harus dibuka di browser yang sama dengan yang dipakai untuk BANTUIN. Browser di dalam WhatsApp atau Instagram, dan aplikasi yang dipasang ke layar utama iPhone, menyimpan datanya terpisah.
- Browser bisa menghapus penanda pemilik, misalnya saat data dibersihkan. Pemilik tinggal mengulang langkah 3.
- Landing page dengan aturan keamanan skrip (CSP) harus mengizinkan alamat BANTUIN di `script-src`. Tanpa itu tombol tidak muncul, tetapi isi halamannya tidak terganggu.
- Landing page mempercayai server BANTUIN (ADR-024). Cabut baris ini bila BANTUIN sudah tidak dipakai.
- Salin kode setelah BANTUIN online, karena alamat di dalam kode mengikuti alamat yang sedang dibuka.

## Di luar scope

Daftar produk atau pesanan untuk pembeli, pembuat landing page otomatis, login, dan sinkronisasi antarperangkat.

## Kriteria selesai

- Pengunjung tidak melihat tombol, termasuk bila gaya navbar memaksa tautan tampil.
- Pemilik melihat tombol setelah membuka link khusus dan pada kunjungan berikutnya, lalu sampai di `/app`.
- Kode tidak memuat data usaha apa pun, dan halaman pengunjung tidak berubah sama sekali.
- Uji: Vitest untuk perilaku kode, Playwright pada landing page karangan di alamat lain.

# PR-005: Landing page "Jalan Cilin"

| | |
|---|---|
| **Target** | 27–29 Des 2026 |
| **Estimasi** | 2 hari |
| **Prioritas** | Kerangka + hero + masalah + janji + fitur + FAQ + CTA: Must · Demo interaktif: Should · Buku catatan + panorama: Could |
| **Dependensi** | PR-003 (komponen, Cilin), PR-001 (logika untuk demo), PR-002 (fixture demo) |
| **Branch** | `feature/pr-005-landing` |
| **Rujukan** | design-brief (semua, terutama 4, 5, 9); DESIGN 12; PRD 8.6; ADR-011, 012, 015, 016 |

## Tujuan

Landing page yang dinilai juri: dalam satu gulir menjelaskan masalah, solusi, dan bukti bahwa BANTUIN bekerja, lalu membawa ke `/app` dalam satu klik.

## Scope

Kerjakan **berurutan**; tiap langkah harus sudah layak tampil sebelum lanjut.

1. **Kerangka (Must):** rute `/` lazy terpisah dari aplikasi; `KepalaLanding` menempel dan buram; **Lenis** lewat `ReactLenis` hanya di landing (design-brief 9.1), mati saat `prefers-reduced-motion`; tautan jangkar via `lenis.scrollTo`; meta SEO + Open Graph; `lang="id"`.
2. **Hero (Must):** eyebrow, judul dua baris, kalimat, tombol Coba BANTUIN + Lihat cara kerja, catatan kecil. Latar samar Jalan Cilin (versi sederhana dulu; lengkap di langkah 6).
3. **Bagian statis (Must):** Masalah (70,2% + sumber, 3 poin, kertas melayang), Ngobrol jadi hasil (3 tab), Janji Cilin (4 poin + papan), Kartu fitur (4 kartu), Tanya jawab (6 pertanyaan, `<details>`), CTA akhir, Footer. Ubin modul.
4. **Demo: coba Cilin (Should):** `JendelaDemo` dengan 4 tab; hanya chip contoh; memakai fixture demo + `parseRupiah`, laporan, mesin Cekin asli dari shared; label "Mode demo · tanpa AI"; dimuat lazy saat mendekati layar (ADR-015).
5. **Buku catatan (Could):** panggung sticky, 4 baris tertulis dan dicentang mengikuti progres gulir dari Lenis (`--progres`), Cilin ikut turun; versi diam untuk gerak dikurangi; `<ol>` untuk pembaca layar.
6. **Ilustrasi Jalan Cilin (Could):** `primitif.tsx`, `JalanCilin.tsx` (varian `latar` dan `panorama`), `GelembungUsaha.tsx`; panorama di atas footer dengan 4 gelembung yang muncul bergantian; wadah geser di ponsel dengan `data-lenis-prevent`. Cadangan: hanya lapisan usaha + trotoar + Cilin + gelembung.
7. **Ikon modul line-art (Should):** 4 ikon 48×48 buatan sendiri.

## Di luar scope

Halaman `/desain` (Could, hanya bila semua selesai), video demo (materi lomba), parallax.

## Kriteria penerimaan

| # | Kriteria | Rujukan |
|---|---|---|
| 1 | Setiap angka masalah memiliki sumber dan tahun | LAN-01 |
| 2 | Cilin dan keempat modul diperkenalkan, tiap modul satu kalimat + ikon | LAN-02 |
| 3 | Tombol Coba BANTUIN membuka `/app` dalam 1 klik dari hero, kepala, dan CTA | LAN-03 |
| 4 | Identitas tim, sekolah, tautan GitHub, dan penjelasan penggunaan AI tersedia | LAN-04 |
| 5 | Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95; LCP ≤ 2,5 dtk; JS awal ≤ 170 KB gzip (ADR-021) | LAN-05 |
| 6 | Demo tidak mengirim permintaan jaringan ke `/api/ai/*` dan angka di panel Hasil sama dengan fungsi shared | LAN-06, ADR-015 |
| 7 | Dengan `prefers-reduced-motion`, Lenis tidak aktif dan semua konten berbasis gulir langsung terbaca | LAN-07, ADR-016 |
| 8 | Tidak ada gulir horizontal halaman di 360 px; semua kontrol dapat dipakai dengan keyboard | DESIGN 10, 11 |
| 9 | Daftar periksa orisinalitas design-brief 9.2 terpenuhi | ADR-011 |

## Uji wajib

Playwright: hero → Coba BANTUIN membuka `/app`; demo tab Catetin → pilih chip → Simpan → panel Hasil Rp100.000/Rp30.000/Rp70.000, tanpa permintaan `/api/ai`; emulasi `reducedMotion: 'reduce'` → buku catatan tampil penuh. axe tanpa pelanggaran serius. Lighthouse dijalankan di PR-006.

## Catatan

- Jangan menyalin kode, CSS, gambar, atau teks dari lokerin.site; tulis teks dari PDF BANTUIN.
- Judul hero adalah elemen LCP; ilustrasi, demo, buku catatan dimuat setelahnya tanpa menggeser tata letak (tetapkan tinggi wadah).

# Anggaran dan isi JavaScript

[Kembali ke laporan](README.md) · Diukur 24 Desember 2026 pada build produksi

> Angka ini dari sebelum landing punya toko 3D. Ukuran sesudahnya, termasuk bundel 3D yang diunduh terpisah, ada di [laporan Phase E1](../phase-e/performa-qa.md).

## Hasil

| Halaman | JavaScript awal | Berkas | Batas |
| --- | --- | --- | --- |
| Landing `/` | **153,4 KB** | 17 | 170 KB |
| Beranda `/app` | 184,1 KB | 20 | 200 KB |
| Catetin | 179,8 KB | 20 | 200 KB |
| Cekin | 180,3 KB | 22 | 200 KB |
| Ramein | 190,0 KB | 20 | 200 KB |
| Siapin | 176,4 KB | 19 | 200 KB |
| Chat Cilin | 171,4 KB | 14 | 200 KB |

Angka aplikasi diambil di layar 1440 px, yang ikut memuat panel chat. Di ponsel 2,7 KB lebih kecil, kecuali Chat Cilin yang sama.

**Yang dihitung:** semua JavaScript yang diminta browser saat halaman dibuka, tanpa digulir atau diketuk, setelah gzip, 1 KB = 1.000 byte.

**Yang tidak dihitung:** setelah halaman selesai dimuat, *service worker* mengunduh seluruh aplikasi di latar supaya bisa dipakai luring. Isinya 86 berkas, 1,1 MB sebelum kompresi.

## Koreksi angka C3

Laporan C3 menyebut landing 160 KB. Itu hanya menghitung berkas yang diimpor langsung. Dengan cara hitung di atas, C3 sebenarnya **173,1 KB**, jadi masih melewati batas 170 KB. Setelah dipisah seperti di bawah, ukurannya turun 19,7 KB.

## Pemenuhan syarat owner

| Syarat | Pelaksanaan |
| --- | --- |
| Ukuran awal setelah gzip | Didefinisikan di [ADR-021](../ADR.md) dan dijaga uji otomatis di dua mesin browser |
| Bundel landing dan aplikasi terpisah | Navigasi aplikasi, basis data lokal, dan validator tidak lagi terunduh di landing |
| Fitur demo dimuat saat dibutuhkan | Hanya tab Catetin yang ikut saat halaman dibuka. Cekin, Ramein, dan Siapin diunduh ketika tabnya dibuka: 1,8, 0,7, dan 0,9 KB |
| Tanpa 3D | Tidak ada pustaka 3D di proyek, dan uji gagal bila ada kode WebGL di berkas awal landing |
| Hasil penganalisis didokumentasikan | Tabel di bawah, dibuat dengan `npm run bundel -w @bantuin/web` |
| Evaluasi ulang saat dependensi bertambah | Jadi aturan di ADR-021 |

## Isi berkas awal landing

| Berkas | KB | Isi terbesar |
| --- | --- | --- |
| `react` | 98,0 | React DOM dan React Router |
| `Landing` | 22,5 | Lenis (gulir halus), bagian-bagian landing |
| `umum` | 15,5 | Ikon, Cilin, pembaca dan pemformat rupiah |
| `JendelaDemo` dan 6 berkas kecil demo | 8,6 | Demo Catetin |
| `JalanCilin` | 3,1 | Ilustrasi jalan di hero |
| `main`, `index`, pemuat | 5,6 | Router dan titik masuk |

React dan routernya mengambil 64% dari ukuran landing. Bagian yang masih bisa dikecilkan tanpa mengganti React hanya sekitar 55 KB.

## Yang sengaja tidak dilakukan

- **CSS modul tidak dipisah per halaman.** Hematnya sekitar 2 KB, tetapi urutan gaya jadi bergantung pada halaman mana yang dibuka lebih dulu. Risikonya tidak sepadan.
- **Landing tidak ditulis ulang tanpa React.** Demo dan komponennya sama dengan aplikasi, dan itu alasan angka di demo bisa dipercaya.

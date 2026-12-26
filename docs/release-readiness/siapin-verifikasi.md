# Lembar verifikasi Siapin

[Kembali ke laporan](README.md) · Untuk anggota tim yang mengisi panduan NIB, KUR, dan PIRT

**Keadaan sekarang:** ketiga panduan masih kosong. Di aplikasi rilis, pengguna melihat "Panduan berkas sedang disiapkan", dan tanya jawab Siapin belum tampil. Panduan muncul sendiri per tujuan begitu isinya lengkap, jadi boleh diselesaikan satu per satu. Dahulukan NIB.

## Aturan

- Isi hanya dari situs resmi: OSS untuk NIB, bank penyalur dan situs pemerintah untuk KUR, instansi terkait untuk PIRT.
- Jangan mengisi dari ingatan, blog, atau jawaban AI.
- Dua orang memeriksa setiap panduan: satu mengisi, satu mencocokkan dengan situsnya.
- Sertifikasi halal tidak ditampilkan di versi ini. Bila nanti ingin ditambah, perlu berkas baru dan perubahan kode kecil.

## Yang diisi

Berkasnya: `packages/shared/src/kb/siapin/nib.json`, `kur.json`, dan `pirt.json`.

| Kolom | Isi | NIB | KUR | PIRT |
| --- | --- | --- | --- | --- |
| `ringkasan` | Apa ini dan untuk siapa, 1 sampai 2 kalimat | ☐ | ☐ | ☐ |
| `langkah` | Urutan mengurus, satu kalimat per langkah | ☐ | ☐ | ☐ |
| `dokumen` | Tiap dokumen: `id` pendek tanpa spasi, dan `nama` yang dibaca pengguna | ☐ | ☐ | ☐ |
| `sumber` | Judul halaman, alamat `https://`, dan tanggal dicek (`2026-12-28`) | ☐ | ☐ | ☐ |
| Pemeriksa pertama | Nama dan tanggal | | | |
| Pemeriksa kedua | Nama dan tanggal | | | |

Jangan mengubah `id` dokumen setelah rilis. Status centang milik pengguna disimpan memakai `id` itu.

## Yang dicatat pemeriksa

Salin tabel ini untuk setiap panduan. Satu baris untuk satu syarat, langkah, biaya, atau lama proses.

| Kalimat di BANTUIN | Kalimat di situs resmi | Alamat halaman | Cocok? |
| --- | --- | --- | --- |
| | | | |

## Cara memastikan sudah benar

1. Cari penanda yang tersisa. Perintah ini harus kosong:
   ```bash
   grep -rnE "\[ISI|\[nama|\[URL|-DD" packages/shared/src/kb/siapin
   ```
2. Jalankan `npm test` dan `npm run build`.
3. Buka `/app/siapin`. Tujuan yang sudah lengkap tampil tanpa tulisan "Contoh, belum diverifikasi".
4. Buka panduannya. Tautan sumber harus membuka halaman yang benar.
5. Tanyakan dua hal ke Cilin di halaman itu: satu yang ada di panduan, satu yang tidak. Yang kedua harus dijawab "belum yakin".

Jalur tanya jawabnya sendiri sudah diuji dengan model AI sungguhan memakai panduan fiktif, dan [hasilnya baik](pengujian.md#layanan-ai-sungguhan).

## Bila tidak sempat sebelum rilis

Aplikasi tetap aman karena panduan kosong tidak ditampilkan. Tetapi dua kalimat di landing menjanjikannya: "Checklist NIB, KUR, PIRT dan Ringkasan Usaha", dan "Daftar asli di aplikasi bersumber dari situs resmi". Keduanya harus diubah dulu bila rilis tanpa panduan.

# Uji di HP dan pembaca layar

[Kembali ke laporan](README.md) · Untuk penguji dari tim · Sekitar 15 menit per HP, 10 menit per pembaca layar

Uji otomatis sudah berjalan di mesin Chromium dan WebKit. Yang di bawah ini hanya bisa dipastikan manusia dengan perangkat sungguhan. Tulis hasilnya di kolom: ✓, ✗, atau catatan singkat.

## Membuka BANTUIN di HP

Jalankan dulu di laptop (PowerShell, dari folder proyek):

```powershell
npm run build
$env:DEMO_MODE='true'; $env:NODE_ENV='production'; $env:PORT='4341'
node apps/api/dist/index.js
```

| Cara | Alamat di HP | Yang bisa diuji |
| --- | --- | --- |
| Android lewat kabel USB | `http://localhost:4341` | **Semuanya** |
| Wi-Fi yang sama | `http://<IP laptop>:4341` | Tampilan, catat, simpan, salin. Tanpa mikrofon, pasang aplikasi, dan luring |
| Alamat HTTPS percobaan | Alamat dari hosting | **Semuanya**, dan satu-satunya cara lengkap untuk iPhone |

- **Kabel USB:** aktifkan *USB debugging* di HP. Di Chrome laptop buka `chrome://inspect/#devices`, tekan **Port forwarding**, lalu isi `4341` dan `localhost:4341`.
- **IP laptop:** jalankan `ipconfig`, lihat "IPv4 Address" pada Wi-Fi.
- Mode demo hanya menjawab kalimat contoh. Pakai tombol contoh yang tersedia.

## Android Chrome dan iPhone Safari

| # | Langkah | Yang seharusnya terjadi | Android | iPhone |
| --- | --- | --- | --- | --- |
| 1 | Buka landing dan tunggu di atas sekitar 5 detik, lalu gulir sampai bawah | Judul dan gambar warung langsung tampil. Warungnya lalu bergerak pelan dan muncul tombol jeda di sudutnya, atau tetap gambar diam bila HP-nya tidak sanggup. Gulirnya mulus, tidak ada gulir ke samping. Gerobak di Cara kerja berjalan mengikuti gulir, atau diam bila Safari-nya versi lama | | |
| 2 | Tekan **Lihat cara kerja**. Lalu gulir kembali ke jendela demo, ketuk cerita Bu Rina, simpan | Halaman berhenti di "Satu obrolan, empat urusan beres." Setelah disimpan muncul "Untung hari ini Rp 70.000, Kak." | | |
| 3 | Tekan **Coba BANTUIN**, lalu **Langsung coba Catetin** | Halaman terbuka dari atas | | |
| 4 | Ketuk kolom chat | Layar tidak membesar sendiri. Kolom tetap terlihat di atas papan ketik | | |
| 5 | Ketuk contoh "tadi jual 20 es teh…", kirim, simpan | "Beres! Sudah kucatat." | | |
| 6 | Tekan ikon mikrofon, ucapkan "jual lima es teh lima ribuan" | HP meminta izin, lalu teksnya muncul di kolom. Bila ikonnya tidak ada, tulis versi browsernya | | |
| 7 | Ramein: **Pakai contoh**, **Bikin konten**, lalu **Salin** pada teks WhatsApp | Tempel di WhatsApp: isinya sama persis, termasuk emoji dan baris baru | | |
| 8 | Pengaturan: **Ekspor cadangan** | Berkas tersimpan dan bisa ditemukan di HP | | |
| 9 | Pengaturan: **Impor cadangan**, pilih berkas tadi, **Ganti data** | "Data dari cadangan sudah dipulihkan." Catatan tetap sama | | |
| 10 | Pasang ke layar utama. Android: menu ⋮, **Instal aplikasi**. iPhone: tombol Bagikan (kadang di dalam menu ⋯), **Tambah ke Layar Utama** | Ikon Cilin muncul. Saat dibuka tidak ada bilah alamat, dan isi tidak tertutup poni atau garis bawah layar | | |
| 11 | Nyalakan mode pesawat, buka dari ikon tadi | Semua halaman terbuka, catat manual bisa disimpan, dan tampil "Lagi tidak ada internet." | | |
| 12 | Tekan atau geser Kembali beberapa kali | Kembali ke halaman sebelumnya, bukan keluar tiba-tiba | | |
| 13 | Besarkan ukuran huruf di setelan HP sampai maksimal | Tidak ada tulisan terpotong atau tombol bertumpuk | | |
| 14 | Aktifkan pengurangan gerak di setelan HP, buka landing | Warungnya gambar diam tanpa tombol jeda, gerobak diam, semua langkah langsung tampil | | |
| 15 | Biarkan bagian atas landing terbuka 1 menit, lalu gulir naik turun beberapa kali dan tekan tombol jeda | Gulir tetap mulus, HP tidak terasa panas, warungnya berhenti saat dijeda. Catat bila warungnya kembali menjadi gambar diam sendiri | | |

Perangkat Android: ______ versi Chrome: ______ · iPhone: ______ versi iOS: ______ · Tanggal dan penguji: ______

## Pembaca layar

Mulai dari satu. **TalkBack** paling dekat dengan pengguna BANTUIN.

| Alat | Menyalakan |
| --- | --- |
| TalkBack (Android) | Setelan, Aksesibilitas, TalkBack |
| VoiceOver (iPhone) | Pengaturan, Aksesibilitas, VoiceOver |
| NVDA (Windows, gratis) | Pasang dari nvaccess.org, lalu Ctrl+Alt+N |

| # | Langkah | Yang seharusnya terdengar | Hasil |
| --- | --- | --- | --- |
| 1 | Buka landing, pindah antar judul, lalu telusuri bagian atasnya satu per satu | "Teman cerdik untuk usaha kecilmu." lebih dulu. Setelah tombol dan catatan kecil terdengar gambar "Warung Bu Rina di Jalan Cilin…", lalu tombol "Hentikan gerakan warung". Gerobak dan pemandangan lain tidak dibacakan | |
| 2 | Aktifkan **Coba BANTUIN** | "Halo Kak, aku Cilin!" | |
| 3 | Pindah ke Ramein lewat navigasi bawah | "Bikin draf promosi", bukan nama tombol yang baru ditekan | |
| 4 | Ramein: tekan **Bikin konten** tanpa mengisi | "Nama produk belum diisi" atau "Harga belum diisi" | |
| 5 | Catetin: kirim kalimat contoh | "Sebentar ya Kak…", lalu lembar "Aku catat begini, benar Kak?" | |
| 6 | Tutup lembar itu | Kembali ke kolom ketik | |
| 7 | Catetin: tekan tab **Riwayat** | "Riwayat transaksi" | |
| 8 | Cekin: jawab semua pertanyaan | Tiap pertanyaan dibacakan sendiri. Di akhir terdengar "Kondisi usaha Kakak" | |
| 9 | Catetin, Laporan: buka **Lihat tabel** di bawah grafik | Tanggal dan angka terbaca berurutan | |

Bila ada langkah yang sunyi, atau pembaca layar melompat ke tempat yang salah, catat halamannya dan tombol terakhir yang ditekan.

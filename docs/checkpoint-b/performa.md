# Performa mobile dan penelusuran regresi

[Ringkasan B](README.md) · [Seluruh pengukuran B](lighthouse.csv) · [Riwayat A](../checkpoint-a/lighthouse.csv)

## Perbandingan yang setara

Pengukuran utama memakai hasil build produksi pada `http://localhost:4320`, Express mode demo, kebijakan keamanan dan registrasi service worker yang sama. `/app` adalah sapaan pertama pada profil baru. Tiap versi diuji tiga kali per rute, bergantian antara aplikasi dan landing. Angka tabel adalah median per metrik. LCP simulasi dipakai untuk skor. LCP teramati berasal dari trace lokal sebelum simulasi.

| Rute dan versi | Performa | Aksesibilitas | LCP simulasi | LCP teramati | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/app` awal | 98 | 100 | 1.067 ms | 1.078 ms | 150 ms | 0 |
| `/app` akhir | 97 | 100 | 1.064 ms | 1.040 ms | 199 ms | 0,000964 |
| `/` awal | 95 | 100 | 1.065 ms | 1.301 ms | 254 ms | 0,000362 |
| `/` akhir | 99 | 100 | 1.063 ms | 1.009 ms | 89 ms | 0,000362 |

**Hasil utama.** Landing melewati baseline. Aplikasi memenuhi target 90 tetapi median performa tertinggal satu poin. Skor tiga putaran `/app` berubah dari 98, 97, 99 menjadi 97, 96, 97. Penyumbang selisih skor adalah TBT yang naik 49 ms dan Speed Index yang naik dari 2.206 ke 2.748 ms. Skor FCP dan LCP tetap penuh. Lighthouse mengaitkan pergeseran kecil dengan paragraf sapaan `.kepala-modul-lede` saat font web dimuat. Tidak ditemukan pergeseran dari bilah navigasi. Di landing, satu putaran akhir mencatat reflow sekitar 104 ms saat header membaca posisi gulir. Skor landing bervariasi dari 93 sampai 99.

**Pemeriksaan ulang.** Tiga pasang uji `ulang-awal` dan `ulang-final` dijalankan bergantian pada Express produksi yang sama konfigurasinya. Snapshot awal disajikan di 4326, hasil akhir di 4320. Median performa 98 → 96, TBT 155 → 202 ms dan LCP simulasi 1.065 → 1.062 ms. Dalam laporan tugas panjang, ada tugas sekitar 100 ms yang tercatat sebelum FCP pada versi awal dan ada tugas sekitar 100 ms dari berkas JS utama setelah FCP pada hasil akhir. Tugas 100 ms setelah FCP dapat menyumbang sekitar 50 ms TBT. Trace belum membuktikan kedua tugas itu identik atau bahwa selisih tersebut datang dari indikator. Pada seluruh pengukuran awal dan akhir aplikasi tidak ada peristiwa `Animation` selama pemuatan.

**Tindak lanjut.** Jika selisih dapat diulang pada Android fisik, profilkan tugas awal yang menjalankan modul JS, tata letak setelah font tersedia dan waktu munculnya ilustrasi sapaan. Bandingkan satu perubahan per eksperimen, misalnya menyelaraskan metrik font cadangan atau menunda pekerjaan di luar layar pertama. Uji ulang dengan urutan awal dan akhir berselang, profil browser baru dan perangkat yang sama. Jaga agar keterbacaan dan interaksi pertama tetap baik.

## Mengapa prototipe A lebih lambat

Pada [pengujian A](../checkpoint-a/lighthouse.csv), sapaan build utama meraih 100 dan LCP 1,06 detik. Kontrol server pratinjau meraih 89 dan 2,89 detik. Prototipe akhir pada pratinjau meraih 86 dan 3,27 detik. Perbandingan 100 → 86 mencampur perubahan lingkungan dengan perubahan UI. Server utama menggunakan middleware dan registrasi service worker, sedangkan pratinjau menyajikan dokumen tanpa skrip registrasi. Selisih yang lebih sebanding untuk menilai tambahan prototipe adalah 89 → 86, sekitar 380 ms pada LCP simulasi.

Untuk memisahkan pengaruhnya, satu Express lokal di port 4325 menyajikan snapshot awal yang sama dengan lima variasi HTML. Masing-masing diukur dua kali. Tidak ada klik selama pemuatan.

| Variasi `profil-` dalam CSV | Perubahan dokumen | Skor | LCP simulasi dalam ms |
| --- | --- | --- | --- |
| asli | HTML build awal dengan registrasi service worker | 88 / 94 | 2945 / 1058 |
| kosong | Skrip pengganti tanpa registrasi | 88 / 88 | 2928 / 2928 |
| kontrol | Tanpa skrip registrasi | 89 / 85 | 2922 / 3167 |
| proto | Kontrol ditambah `nav.css` dan `nav.js` dari A | 86 / 89 | 3167 / 2931 |
| diam | Berkas prototipe tetap dimuat, kelas `sebelum` mematikan tampilan usulan | 74 / 89 | 1060 / 2928 |

- Lighthouse menandai `nav.css` sebagai sumber penghambat render dengan estimasi 304 ms pada kedua pengukuran prototipe. Estimasi ini tidak dapat dijumlahkan begitu saja dengan waktu unduhan lain. Evaluasi modul `nav.js` di trace memakan 0,38 dan 1,84 ms.
- Kedua trace prototipe tidak memuat peristiwa `Animation`. Skor dan LCP simulasi juga bervariasi pada kontrol tanpa navigasi baru. Bukti ini mendukung penghapusan permintaan tambahan. Besar kontribusi tepat dari masing-masing faktor belum bisa dipisahkan dari variasi simulasi dan beban mesin.
- Versi B menyatukan indikator ke CSS yang sudah dimuat serta memakai `NavLink` dan elemen semu pada daftar. Tidak ada berkas navigasi tambahan, dependensi baru, pengukuran posisi saat berpindah tab atau loop JavaScript untuk animasi.

## Profil saat integrasi

Versi antara (`calon-app`) memperoleh median 95 dengan LCP 1066 ms dan TBT 243 ms. Pada dua dari tiga trace, `forced-reflow-insight` menunjuk ke pembacaan `innerHeight` di fungsi `ukur` ketika `Shell` baru terpasang. Pada build `index-CMQSsyGm.js` lokasinya baris 11 kolom 94939 dengan durasi 101,1 dan 63,2 ms. Baseline tidak menunjukkan pembacaan tersebut.

Sebelum koreksi, tiga pasang uji tambahan bergantian antara snapshot awal port 4326 dan calon B port 4320 memperlihatkan median skor 99 untuk keduanya. Pembacaan tadi tetap memicu satu reflow 45,7 ms. Semua hasil disertakan sebagai `pasang-awal` dan `pasang-calon`. Hasil ini memperlihatkan variasi antarputaran dan alasan memperbaiki pemicu reflow meski ada putaran yang cepat.

Versi akhir membaca ukuran pertama melalui `ResizeObserver` setelah browser menata navigasi. Perubahan tinggi layar tetap dipantau lewat `visualViewport`. Saat mengetik, posisi kolom diperiksa setelah perubahan ukuran dan hanya dikoreksi jika tertutup. Tidak ada reflow paksa yang tercatat pada tiga pengukuran akhir `/app` maupun tiga pengulangan akhir.

## Ukuran berkas dan interaksi

| Aset awal | Sebelum | Akhir | Selisih |
| --- | ---: | ---: | ---: |
| JS `index` | 372.268 B | 373.498 B | +1.230 B |
| CSS `index` | 34.193 B | 36.859 B | +2.666 B |
| Gabungan setelah gzip lokal | 121.458 B | 122.637 B | +1.179 B |

Ukuran gzip dihitung ulang dari berkas hasil build dengan `node:zlib.gzipSync` dan opsi bawaan untuk kedua versi. Jumlah permintaan pada uji utama tetap 40 di aplikasi dan 45 di landing. Total transfer pada CSV ikut dipengaruhi aktivitas cache dan aset yang sempat dimuat dalam jendela pengukuran.

Pada [pengamatan klik](navigasi.csv), Chromium mencatat durasi melalui Event Timing dengan ambang 16 ms. Perangkat dan beban browser memengaruhi hasil ini. Pengamatan lokal tidak cukup untuk menyatakan INP persentil ke-75 pengguna sesungguhnya.

## Reproduksi

Windows 11, AMD Ryzen 7 8845HS, HeadlessChrome 159, Lighthouse 13.9.1, profil mobile 412 × 823 dengan DPR 1,75. Simulasi memakai RTT 150 ms, throughput 1638,4 kbps dan perlambatan CPU 4×. Jalankan perintah ini pada hasil build yang sedang diuji. Ganti alamat menjadi `http://localhost:4320/` untuk landing. Berikan nama keluaran unik tiap putaran agar trace tetap terpisah.

```sh
npx --yes lighthouse@13.9.1 http://localhost:4320/app --only-categories=performance,accessibility --chrome-flags="--headless --disable-extensions" --save-assets --output=json --output-path="./hasil-app-1.json" --quiet
```

CSV menyimpan semua nilai utama dan ringkasan trace. Kolom kosong berarti pengukuran tersebut tidak berlaku, misalnya `nav.css` terpisah pada build produksi. Port 4325 dan 4326 hanya dipakai selama eksperimen.

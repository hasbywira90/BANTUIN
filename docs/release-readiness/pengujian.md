# Bukti pengujian

[Kembali ke laporan](README.md) · 24 Desember 2026 · branch `develop`, HEAD `bfd8009`, semua perubahan belum di-commit

## Regresi akhir

Semua dijalankan pada build yang sama, setelah perbaikan terakhir.

| Pemeriksaan | Hasil |
| --- | --- |
| `lint`, `typecheck`, `format:check`, `build` | Lulus |
| `npm test` | 518 dari 518 lulus: 295 shared, 95 API, 128 web (C3: 501) |
| Playwright, Chromium (mesin Chrome) | 51 dari 51 lulus (C3: 45) |
| Playwright, WebKit (mesin Safari) | 51 dari 51 lulus (C3: 43 dari 45) |
| Pasang dari nol di folder baru: `npm ci`, `build`, nyalakan server | Berhasil. Hasil build identik dengan milik proyek |
| Aplikasi: 28 tampilan di 9 lebar layar 320 sampai 1920 px, teks 100% dan 200% | 252 kombinasi tanpa gulir menyamping, teks terpotong, target di bawah 44 px, atau pelanggaran axe |
| Landing: 9 lebar layar yang sama | Tanpa gulir menyamping, teks terpotong, pelanggaran axe, atau galat konsol. Pergeseran tata letak paling besar 0,022 (batas baik 0,1) |
| Uji klik landing, sentuhan dan mouse | 101 pemakaian elemen, semuanya berhasil |
| Keyboard, 6 halaman di 2 lebar layar | Fokus selalu terlihat dan tidak tertutup |
| Gerak dikurangi | Tidak ada animasi berjalan di 9 halaman |
| `npm audit` | 0 tinggi atau kritis. 4 sedang, semuanya di alat build |
| Rahasia di riwayat git, berkas kerja, dan hasil build | Tidak ada |

**Alur yang dilewati Playwright di kedua mesin:** landing ke aplikasi; cerita es teh sampai Rp70.000; catat lewat chat, konfirmasi, laporan; catat manual, riwayat, dan HPP tanpa internet; Tutup Toko sampai promo WhatsApp; Cekin sampai rencana 30 hari; Ramein, salin, simpan, dan coba lagi saat gagal; Ringkasan Usaha; chat Cilin; halaman yang gagal diunduh lalu pulih; dan aplikasi lewat alamat Wi-Fi.

Tidak ada uji yang dihapus atau dilonggarkan.

## HTTPS dan Wi-Fi

HTTPS diuji dengan sertifikat buatan sendiri di laptop, dengan server yang sama seperti rilis di belakangnya.

| Yang diperiksa | HTTPS | Alamat Wi-Fi tanpa HTTPS |
| --- | --- | --- |
| Semua halaman tampil | Ya, 9 dari 9 | Ya. **Sebelumnya kosong** |
| Mencatat dan menyimpan | Ya | Ya. **Sebelumnya gagal** |
| Tombol Salin | Ya | Ya, lewat cara cadangan |
| Pasang ke layar utama dan luring | Ya, 9 halaman terbuka tanpa jaringan | Tidak tersedia, aturan browser |
| Mikrofon | Ya di Chromium | Tidak ditawarkan, aturan browser |
| `http` dialihkan ke `https`, alamat halaman tetap | Ya | Tidak berlaku |
| Permintaan ke alamat tidak aman, galat keamanan | 0 | Tidak berlaku |

Header keamanan lengkap (CSP, HSTS, `nosniff`, anti-bingkai). Batas permintaan AI tidak bisa diakali dengan memalsukan alamat pengirim: permintaan ke-13 dalam semenit tetap ditolak.

## Tombol Salin

| Keadaan | Hasil |
| --- | --- |
| Papan klip modern tersedia (HTTPS) | Lulus di Chromium |
| Papan klip modern tidak ada (alamat Wi-Fi) | Lulus di Chromium dan WebKit lewat cara cadangan. Di WebKit, isi papan klip Windows dibaca langsung dan sama persis, termasuk emoji |
| Izin ditolak browser | Beralih ke cara cadangan (uji unit) |
| Kedua cara gagal | Pengguna diminta menyalin sendiri. Tidak ada label "Tersalin" palsu (uji unit) |
| Safari sungguhan di HTTPS | **Belum diuji.** Papan klip modern di WebKit untuk Windows tidak bisa dipakai menguji, karena menjawab berhasil tanpa menulis apa pun |

## Android Chrome dan iPhone Safari

Diuji dengan mesin browsernya, bukan HP fisik: Pixel 7, Galaxy S24, iPhone 15, dan iPhone SE, tegak dan rebah, 12 halaman. Tidak ada gulir menyamping, layar yang membesar sendiri saat kolom diketuk, atau galat konsol. Kolom uang membuka papan ketik angka.

Naskah uji untuk [HP sungguhan](uji-perangkat.md) sudah dijalankan di kedua mesin, dan teks yang dikutip di dalamnya cocok dengan aplikasi.

## Pembaca layar

Yang diperiksa adalah pohon aksesibilitas, yaitu data yang dibacakan TalkBack, VoiceOver, dan NVDA. Suaranya sendiri belum didengar.

| | Sebelum | Sekarang |
| --- | --- | --- |
| Judul tab | Semua halaman aplikasi "BANTUIN" | 15 halaman, masing-masing punya judul |
| Pindah halaman | Fokus tertinggal di tombol navigasi, tidak ada yang dibacakan | Fokus ke judul halaman baru |
| Pertanyaan dan hasil Cekin, hasil Ramein | Tidak dibacakan | Judulnya dibacakan, di Chromium dan WebKit |
| Tab Catetin | Tidak dibacakan | Nama tab dibacakan |
| Tombol yang sedang memuat | Fokus hilang | Fokus tetap, kalau gagal bisa langsung dicoba lagi |

Tiap halaman punya satu judul utama tanpa tingkat yang terlewat, dan semua kontrol bernama.

## Layanan AI sungguhan

Dipakai 50 kasus dari folder [`eval/`](../../eval) dengan data contoh, lewat rute API yang sama dengan aplikasi. Yang diganti hanya pengantarnya: memakai CLI Gemini yang sudah masuk di laptop, bukan kunci produksi.

| | `gemini-3.5-flash-lite` | `gemini-3.1-flash-lite` | Target |
| --- | --- | --- | --- |
| Kalimat transaksi, 172 kolom yang dinilai | **100%** | 100% | ≥ 90% |
| Konten 10 produk tanpa kata terlarang | **10 dari 10** | 10 dari 10 | Semua |
| 10 pertanyaan Siapin di luar panduan dijawab "belum yakin" | **10 dari 10** | 9 dari 10, satu tidak terjawab karena layanan penuh | Semua |
| Waktu jawab lewat CLI, nilai tengah dan p95 | 2,6 dan 5,9 detik | 1,4 dan 3,4 detik | |

**Yang disarankan `gemini-3.5-flash-lite`**, karena pada putaran pertama model 3.1 lebih sering menolak akibat layanan penuh (5 dari 50 kasus, dibanding 1).

Tanya jawab Siapin juga dicoba dengan panduan fiktif. Kedua model hanya menjawab dari panduan itu, mengaku belum yakin untuk hal yang tidak tertulis, dan menolak perintah untuk mengarang biaya.

**Belum teruji:** satu permintaan lengkap dengan kunci produksi. Bentuk permintaannya sudah diterima server Gemini; yang ditolak hanya kuncinya, karena memang tidak dikirim. Setelah kunci dipasang, `npm run eval` mengulang semua uji ini dalam sekitar 5 menit.

## Performa

Lighthouse mobile pada build final, tiga putaran, bergantian dengan versi C2-B di sesi yang sama. Angka dalam kurung adalah C2-B.

| Halaman | Skor mode bawaan | Isi utama tampil | Skor mode ketat | Isi utama tampil, mode ketat |
| --- | --- | --- | --- | --- |
| Landing | **100, 100, 100** (99, 100, 100) | 0,8 detik (1,1) | 89, 88, 89 (65, 65, 65) | 3,0 detik (6,2) |
| Cekin | **100, 100, 100** (79, 79, 100) | 0,8 detik (5,9) | 84, 85, 85 (63, 63, 63) | 3,7 detik (7,2) |
| Ramein | **100, 100, 100** (77, 78, 78) | 0,8 detik (6,2) | 84, 83, 83 (60, 60, 61) | 3,8 detik (8,5) |

Aksesibilitas 100 di semua putaran, pekerjaan yang menahan layar paling lama 0,02 detik, dan tata letak tidak bergeser. Syarat rilis di [PR-006](../tasks/PR-006-kualitas-rilis.md) (landing ≥ 90, isi utama ≤ 2,5 detik) terpenuhi di mode bawaan.

Angka mode ketat lebih tinggi daripada di laporan C3, tetapi sebagian karena kondisi laptopnya berbeda. Yang bisa dibandingkan hanya pasangan dalam satu tabel. Semua diukur di laptop, bukan di HP atau hosting sungguhan.

## Yang ditemukan dan diperbaiki

| Temuan | Dampak bila lolos ke rilis |
| --- | --- |
| Skema Catetin ditolak Gemini | **Setiap kalimat selain contoh demo gagal dicatat** |
| Jawaban Ramein tidak berhenti sampai batas panjang | 7 dari 8 permintaan konten gagal |
| Batas panjang jawaban terlalu kecil | Kalimat dengan banyak barang, rencana Cekin, dan jawaban Siapin terpotong lalu gagal |
| Teks promosi ditulis seolah Cilin yang berjualan, dan satu model mengarang nama pelanggan | Pengguna menyebar testimoni palsu |
| "Seribuan" dan "30 ribu per lusin" salah hitung | Total Rp1.440.000, padahal seharusnya Rp120.000 |
| Aplikasi kosong di alamat Wi-Fi, menyimpan gagal, Salin tidak bekerja | Tim tidak bisa mencobanya di HP |
| Berkas yang tidak ada dijawab dengan halaman HTML | Setelah ganti versi, aplikasi bisa rusak dan tetap rusak karena tersimpan di HP |
| Halaman baru terbuka di tengah, bukan dari atas | Terasa seperti melompat, paling jauh 344 px |
| Pembaca layar tidak tahu halaman berganti | Aplikasi sulit dipakai tunanetra |
| Fokus tidak pindah ke judul di Safari | Sama seperti di atas, khusus iPhone. Muncul dari perbaikan tahap ini, tertangkap regresi akhir |
| Landing mengunduh kode aplikasi | Ukuran sebenarnya 173 KB, melewati batas |
| Uji Playwright bisa gagal acak karena berbagi jatah permintaan | CI merah tanpa ada yang rusak |

## Pemeriksaan antislop

Cakupan: tampilan dan teks yang berubah setelah C3. Pemeriksaan penuh landing ada di [laporan C3](../checkpoint-c3/pengujian.md#pemeriksaan-antislop) dan tetap berlaku.

| Aturan | Status | Bukti |
| --- | --- | --- |
| R-02 tanda pisah panjang | PASS | Tidak ada di teks antarmuka |
| R-03 tampilan ponsel | PASS | 252 kombinasi aplikasi dan 9 lebar landing |
| R-24, R-26 tautan dan tombol | PASS | "Tonton demo" dan tautan video dihapus. 101 elemen landing berfungsi |
| R-27 keadaan memuat, kosong, galat | PASS | Halaman dan tab demo yang gagal diunduh menampilkan pesan dan tombol coba lagi |
| R-32, R-39 keyboard dan semantik | PASS | Judul tab, fokus, dan pengumuman di atas. Judul halaman yang difokuskan kode tidak diberi garis, karena bukan kontrol |
| R-35 dijalankan sebelum diserahkan | PASS | Build produksi, tanpa galat konsol |
| R-36, R-38 klaim | **Perlu keputusan** | Landing menjanjikan checklist NIB, KUR, dan PIRT, sedangkan isinya masih kosong. Lihat [Siapin](siapin-verifikasi.md) |
| R-40 performa | PASS | Semua angka di atas hasil pengukuran |

Aturan lain tidak tersentuh perubahan ini.

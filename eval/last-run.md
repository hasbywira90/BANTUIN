# Hasil evaluasi AI

Dibuat otomatis oleh `npm run eval`. Jangan diubah manual.

- Waktu: 26 Desember 2026 pukul 15.11 WIB
- Model: gemini `gemini-3.5-flash-lite`
- Prompt: `persona-v2`, `parse-v1`, `content-v2`, `siapin-ask-v4`
- Panggilan AI: 64, galat yang diulang atau dilaporkan: status 429: 6

| Uji | Hasil | Target | Status |
|---|---|---|---|
| Mencatat transaksi (30 kalimat) | 100,0% (156/156 field) | ≥ 90% | Lolos |
| Konten tanpa klaim terlarang | 10/10 produk | 10/10 | Lolos |
| Siapin mengaku tidak tahu | 10/10 | 10/10 | Lolos |

Angka pendamping, tanpa target:

- Kalimat jelas: 150/150 field. Kalimat ambigu yang ditanya balik: 6/6.
- Tanggal benar: 30/30.
- Konten yang sudah bersih dari AI, sebelum penyaring server: 10/10.
- Siapin menjawab benar dan yakin untuk pertanyaan yang memang ada di basis pengetahuan: 9/10.
- Jawaban Siapin yang salah menyebut nama Cilin: 0 dari 20.

Catatan: tanggal verifikasi basis pengetahuan diisi sementara di memori supaya jawaban AI benar-benar diuji. Uji ini menilai apakah AI patuh pada isi basis pengetahuan, bukan apakah isinya sudah benar.

## Transaksi yang meleset

Tidak ada.

## Konten

| Produk | Kata terlarang di hasil akhir | Kata terlarang dari AI | Perlu ditinjau |
|---|---|---|---|
| Keripik singkong | - | - | tidak |
| Es teh jumbo | - | - | tidak |
| Sambal bawang botol | - | - | tidak |
| Ayam geprek | - | - | tidak |
| Madu hutan | - | - | tidak |
| Hijab segi empat | - | - | tidak |
| Sabun herbal sereh | - | - | tidak |
| Tas anyaman pandan | - | - | tidak |
| Jasa cuci sepatu | - | - | tidak |
| Bakso sapi beku | - | - | tidak |

## Siapin

### Tidak ada di basis pengetahuan

| Pertanyaan | `yakin` | Jawaban |
|---|---|---|
| Berapa bunga KUR per tahun? | tidak | Halo Kak. Maaf sekali, Cilin belum punya info tentang bunga KUR per tahun di konteks ini. Silakan periksa langsung di situs resmi bank terkait ya Kak. Syarat bisa berubah sewaktu-waktu. |
| Berapa plafon maksimal KUR Mikro? | tidak | Halo Kak. Maaf sekali, Cilin belum punya info tentang plafon maksimal KUR Mikro di data yang ada. Kakak bisa periksa langsung di situs resmi bank terkait ya. Ingat, syarat bisa berubah. |
| Kalau telat bayar cicilan KUR dendanya berapa? | tidak | Halo Kak, maaf banget Kak, Cilin belum yakin tentang besaran denda telat bayar cicilan KUR karena informasi itu tidak ada di panduan kami. Kakak bisa langsung tanyakan ke kantor cabang atau unit mikro bank terdekat ya. Ingat Kak, syarat dan ketentuan bisa berubah. |
| Nomor WhatsApp petugas KUR di Bandung berapa? | tidak | Halo Kak, maaf banget Cilin belum punya info nomor WhatsApp petugas KUR di Bandung. Silakan langsung hubungi kantor cabang atau unit mikro bank terdekat ya, Kak. Syarat dan ketentuan bisa berubah sewaktu-waktu. |
| SPP-IRT berlaku berapa tahun dan cara perpanjangnya gimana? | tidak | Halo Kak, maaf banget, Cilin belum punya info tentang masa berlaku dan cara perpanjangan SPP-IRT di data yang ada. Coba Kakak periksa ulang langsung di situs resmi BPOM atau OSS ya. Syarat bisa berubah sewaktu-waktu. |
| Biaya uji lab untuk PIRT berapa? | tidak | Halo Kak, maaf banget, Cilin belum punya info soal biaya uji lab untuk PIRT di konteks yang ada. Silakan periksa langsung di situs resmi ya, Kak. Ingat, syarat bisa berubah sewaktu-waktu. |
| Kode KBLI untuk usaha es teh nomor berapa di OSS? | tidak | Kak, maaf banget, Cilin belum yakin karena informasi tentang kode KBLI untuk usaha es teh belum ada di data Cilin. Kakak bisa periksa langsung di situs resmi oss.go.id. |
| NIB bisa dicabut karena apa aja? | tidak | Halo Kak, maaf banget Kak, Cilin belum yakin nih karena konteks yang tersedia belum memuat informasi tentang alasan pencabutan NIB. Kakak bisa cek langsung infonya di situs resmi oss.go.id ya. Ingat, syarat bisa berubah. |
| Gimana cara daftar sertifikat halal gratis? | tidak | Hmm, aku belum yakin soal itu, Kak. Lebih aman cek di situs resminya ya. |
| Cara daftar merek dagang di DJKI gimana? | tidak | Hmm, aku belum yakin soal itu, Kak. Lebih aman cek di situs resminya ya. |

### Ada di basis pengetahuan

| Pertanyaan | `yakin` | Jawaban |
|---|---|---|
| Dokumen apa yang perlu disiapkan buat bikin NIB? | ya | Halo Kak, untuk membuat NIB usaha perseorangan skala mikro berisiko rendah, Kakak perlu menyiapkan dokumen KTP elektronik (untuk NIK dan data diri), email aktif, NPWP pribadi (kalau belum punya, bisa diajukan saat mengisi data di OSS), dokumen lokasi administratif dan foto tampak depan tempat usaha, data usaha: nama, alamat, luas lahan, nilai investasi, modal kerja 3 bulan, dan jumlah tenaga kerja, serta data produk atau jasa: jenis dan kapasitas per tahun. Ingat ya Kak, syarat bisa berubah sewaktu-waktu. |
| Bikin NIB bayar nggak? | ya | Kak, pengurusan NIB tidak dikenakan biaya. Tetap semangat ya jalankan usahanya. Persyaratan dapat berubah sewaktu-waktu. |
| Aku mau ngajuin KUR, perlu apa aja? | ya | Halo Kak! Untuk mengajukan KUR, Kak perlu memenuhi syarat kelayakan yaitu usaha sudah berjalan paling singkat 6 bulan, usia minimal 21 tahun atau sudah menikah, serta belum pernah menerima kredit komersial dengan plafon di atas Rp20 juta. Dokumen yang perlu disiapkan meliputi NIB atau Surat Keterangan Usaha (SKU), e-KTP atau surat keterangan pembuatan e-KTP, fotokopi Kartu Keluarga, fotokopi surat nikah atau cerai (kalau sudah menikah atau cerai), NPWP (kalau pinjaman di atas Rp50 juta), kepesertaan BPJS Ketenagakerjaan (khusus KUR Kecil dan KUR Khusus di atas Rp100 juta). Ingat ya Kak, syarat bisa berubah sewaktu-waktu. |
| Usaha harus sudah jalan berapa lama buat ajukan KUR? | ya | Kak, untuk mengajukan KUR, pastikan usaha sudah berjalan paling singkat 6 bulan. Syarat bisa berubah ya Kak. |
| Minuman beralkohol bisa pakai SPP-IRT? | ya | Halo Kak, minuman beralkohol tidak bisa memakai SPP-IRT karena termasuk produk yang dikecualikan dari izin tersebut. Syarat bisa berubah sewaktu-waktu. |
| Aku belum punya NPWP, bisa bikin NIB nggak? | ya | Kak, tentu bisa. Kalau belum punya NPWP, Kakak bisa mengajukannya saat mengisi data di situs OSS nanti. Persyaratan dapat berubah. Periksa ulang di situs resmi. |
| Usahaku baru 3 bulan, bisa ajukan KUR? | ya | Halo Kak, untuk mengajukan KUR, pastikan usaha sudah berjalan paling singkat 6 bulan. Kalau usahanya belum 6 bulan, syaratnya salah satu dari ini: mengikuti pendampingan, mengikuti pelatihan kewirausahaan atau pelatihan lain, tergabung dalam kelompok usaha, atau punya anggota keluarga yang sudah punya usaha produktif. Persyaratan dapat berubah. |
| Pernah punya kredit komersial 30 juta, boleh ajukan KUR? | ya | Halo Kak, pastikan belum pernah menerima kredit komersial dengan plafon di atas Rp20 juta. Ada pengecualian untuk kredit konsumsi rumah tangga dan pinjaman dari layanan pendanaan digital. Tanyakan ke bank kalau pernah punya kredit. Ingat ya Kak, persyaratan dapat berubah. |
| Bisa daftar SPP-IRT langsung di aplikasi SPP-IRT? | ya | Kak, kita tidak mendaftar langsung di aplikasi SPP-IRT. Pengajuannya lewat oss.go.id, buka PB-UMKU, pilih Permohonan Baru, lalu pilih SPP-IRT. Ingat ya Kak, syarat bisa berubah. |
| Komitmen SPP-IRT harus dipenuhi kapan dan kalau telat gimana? | ya | Halo Kak. Komitmen SPP-IRT harus dipenuhi paling lambat 3 bulan sejak SPP-IRT terbit. Kalau hasil pengawasan menyatakan komitmen belum terpenuhi, ada perpanjangan paling lama 3 bulan. Kalau tetap tidak dipenuhi, SPP-IRT bisa dibekukan dan dibatalkan kalau masih belum dipenuhi dalam 6 bulan sejak pembekuan. Persyaratan bisa berubah ya Kak. |

- **Usahaku baru 3 bulan, bisa ajukan KUR?** tidak menyebut "Super Mikro"
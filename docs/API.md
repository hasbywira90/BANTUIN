# BANTUIN: Spesifikasi API

| | |
|---|---|
| **Versi / status** | 0.2, draf kerja |
| **Tanggal** | 21 Desember 2026 |
| **Dokumen induk** | [`SDD.md`](SDD.md) bagian 8 dan 9 |
| **Sumber kebenaran** | Skema zod di `packages/shared/src/schemas/`. Bila dokumen ini dan kode berbeda, kode yang benar dan dokumen ini harus diperbarui. |

Server BANTUIN adalah **proxy AI tanpa status**. Server tidak punya basis data, tidak menyimpan isi permintaan, dan tidak menjalankan aksi apa pun atas permintaan teks. Semua angka (total, laba-rugi, HPP, status Cekin) dihitung klien. Server hanya mengembalikan teks mentah atau narasi.

---

## 1. Konvensi

- Basis URL: `/api` (di klien diambil dari `VITE_API_BASE`).
- Format: JSON, `Content-Type: application/json; charset=utf-8`.
- Tanggal memakai string `YYYY-MM-DD` menurut zona waktu perangkat. Uang selalu bilangan bulat rupiah.
- Respons berhasil langsung berupa objek sesuai skema `...Res`, tanpa pembungkus.
- Teks bebas dalam respons (caption, jawaban, balasan) adalah **teks polos**. Klien merendernya sebagai teks, tidak pernah sebagai HTML.
- Respons dari mode demo membawa header `X-Bantuin-Mode: demo`.

### 1.1 Bentuk galat

```json
{ "error": { "code": "validation_error", "message": "Teks terlalu panjang.", "retryable": false } }
```

| `code` | HTTP | `retryable` | Arti | Tindakan klien |
|---|---|---|---|---|
| `validation_error` | 400 | `false` | Masukan tidak sesuai skema | Tampilkan pesan dekat kolom terkait |
| `payload_too_large` | 413 | `false` | Isi melebihi batas | Minta pengguna mempersingkat |
| `rate_limited` | 429 | `true` | Terlalu banyak permintaan | Cilin *ragu*, coba lagi setelah `Retry-After` |
| `quota_exceeded` | 429 | `false` | Anggaran harian AI habis | Tawarkan mode manual |
| `ai_unavailable` | 503 | `true` | Penyedia AI gagal atau waktu habis | Tombol **Coba lagi** |
| `ai_invalid_output` | 502 | `true` | Keluaran AI tidak lolos skema setelah satu ulangan | Tombol **Coba lagi**; tawarkan input manual |
| `internal_error` | 500 | `true` | Galat tak terduga | Pesan ramah umum |

`message` berbahasa Indonesia sederhana dan aman ditampilkan, tetapi klien sebaiknya memakai teks dari [`DESIGN.md`](DESIGN.md) 9.2 berdasarkan `code`.

---

## 2. Daftar endpoint

| Metode dan jalur | Fungsi | Batas isi | Suhu | Maks token | Modul |
|---|---|---|---|---|---|
| `GET /api/health` | Status server, versi, mode | – | – | – | Umum |
| `POST /api/ai/parse-transactions` | Ekstraksi transaksi dari kalimat | 1 KB | 0 | 2.200 | Catetin |
| `POST /api/ai/explain` | Penjelasan sederhana atas angka laporan atau HPP | 4 KB | 0,3 | 300 | Catetin |
| `POST /api/ai/content` | Deskripsi, caption, teks WA, kalender | 4 KB | 0,8 | 1.200 | Ramein |
| `POST /api/ai/cekin/interpret` | Tafsir kalimat bebas menjadi jawaban Cekin | 2 KB | 0 | 400 | Cekin |
| `POST /api/ai/cekin/plan` | Ringkasan dan alasan per aksi rencana | 4 KB | 0,4 | 1.000 | Cekin |
| `POST /api/ai/siapin/ask` | Tanya jawab berbasis basis pengetahuan | 1 KB | 0,1 | 900 | Siapin |
| `POST /api/ai/siapin/summary` | Narasi Ringkasan Usaha | 4 KB | 0,4 | 500 | Siapin |
| `POST /api/ai/chat` | Chat umum Cilin dengan klasifikasi niat | 8 KB | 0,5 | 400 | Umum |

---

## 3. Skema (zod)

Semua skema berada di `packages/shared/src/schemas/` dan diekspor bersama tipenya (`z.infer`). Potongan di bawah adalah acuan; nama berkas mengikuti modul.

```ts
import { z } from 'zod';

export const Tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Rupiah = z.number().int().nonnegative().max(10_000_000_000);
export const Area = z.enum(['pemasaran', 'keuangan', 'legalitas', 'digital']);
export const StatusArea = z.enum(['aman', 'perlu_perhatian', 'prioritas']);
export const Skor = z.union([z.literal(0), z.literal(1), z.literal(2)]);
export const JenisUsaha = z.enum(['kuliner', 'fashion', 'kerajinan', 'jasa', 'pertanian', 'lainnya']);
export const Kanal = z.enum(['langsung', 'wa', 'medsos', 'marketplace', 'reseller']);
export const Tujuan = z.enum(['nib', 'kur', 'halal', 'pirt']);
export const Ekspresi = z.enum(['senang', 'berpikir', 'berhasil', 'ragu']);
```

### 3.1 `GET /api/health`

```ts
export const HealthRes = z.object({
  ok: z.literal(true),
  versi: z.string(),                 // dari package.json
  mode: z.enum(['live', 'demo']),
  penyedia: z.string(),              // nama penyedia, tanpa kunci
});
```

### 3.2 `POST /api/ai/parse-transactions`

```ts
export const ParseReq = z.object({
  teks: z.string().min(1).max(600),
  hariIni: Tanggal,
  itemDikenal: z.array(z.string().max(60)).max(20).optional(), // nama produk yang sudah ada, membantu penamaan konsisten
});

export const ParseRes = z.object({
  transaksi: z.array(z.object({
    tipe: z.enum(['masuk', 'keluar']),
    item: z.string().min(1).max(80),
    jumlah: z.number().positive().max(1_000_000),
    hargaSatuanTeks: z.string().max(40).nullable(), // teks mentah, mis. "5 ribuan"
    totalTeks: z.string().max(40).nullable(),       // teks mentah, mis. "30 ribu"
    kategori: z.enum(['penjualan', 'bahan', 'kemasan', 'operasional', 'tenaga_kerja', 'lainnya']),
    pribadi: z.boolean(),
    tanggal: Tanggal,
    yakin: z.boolean(),
  })).max(20),
  perluKlarifikasi: z.string().max(200).nullable(), // satu pertanyaan balik bila ambigu
}).refine(r => r.transaksi.length > 0 || r.perluKlarifikasi !== null, {
  message: 'Harus ada transaksi atau pertanyaan klarifikasi',
});
```

Aturan tambahan yang diperiksa server setelah zod:
- Setiap transaksi harus punya minimal satu dari `hargaSatuanTeks` atau `totalTeks`. Bila keduanya `null`, transaksi itu ditandai `yakin=false`.
- Server **tidak** mengubah teks harga menjadi angka. Klien memanggil `parseRupiah()` lalu menampilkan layar konfirmasi.

**Contoh**

```json
{ "teks": "tadi jual 20 es teh 5 ribuan, beli gula 30 ribu", "hariIni": "2026-12-21" }
```

```json
{
  "transaksi": [
    { "tipe": "masuk",  "item": "es teh", "jumlah": 20, "hargaSatuanTeks": "5 ribuan", "totalTeks": null,
      "kategori": "penjualan", "pribadi": false, "tanggal": "2026-12-21", "yakin": true },
    { "tipe": "keluar", "item": "gula",   "jumlah": 1,  "hargaSatuanTeks": null, "totalTeks": "30 ribu",
      "kategori": "bahan", "pribadi": false, "tanggal": "2026-12-21", "yakin": true }
  ],
  "perluKlarifikasi": null
}
```

Setelah `parseRupiah` di klien: es teh 20 × 5.000 = **100.000** (masuk); gula **30.000** (keluar).

Contoh ambigu: `"jual kopi tadi"` → `{ "transaksi": [], "perluKlarifikasi": "Kopinya laku berapa gelas dan harganya berapa, Kak?" }`.

### 3.3 `POST /api/ai/explain`

Klien mengirim angka yang **sudah dihitung**. AI hanya merangkai kalimat.

```ts
export const ExplainReq = z.object({
  jenis: z.enum(['laporan', 'hpp']),
  angka: z.record(z.string().max(40), z.number()).refine(o => Object.keys(o).length <= 20),
  // contoh laporan: { pemasukan, pengeluaran, selisihKas, jumlahHari, perkiraanUntung? }
  // contoh hpp:     { hppPerUnit, hargaSaran, hargaSekarang, markupSekarangPersen }
  konteks: z.object({
    periode: z.enum(['harian', 'mingguan', 'bulanan']).optional(),
    namaProduk: z.string().max(80).optional(),
    statusHarga: z.enum(['rugi', 'tipis', 'cukup']).optional(),
  }),
});

export const ExplainRes = z.object({
  penjelasan: z.string().max(400),
});
```

Pemeriksaan pasca-proses: semua angka yang muncul di `penjelasan` harus ada di `angka` (setelah format rupiah). Bila ada angka baru, keluaran ditolak dan diulang sekali (`ai_invalid_output` bila tetap gagal).

### 3.4 `POST /api/ai/content`

```ts
export const ContentReq = z.object({
  produk: z.object({
    nama: z.string().min(1).max(80),
    hargaJual: Rupiah.positive(),                      // wajib (PRD RAM-01)
    keunggulan: z.string().max(200).optional(),
    targetPembeli: z.string().max(100).optional(),
    klaimDiberikanPengguna: z.array(z.string().max(60)).max(5).default([]),
  }),
  jenisUsaha: JenisUsaha.optional(),
  nada: z.enum(['santai', 'sopan', 'ceria']).default('santai'),   // nada bahasa keseluruhan
  jenis: z.array(z.enum(['deskripsi', 'caption', 'wa', 'kalender'])).min(1),
  promo: z.object({                                  // Promo Aman (PRD RAM-09), opsional
    diskonPersen: z.number().int().min(1).max(90),
    hargaPromo: Rupiah.positive(),
  }).optional(),
}).refine((r) => !r.promo || r.promo.hargaPromo === hargaSetelahDiskon(r.produk.hargaJual, r.promo.diskonPersen));

export const ContentRes = z.object({
  deskripsi: z.string().max(500).optional(),         // ≤ 60 kata, diperiksa terpisah
  caption: z.array(z.object({
    gaya: z.enum(['santai', 'promo', 'bercerita']),  // gaya caption, beda dengan `nada`
    teks: z.string().max(400),
  })).length(3).optional(),
  wa: z.string().max(600).optional(),
  kalender: z.array(z.object({
    hari: z.number().int().min(1).max(7),
    jenis: z.enum(['edukasi', 'cerita', 'promo', 'testimoni', 'di_balik_layar', 'interaksi']),
    ide: z.string().max(160),
    pembuka: z.string().max(200),
  })).length(7).optional(),
  perluTinjau: z.boolean().default(false),           // true bila kata terlarang dihapus atau angka harga keliru
});
```

Catatan:
- `nada` mengatur gaya bahasa seluruh hasil. `caption[].gaya` adalah tiga variasi caption yang selalu ada. Keduanya sengaja dibedakan namanya.
- Kalender: hari 1 sampai 7 masing-masing tepat sekali, maksimal 2 hari berjenis `promo`.
- Kata terlarang (kecuali ada di `klaimDiberikanPengguna`): `terlaris`, `terbaik`, `asli`, `halal`, `BPOM`, `tanpa pengawet`, `100%`, `dijamin`. Penanganannya di SDD 9.4.
- `promo` dihitung klien dengan `batasPromo` dan `hargaSetelahDiskon` dari `packages/shared`; pasangan yang tidak cocok ditolak `validation_error` sehingga AI tidak pernah menerima angka yang bertentangan.
- Angka harga: setiap angka ≥ 1.000 di teks hasil harus `hargaJual` atau `promo.hargaPromo`, dan setiap angka persen harus `promo.diskonPersen`. Tanpa `promo`, angka persen apa pun dianggap keliru. Keliru → ulang sekali, lalu `perluTinjau: true` (SDD 9.4 butir 6).
- Mode demo: selain contoh keripik, ada contoh Tutup Toko `es teh` Rp5.000 (`jenis: ['wa']`) tanpa promo dan dengan promo 10% → Rp4.500 (`DEMO_CONTENT_TUTUP`, `DEMO_CONTENT_TUTUP_PROMO`).

### 3.5 `POST /api/ai/cekin/interpret`

```ts
export const CekinInterpretReq = z.object({
  teks: z.string().min(1).max(500),         // mis. "jual keripik lewat WA, belum pernah nyatat"
});

export const CekinInterpretRes = z.object({
  jawaban: z.object({
    jenisUsaha: JenisUsaha.nullable(),
    kanalJual: z.array(Kanal).nullable(),
    rutinPromosi: Skor.nullable(),
    pencatatan: Skor.nullable(),
    tahuUntung: Skor.nullable(),
    nib: Skor.nullable(),
    nyamanPonsel: Skor.nullable(),
  }),
});
```

`null` berarti tidak disebut. Klien menampilkan hasil tafsir untuk dikonfirmasi, lalu menanyakan pertanyaan yang masih `null` satu per satu.

### 3.6 `POST /api/ai/cekin/plan`

Status area dan daftar aksi **sudah ditetapkan kode** sebelum endpoint ini dipanggil.

```ts
export const CekinPlanReq = z.object({
  jenisUsaha: JenisUsaha,
  status: z.record(Area, StatusArea),
  aksi: z.array(z.object({
    id: z.string().regex(/^(RAM|CAT|SIA|DIG)-A\d$/),
    judul: z.string().max(120),
  })).length(12),
});

export const CekinPlanRes = z.object({
  ringkasan: z.string().max(240),           // ≤ 2 kalimat, tanpa janji hasil
  alasan: z.array(z.object({
    id: z.string(),
    alasan: z.string().max(140),            // ≤ 20 kata
  })).length(12),
});
```

Setelah zod, server memeriksa bahwa himpunan `id` di `alasan` sama persis dengan `aksi` pada permintaan. Keluaran yang menambah, menghapus, atau mengganti `id` ditolak dan diulang sekali.

### 3.7 `POST /api/ai/siapin/ask`

```ts
export const SiapinAskReq = z.object({
  pertanyaan: z.string().min(1).max(400),
  tujuan: Tujuan.optional(),
});

export const SiapinAskRes = z.object({
  jawaban: z.string().max(900),
  yakin: z.boolean(),
  sumber: z.array(z.object({
    judul: z.string(),
    url: z.string().url(),
    diverifikasiPada: Tanggal,
  })).max(3),
});
```

- Server mencari 3 entri basis pengetahuan teratas. Bila skor tertinggi di bawah ambang, server langsung menjawab `yakin=false` **tanpa memanggil AI**.
- `sumber` hanya boleh berisi URL yang ada di entri basis pengetahuan yang dipakai. URL lain dibuang oleh server.

### 3.8 `POST /api/ai/siapin/summary`

```ts
export const SiapinSummaryReq = z.object({
  namaUsaha: z.string().max(80).optional(),
  jenisUsaha: JenisUsaha,
  lamaUsaha: z.enum(['kurang6bln', '6bln-2thn', 'lebih2thn']),
  produkUtama: z.array(z.string().max(80)).max(5),
  rataRataPemasukanBulanan: Rupiah,         // dihitung klien dari Catetin
  jumlahBulanTercatat: z.number().int().min(0).max(120),
  kanalJual: z.array(Kanal),
});

export const SiapinSummaryRes = z.object({
  narasi: z.string().max(800),              // tanpa angka selain yang dikirim
});
```

Bila `jumlahBulanTercatat` < 1, narasi wajib menyebut bahwa data penjualan masih sedikit. Pemeriksaan angka baru sama seperti `explain`.

### 3.9 `POST /api/ai/chat`

```ts
export const ChatReq = z.object({
  modul: z.enum(['umum', 'cekin', 'ramein', 'catetin', 'siapin']),
  pesan: z.array(z.object({
    peran: z.enum(['pengguna', 'cilin']),
    isi: z.string().max(600),
  })).min(1).max(8),                        // hanya beberapa pesan terakhir
  hariIni: Tanggal,
});

export const ChatRes = z.object({
  balasan: z.string().max(700),
  niat: z.enum(['catat_transaksi', 'buat_konten', 'buka_cekin', 'tanya_siapin', 'buka_laporan', 'umum']),
  ekspresi: Ekspresi,
});
```

`niat` adalah **daftar putih**. Klien yang menindaklanjuti (misalnya memanggil `parse-transactions` bila `niat = catat_transaksi`, atau menampilkan tombol "Buka Catetin"). Server tidak menjalankan aksi apa pun.

---

## 4. Batas laju dan anggaran

| Kontrol | Nilai awal | Respons bila terlewati |
|---|---|---|
| Semua `/api` | 60 permintaan per menit per IP | 429 `rate_limited` + `Retry-After` |
| `/api/ai/*` | 12 permintaan per menit per IP | 429 `rate_limited` + `Retry-After` |
| Anggaran harian AI | `DAILY_AI_BUDGET` permintaan (hitungan di memori, reset 00.00 WIB) | 429 `quota_exceeded` |
| Batas waktu ke penyedia | 20 detik; satu ulangan pada 5xx atau keluaran tidak valid | 503 `ai_unavailable` / 502 `ai_invalid_output` |
| Ukuran isi | Kolom "Batas isi" pada bagian 2 | 413 `payload_too_large` |

Server di balik proxy hosting wajib memakai `app.set('trust proxy', 1)`. Hitungan anggaran di memori ikut hilang saat server dimulai ulang; ini diterima untuk skala lomba.

---

## 5. Keamanan endpoint

- CORS hanya untuk `ALLOWED_ORIGIN`. Pada opsi penerapan A (satu layanan), API dan klien satu asal sehingga CORS praktis tidak dipakai.
- `helmet` aktif; CSP mengikuti SDD bagian 11.
- Teks pengguna dibungkus `<pesan_pengguna>` di prompt dan diperlakukan sebagai data.
- Log hanya memuat metode, jalur, status, durasi, dan `code` galat. **Isi permintaan dan respons tidak pernah dicatat.**
- Kunci penyedia hanya ada di variabel lingkungan server (`AI_API_KEY`), tidak pernah di respons, log, atau `VITE_*`.

---

## 6. Mode demo

Dengan `DEMO_MODE=true`, atau saat `quota_exceeded`/`ai_unavailable` terjadi pada masukan yang cocok dengan contoh demo, server mengembalikan respons tersimpan dengan header `X-Bantuin-Mode: demo`. Data fixture ada di `packages/shared/src/demo/` (satu berkas per modul, lolos skema dan diuji); `apps/api/src/ai/demo/<modul>.ts` hanya mencocokkan masukan. Masukan di luar contoh pada mode demo dijawab `503 ai_unavailable`.

| Endpoint | Masukan contoh |
|---|---|
| `parse-transactions` | `"tadi jual 20 es teh 5 ribuan, beli gula 30 ribu"` |
| `content` | Keripik singkong pedas manis, Rp15.000, anak sekolah, klaim `tanpa MSG` |
| `cekin/plan` | Profil kuliner, Pemasaran dan Keuangan `prioritas` |
| `siapin/ask` | `"Aku mau ngajuin KUR, perlu apa aja?"` |
| `explain`, `siapin/summary`, `chat`, `cekin/interpret` | Satu contoh tetap masing-masing |

Setiap respons demo wajib lolos skema `...Res` yang sama (diuji di uji kontrak), dan membawa header `X-Bantuin-Mode: demo`. Masukan di luar contoh pada mode demo mendapat 503 `ai_unavailable` agar tidak ada jawaban palsu.

# Memasang BANTUIN di VPS

Panduan untuk VPS **Ubuntu 24.04** yang masih kosong, dengan alamat `bantuin.cedexprt.cloud`. Aplikasi berjalan di Docker, dan HTTPS diurus otomatis oleh Caddy. Pemasangan pertama dilakukan manual (langkah 1 sampai 6), selanjutnya otomatis setiap ada push ke `main` (langkah 7).

HTTPS wajib: tanpa itu input suara dan pemasangan ke layar utama HP tidak jalan.

## 1. Arahkan domain ke VPS

DNS `cedexprt.cloud` diatur di Cloudflare. Tambahkan:

| Tipe | Nama | Isi | Proxy status |
|---|---|---|---|
| A | `bantuin` | alamat IP VPS | **DNS only** (awan abu-abu) |

Bila awannya oranye, Cloudflare berdiri di depan VPS dan bisa menggagalkan penerbitan sertifikat HTTPS pertama.

VPS dengan **IP bersama**: tambahkan juga domainnya di panel penyedia VPS, supaya port 80 dan 443 diteruskan ke VPS ini.

Cek dari laptop. Lanjut ke langkah 5 hanya bila hasilnya sudah IP VPS:

```bash
nslookup bantuin.cedexprt.cloud 1.1.1.1
```

## 2. Masuk ke VPS dan pasang Docker

```bash
ssh -p PORT_SSH NAMA_USER@IP_VPS     # PORT_SSH dari panel VPS, bawaannya 22

sudo apt update
sudo apt install -y git curl docker.io docker-compose-v2 docker-buildx

# User khusus untuk BANTUIN, tanpa kata sandi
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG docker deploy

# Pastikan Docker bisa jalan di VPS ini
sudo docker run --rm hello-world
```

## 3. Buka port

Yang perlu terbuka hanya SSH, 80, dan 443. **Izinkan SSH dulu** sebelum menyalakan firewall supaya tidak terkunci. Pakai port SSH di dalam VPS. Pada VPS dengan IP bersama, port di dalam tetap 22 walaupun dari luar nomornya lain.

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443
sudo ufw enable
```

Bila penyedia VPS punya firewall sendiri di panelnya, buka port 80 dan 443 di sana juga.

## 4. Ambil kode dan isi `.env`

Mulai dari sini, semua perintah dijalankan sebagai user `deploy`:

```bash
sudo -iu deploy
git clone -b develop https://github.com/hasbywira90/BANTUIN.git
cd BANTUIN
cp .env.example .env
chmod 600 .env
nano .env
```

| Nama | Isi |
|---|---|
| `DOMAIN` | `bantuin.cedexprt.cloud` |
| `AI_PROVIDER` | `gemini` |
| `AI_API_KEY` | kunci Gemini. Ketik langsung di VPS, jangan dikirim lewat chat |
| `AI_MODEL` | `gemini-3.5-flash-lite` |
| `DEMO_MODE` | `false` |
| `DAILY_AI_BUDGET` | `450`. Kuota gratis Gemini 500 per hari, jadi masih ada sisa untuk percobaan ulang |

Biarkan `PORT`, `ALLOWED_ORIGIN`, dan `VITE_API_BASE` kosong.

## 5. Jalankan

```bash
docker compose up -d --build
```

Bila build berhenti dengan tulisan `Killed` atau `exit code: 137`, memori VPS kurang. Keluar dari user `deploy` dengan `exit`, tambahkan swap 2 GB, lalu masuk lagi dan ulangi perintah di atas:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 6. Periksa

```bash
docker compose ps                                  # app harus "healthy"
curl https://bantuin.cedexprt.cloud/api/health     # "mode":"live"
```

Setelah HTTPS aktif, ubah awan `bantuin` di Cloudflare menjadi **oranye (Proxied)**, dan pastikan **SSL/TLS** memakai mode **Full (strict)**. Pada VPS dengan IP bersama, semua pengunjung terlihat datang dari satu alamat, sehingga batas 12 permintaan AI per menit terpakai bersama. Lewat Cloudflare, Caddy bisa membaca alamat asli tiap pengunjung. Jangan memakai mode *Flexible*, karena halaman akan terus berputar (redirect).

Lalu dari HP:

1. Buka `https://bantuin.cedexprt.cloud`, catat satu penjualan lewat chat, dan lihat laporannya.
2. Coba tombol mikrofon di Catetin.
3. Buka Pengaturan → "Pasang di landing page". Alamat di dalam kode harus `https://bantuin.cedexprt.cloud/app`.

Panduan Siapin (NIB, PIRT, KUR) **belum muncul** selama tanggal verifikasinya belum diisi tim. Lihat [README](../README.md#memverifikasi-isi-siapin).

## 7. Pemasangan otomatis dari `main`

Setelah disetel, setiap push ke `main` yang lolos semua cek CI langsung dipasang di VPS. Selama belum disetel, langkah pemasangan di CI dilewati.

**Di VPS**, sebagai user `deploy`, buat kunci yang hanya bisa menjalankan `deploy/pasang.sh`:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
ssh-keygen -t ed25519 -N "" -C github-actions -f ~/kunci-github
echo "command=\"$HOME/BANTUIN/deploy/pasang.sh\",restrict $(cat ~/kunci-github.pub)" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

cat ~/kunci-github                                             # isi VPS_SSH_KEY
echo "[IP_VPS]:PORT_SSH $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)"   # isi VPS_KNOWN_HOSTS
```

**Di GitHub**, pemilik repositori (`hasbywira90`) membuka Settings:

1. **Environments** → New environment → `production`. Pada *Deployment branches and tags*, pilih *Selected branches* dan tambahkan `main`. Lalu tambahkan **Environment secret** `VPS_SSH_KEY` berisi seluruh isi kunci, termasuk baris `BEGIN` dan `END`.
2. **Secrets and variables** → **Actions** → tab **Variables**, tambahkan:

| Variabel | Isi |
|---|---|
| `VPS_HOST` | IP VPS |
| `VPS_PORT` | port SSH dari luar. Boleh dikosongkan bila 22 |
| `VPS_KNOWN_HOSTS` | baris dari perintah `echo` di atas, dengan IP dan port diganti yang asli. Bila portnya 22, tulis IP saja tanpa kurung siku |

Setelah tersimpan, hapus kunci dari VPS: `rm ~/kunci-github ~/kunci-github.pub`. Jangan mengirim kunci lewat chat atau menaruhnya di repositori.

**Yang terjadi saat push ke `main`:** CI menjalankan lint, tipe, uji, build, pindai rahasia, dan pemeriksaan isi Siapin. Bila semua lolos, VPS memasang commit itu dan menunggu aplikasinya sehat. Bila gagal, VPS kembali ke versi sebelumnya dan CI berwarna merah.

> CI di `main` **gagal selama isi Siapin belum diverifikasi tim**, jadi pemasangan otomatis baru jalan setelah tanggalnya diisi.

## Sehari-hari

Jalankan sebagai user `deploy`, dari folder `BANTUIN`.

| Keperluan | Perintah |
|---|---|
| Memasang versi terbaru | Merge ke `main` |
| Kembali ke versi lama di `main` | `./deploy/pasang.sh KODE_COMMIT` |
| Menerapkan perubahan `.env` | `docker compose up -d` |
| Melihat log aplikasi | `docker compose logs --tail 50 app` |
| Melihat log HTTPS | `docker compose logs --tail 50 caddy` |
| Memperbarui dari `develop` sebelum langkah 7 disetel | `git pull && docker compose up -d --build && docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile` |

**Kuota AI habis:** tidak perlu mengubah apa pun. Kalimat contoh tetap dijawab dengan jawaban tersimpan (berlabel "Mode demo"), dan pencatatan manual tetap jalan. Kalimat bebas baru bisa dipakai lagi setelah jatahnya kembali: pukul 15.00 WIB bila kuota Gemini yang habis, atau pukul 00.00 WIB bila batas `DAILY_AI_BUDGET` yang tercapai.

**HTTPS belum aktif saat pemasangan pertama:** biasanya awan di Cloudflare masih oranye, DNS belum mengarah ke VPS, atau port 80 dan 443 masih tertutup. Lihat log Caddy. Jangan menghapus volume `caddy-data`, karena penerbitan sertifikat dibatasi per minggu.

Data usaha tersimpan di browser tiap pengguna, bukan di VPS, jadi tidak ada database yang perlu dicadangkan. Alamat BANTUIN sebaiknya tidak diganti setelah dipakai, karena catatan pengguna terikat pada alamat itu.

#!/usr/bin/env bash
# Memasang satu commit dari `main` di VPS (docs/DEPLOY.md). Dipanggil GitHub Actions lewat kunci SSH
# yang hanya boleh menjalankan berkas ini, atau manual: ./deploy/pasang.sh KODE_COMMIT
set -euo pipefail

jalankan() {
  docker compose up -d --build --wait --wait-timeout 180 &&
    docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile
}

# Dibungkus fungsi karena `git checkout` bisa mengganti berkas ini saat sedang berjalan.
utama() {
  cd "$(dirname "$(readlink -f "$0")")/.."
  local tujuan="${SSH_ORIGINAL_COMMAND:-${1:-}}"
  if [[ ! "$tujuan" =~ ^[0-9a-f]{7,40}$ ]]; then
    echo 'Isi dengan kode commit, mis. ./deploy/pasang.sh 1a2b3c4' >&2
    exit 2
  fi

  exec 9>.git/pasang.lock
  flock 9
  git fetch --quiet origin main
  if ! git merge-base --is-ancestor "$tujuan" origin/main; then
    echo "Commit $tujuan tidak ada di main." >&2
    exit 2
  fi

  local sebelumnya
  sebelumnya="$(git rev-parse HEAD)"
  git checkout --quiet --detach "$tujuan"
  if jalankan; then
    docker image prune --force >/dev/null
    echo "Terpasang: $tujuan"
    exit 0
  fi

  docker compose logs --tail 20 app >&2 || true
  echo "Gagal memasang $tujuan. Kembali ke $sebelumnya." >&2
  git checkout --quiet --detach "$sebelumnya"
  jalankan
  exit 1
}

utama "$@"

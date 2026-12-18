#!/bin/bash
set -e

echo "==> Memulai proses deploy ke Hostinger..."

# Aktifkan maintenance mode sementara & pastikan selalu kembali up saat script selesai/berhenti
php artisan down || true
trap 'php artisan up || true' EXIT

PREV_HEAD=$(git rev-parse HEAD)

# Ambil perubahan terbaru dari GitHub (branch main)
git pull origin main

NEW_HEAD=$(git rev-parse HEAD)

# Jalankan composer install hanya jika vendor belum ada atau composer.lock berubah
if [ ! -f vendor/autoload.php ] || git diff --name-only "$PREV_HEAD" "$NEW_HEAD" | grep -qE '^composer\.(json|lock)$'; then
    echo "==> Menjalankan composer install..."
    composer install --no-dev --optimize-autoloader --no-interaction || {
        echo "PERINGATAN: composer install gagal (cek apakah proc_open nonaktif di PHP Hostinger)."
        echo "Jika menambah package baru di composer.json, aktifkan proc_open di hPanel atau upload folder vendor/."
    }
else
    echo "==> composer.lock tidak berubah, melewati composer install."
fi

# Jalankan migrasi database baru secara aman (tanpa menghapus data)
php artisan migrate --force

# Bersihkan & bangun ulang cache konfigurasi, route, dan view
php artisan optimize:clear
php artisan optimize

# Pastikan symlink storage tersedia
php artisan storage:link || true

echo "==> Deploy selesai!"

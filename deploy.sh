#!/bin/bash
set -e

echo "==> Memulai proses deploy ke Hostinger..."

# Aktifkan maintenance mode sementara saat update (abaikan jika belum ter-install)
php artisan down || true

# Ambil perubahan terbaru dari GitHub (branch main)
git pull origin main

# Install/update dependency PHP production (tanpa devDependencies)
composer install --no-dev --optimize-autoloader --no-interaction

# Jalankan migrasi database baru secara aman (tanpa menghapus data)
php artisan migrate --force

# Bersihkan & bangun ulang cache konfigurasi, route, dan view
php artisan optimize:clear
php artisan optimize

# Pastikan symlink storage tersedia
php artisan storage:link || true

# Matikan maintenance mode
php artisan up

echo "==> Deploy selesai!"

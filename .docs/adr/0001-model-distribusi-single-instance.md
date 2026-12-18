# ADR 0001: Model Distribusi Satu Sekolah Satu Instalasi (Single-Instance per School) dengan Konfigurasi Dinamis

* **Status:** Disetujui & Diterapkan
* **Tanggal:** 30 Oktober 2026
* ** Konteks:** Penentuan arsitektur distribusi aplikasi manajemen sekolah agar dapat digunakan oleh banyak sekolah yang memiliki sistem pendidikan berbeda-beda (Sekolah Formal SD/SMP/SMA, Homeschooling, PKBM Paket A/B/C, dan Pesantren).

---

## 1. Keputusan Arsitektur

Kami menetapkan bahwa proyek ini menggunakan model **Satu Sekolah = Satu Instalasi Aplikasi & Basis Data Mandiri (*Single-Instance per School*)**, dan **bukan** *Single-Database Multi-Tenant* berbasis kolom `school_id`.

Model ini mendukung **dua skema pengelolaan server (Dual-Hosting Support)** secara bersamaan:
1. **Managed Hosting (Dikelola Penyedia):** Setiap sekolah pelanggan mendapatkan instance aplikasi dan database terpisah di VPS/Cloud milik penyedia (misalnya melalui subdomain `sekolah-a.domain.id`, `sekolah-b.domain.id`).
2. **Self-Hosted / On-Premise (Dikelola Sekolah):** Sekolah memasang aplikasi langsung di server lokal, VPS, atau *shared hosting* milik sekolah sendiri.

---

## 2. Alasan Pemilihan (Rationale)

1. **Isolasi Data & Keamanan Mutlak:**
   Data siswa, NIK, riwayat medis/terapi, dan pembukuan keuangan kas antar-sekolah terpisah secara fisik di database masing-masing. Tidak ada risiko kebocoran data lintas sekolah (*cross-tenant data leak*) akibat kueri yang lupa menyertakan filter `school_id`.
2. **Kemudahan Backup, Restore & Kepatuhan Regulasi:**
   Setiap sekolah dapat mencadangkan (*backup*) dan memulihkan (*restore*) basis datanya sendiri kapan saja melalui modul `/backups` tanpa memengaruhi sekolah lain.
3. **Fleksibilitas Infrastruktur:**
   Sekolah yang mewajibkan server berada di lingkungan internal mereka tetap dapat menggunakan aplikasi yang sama persis dengan sekolah yang berlangganan cloud.
4. **Adaptabilitas Sistem Pendidikan Tanpa Cabang Kode (*Zero Code Forking*):**
   Perbedaan sistem antar-sekolah (istilah Guru/Fasilitator/Ustadz, Kelas/Kluster/Halaqah, skema penilaian, rapor, dan modul aktif) dikendalikan sepenuhnya melalui **Mesin Konfigurasi & Preset Sekolah (`SettingService`)**, bukan dengan memodifikasi kode sumber per sekolah.

---

## 3. Konsekuensi Teknis yang Wajib Dipatuhi

1. **Satu Basis Kode Tunggal (*Single Codebase*):**
   Dilarang membuat *branch* atau *fork* kode khusus untuk satu sekolah tertentu. Setiap kebutuhan kustomisasi alur harus dibangun sebagai opsi konfigurasi atau *feature toggle* di tabel `settings`.
2. **Tanpa Ketergantungan Infrastruktur Berat:**
   Aplikasi wajib dapat berjalan lancar di VPS standar maupun *shared hosting* (menggunakan MySQL/MariaDB, Database Queue + satu cron `schedule:run`, tanpa mewajibkan Redis atau daemon supervisor khusus).
3. **Migrasi Basis Data Bersifat Non-Destruktif:**
   Pembaruan versi aplikasi pada seluruh instalasi sekolah dilakukan melalui migrasi yang hanya menambah (*additive migrations*) sehingga data historis sekolah selalu aman saat menjalankan perintah pembaruan (`php artisan school:update` / `php artisan migrate --force`).


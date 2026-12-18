# Generator & Cetak Kartu Pelajar Digital Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul generator dan cetak kartu pelajar digital berstandar PVC CR80 dengan QR code verifikasi publik, mode cetak tunggal, serta mode cetak massal A4 per rombel kelas.

**Architecture:** Menggunakan `StudentCardService` untuk menyusun data kartu terformat, `StudentCardController` untuk endpoint pratinjau, cetak satuan, cetak massal A4, dan rute publik verifikasi. Di sisi antarmuka, komponen `StudentCardItem` menerapkan rasio presisi CR80 dengan styling `@media print`, dilengkapi animasi flip kartu interaktif dan layout grid potong A4.

**Tech Stack:** Laravel 11, PHP 8.2+, MySQL, Inertia.js (React 18, TypeScript, Tailwind CSS), Ziggy routes.

**Spec:** [.docs/specs/2026-10-24-digital-student-card-design.md](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/.docs/specs/2026-10-24-digital-student-card-design.md)

## Global Constraints

- Backend PHP menggunakan strict typing, Eloquent relationships, dan Service Layer.
- Komponen kartu digital harus mengikuti rasio standar ID Card CR80 (85.6mm × 54mm).
- Tata letak cetak massal A4 harus menghasilkan grid kartu rapi bergaris potong tanpa margin terpotong pada browser print dialog.
- Verifikasi kartu pelajar publik (`/verify-student/{nisn}`) harus dapat diakses tanpa login.
- Seluruh kode TypeScript harus lolos typecheck `cmd /c npx tsc --noEmit` dengan exit code 0.

## Review Focus

- **Foto profil kosong:** Menampilkan avatar ilustrasi formal sesuai jenis kelamin siswa (`L` / `P`) jika siswa belum mengunggah foto.
- **Data tanggal lahir atau NISN null:** Menampilkan fallback tanda strip (`-`) tanpa merusak layout simetris kartu.
- **Page break saat cetak A4 massal:** Menerapkan CSS `page-break-inside: avoid` pada tiap kartu agar tidak terpotong antar halaman.
- **Siswa tidak aktif / mutasi:** Laman verifikasi publik menampilkan badge status dengan warna edukatif (Aktif = Hijau, Lulus = Biru, Mutasi/Keluar = Abu-abu).
- **Rombel kelas kosong:** Menampilkan empty state informatif saat kelas yang dipilih belum memiliki siswa terdaftar.

---

### Task 1: Layanan Backend, Controller & Rute Kartu Pelajar

**Files:**
- Create: `app/Services/StudentCardService.php`
- Create: `app/Http/Controllers/StudentCardController.php`
- Modify: `routes/web.php`
- Modify: `resources/js/types/index.d.ts`

**Interfaces:**
- Produces:
  - `StudentCardService`: `getCardData(Student $student)`, `getClassCardData(int $classId)`, `verifyStudentByNisn(string $nisn)`
  - Routes: `GET /student-cards`, `GET /student-cards/{student}/print`, `GET /student-cards/batch-print`, `GET /verify-student/{nisn}`
  - TypeScript types: `StudentCardData`, `StudentCardBatchData`

- [x] **Step 1: Tambahkan interface `StudentCardData` di `resources/js/types/index.d.ts`**
- [x] **Step 2: Buat `StudentCardService` untuk agregasi data kartu, konfigurasi sekolah, dan verifikasi NISN**
- [x] **Step 3: Buat `StudentCardController` dengan method `index`, `printSingle`, `printBatch`, dan `verifyCard`**
- [x] **Step 4: Daftarkan rute kartu pelajar di `routes/web.php`**
- [x] **Step 5: Verifikasi rute via `php artisan route:list --name=student-cards` dan `php artisan route:list --name=verify-student`**

---

### Task 2: Komponen Kartu Digital Reusable & Desain PVC CR80

**Files:**
- Create: `resources/js/Components/StudentCardItem.tsx`

**Interfaces:**
- Consumes: `student` (StudentCardData), `school` (SystemSettings), `academicYear` (AcademicYear)
- Produces: Komponen kartu ID bolak-balik (Front & Back) rasio CR80 dengan styling `@media print` presisi

- [x] **Step 1: Buat `resources/js/Components/StudentCardItem.tsx` dengan sisi depan (foto, nama, NISN, QR, barcode) dan sisi belakang (tata tertib, stempel, ttd kepala sekolah)**
- [x] **Step 2: Tambahkan mode interaktif (dapat diklik untuk flip kartu depan-belakang) dan mode cetak statis**
- [x] **Step 3: Uji typecheck TypeScript via `cmd /c npx tsc --noEmit`**

---

### Task 3: Laman Utama Kartu Pelajar & Cetak Massal A4

**Files:**
- Create: `resources/js/Pages/Students/Cards/Index.tsx`
- Create: `resources/js/Pages/Students/Cards/PrintBatch.tsx`
- Create: `resources/js/Pages/Students/Cards/PrintSingle.tsx`

**Interfaces:**
- Consumes: Props dari `StudentCardController`
- Produces: Halaman pratinjau kartu per kelas, lembar cetak massal A4 grid 8 kartu per halaman, dan cetak satuan

- [x] **Step 1: Buat `resources/js/Pages/Students/Cards/Index.tsx` dengan filter rombel kelas, galeri kartu siswa interaktif, tombol cetak perorangan, dan tombol cetak kelas**
- [x] **Step 2: Buat `resources/js/Pages/Students/Cards/PrintSingle.tsx` untuk pratinjau & dialog print kartu tunggal**
- [x] **Step 3: Buat `resources/js/Pages/Students/Cards/PrintBatch.tsx` dengan layout lembar A4, garis potong (*crop marks*), dan tombol aksi cetak langsung**
- [x] **Step 4: Uji typecheck TypeScript via `cmd /c npx tsc --noEmit`**

---

### Task 4: Laman Publik Verifikasi Identitas Siswa

**Files:**
- Create: `resources/js/Pages/Public/VerifyStudentCard.tsx`

**Interfaces:**
- Consumes: Props `student`, `school`, `verified`
- Produces: Laman publik responsif saat QR dipindai kamera smartphone

- [x] **Step 1: Buat `resources/js/Pages/Public/VerifyStudentCard.tsx` dengan kartu identitas terverifikasi dan badge keaslian dokumen**
- [x] **Step 2: Tangani kasus siswa tidak ditemukan atau status nonaktif secara edukatif**
- [x] **Step 3: Uji typecheck TypeScript via `cmd /c npx tsc --noEmit`**

---

### Task 5: Integrasi Navigasi, Verifikasi Komprehensif & Update Roadmap

**Files:**
- Modify: `resources/js/Layouts/AuthenticatedLayout.tsx`
- Modify: `resources/js/Pages/Students/Index.tsx`
- Modify: `.docs/MODULE_ROADMAP.md`
- Modify: `.docs/DETAILED_FEATURES.md`

**Interfaces:**
- Menambahkan menu "Kartu Pelajar Digital" di navigasi sidebar
- Menambahkan tombol aksi cepat "Kartu Pelajar" di tabel Buku Induk Siswa

- [x] **Step 1: Tambahkan menu "Kartu Pelajar Digital" di sidebar `AuthenticatedLayout.tsx`**
- [x] **Step 2: Tambahkan tautan cepat "Cetak Kartu" di halaman Buku Induk Siswa (`Student/Index.tsx`)**
- [x] **Step 3: Perbarui status fitur di `.docs/MODULE_ROADMAP.md` dan `.docs/DETAILED_FEATURES.md`**
- [x] **Step 4: Jalankan verifikasi final `cmd /c npx tsc --noEmit`**

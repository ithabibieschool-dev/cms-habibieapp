# Portal Admisi & PPDB Online Mandiri Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun sistem pendaftaran peserta didik baru (PPDB / Admisi Sekolah) fleksibel mencakup formulir publik mandiri (`/ppdb`), pelacak status pendaftaran (`/ppdb/check`), dasbor internal seleksi staf admisi (`/admissions`), dan fitur 1-klik konversi pendaftar yang diterima menjadi siswa aktif di Buku Induk Siswa.

**Architecture:** Menerapkan skema data modular terisolasi dari tabel `students` menggunakan tabel `admission_batches` (gelombang) dan `admission_applications` (berkas pendaftar) dengan penyimpanan dokumen & kustom field berbasis JSON. Alur status formal (`submitted` $\to$ `under_review` $\to$ `assessed` $\to$ `accepted` $\to$ `rejected`) dengan konversi atomik via `DB::transaction` ke tabel `students` dan `class_enrollments`.

**Tech Stack:** Laravel 11, PHP 8.2+, MySQL, Inertia.js (React 18, TypeScript, Tailwind CSS), Spatie Laravel Permission.

**Spec:** [.docs/specs/2026-10-24-admission-ppdb-online-design.md](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/.docs/specs/2026-10-24-admission-ppdb-online-design.md)

## Global Constraints

- Backend PHP menggunakan strict typing, Eloquent relationships, dan Form Request validation.
- Keamanan publik: pendaftaran terbuka tanpa login; pengecekan status menggunakan kombinasi `registration_number` dan `birth_date`.
- Dokumen pendaftar diunggah ke `storage/app/public/admissions/documents` (maksimal 5MB per berkas, format PDF/JPG/PNG).
- Seluruh antarmuka menggunakan bahasa Indonesia baku, elegan, dan ramah pengguna dengan tema Tailwind konsisten.
- Seluruh kode TypeScript harus lolos typecheck `cmd /c npx tsc --noEmit` dengan exit code 0.

## Review Focus

- **Unggah berkas kosong/parsial:** Validasi tetap mengizinkan submit jika berkas opsional, namun menandai status dokumen belum lengkap.
- **Konversi ganda:** Pendaftar yang sudah dikonversi (`converted_to_student_id !== null`) tidak dapat dikonversi ulang.
- **Penempatan rombel:** Konversi harus memvalidasi kapasitas dan eksistensi `class_id` yang dipilih.
- **Pendaftaran saat gelombang ditutup:** Mencegah pengiriman formulir jika gelombang sudah melewati `end_date` atau `is_active === false`.
- **Query status tidak valid:** Menampilkan pesan edukatif jika nomor registrasi atau tanggal lahir tidak cocok.

---

### Task 1: Skema Database, Model Eloquent, Seeder & Permission

**Files:**
- Create: `database/migrations/2026_10_24_240000_create_admissions_tables.php`
- Create: `app/Models/AdmissionBatch.php`
- Create: `app/Models/AdmissionApplication.php`
- Create: `database/seeders/AdmissionSeeder.php`
- Modify: `database/seeders/RolePermissionSeeder.php`
- Modify: `database/seeders/DatabaseSeeder.php`
- Modify: `resources/js/types/index.d.ts`

**Interfaces:**
- Produces:
  - `AdmissionBatch`: Model gelombang pendaftaran (`id`, `name`, `batch_code`, `start_date`, `end_date`, `quota`, `is_active`, `required_documents`, `applications()`)
  - `AdmissionApplication`: Model pendaftar (`id`, `registration_number`, `name`, `status`, `documents`, `custom_fields`, `batch()`, `gradeLevel()`, `student()`)
  - TypeScript types: `AdmissionBatchItem`, `AdmissionApplicationItem`, `AdmissionStats`

- [x] **Step 1: Buat migration database untuk `admission_batches` dan `admission_applications`**
- [x] **Step 2: Jalankan migration `php artisan migrate` dan verifikasi skema**
- [x] **Step 3: Buat model Eloquent `AdmissionBatch` dan `AdmissionApplication` dengan casts dan relasi**
- [x] **Step 4: Tambahkan permissions `admissions.view` dan `admissions.manage` di `RolePermissionSeeder.php`**
- [x] **Step 5: Buat `AdmissionSeeder` dengan 1 gelombang aktif dan 3 sampel pendaftar (`submitted`, `under_review`, `accepted`)**
- [x] **Step 6: Jalankan seeder `php artisan db:seed --class=AdmissionSeeder`**
- [x] **Step 7: Tambahkan interface TypeScript di `resources/js/types/index.d.ts`**
- [x] **Step 8: Verifikasi kompilasi TypeScript `cmd /c npx tsc --noEmit`**

---

### Task 2: Service Layer, Form Requests, Controllers & Routing

**Files:**
- Create: `app/Services/AdmissionService.php`
- Create: `app/Http/Requests/StoreAdmissionApplicationRequest.php`
- Create: `app/Http/Requests/StoreAdmissionBatchRequest.php`
- Create: `app/Http/Controllers/PublicAdmissionController.php`
- Create: `app/Http/Controllers/AdmissionController.php`
- Modify: `routes/web.php`

**Interfaces:**
- Consumes: Models `AdmissionBatch`, `AdmissionApplication`, `Student`, `SchoolClass`
- Produces:
  - `AdmissionService`: `getActiveBatches()`, `registerApplicant()`, `queryApplicantStatus()`, `getApplications()`, `updateApplicationStatus()`, `convertToStudent()`
  - Routes: `GET /ppdb`, `POST /ppdb`, `GET /ppdb/check`, `POST /ppdb/check`, `GET /admissions`, `POST /admissions/batches`, `PATCH /admissions/{id}/status`, `POST /admissions/{id}/convert`

- [x] **Step 1: Buat Form Requests `StoreAdmissionApplicationRequest` dan `StoreAdmissionBatchRequest`**
- [x] **Step 2: Buat `AdmissionService` mencakup logika nomor registrasi, unggah berkas, update status, dan konversi atomik ke `Student`**
- [x] **Step 3: Buat `PublicAdmissionController` untuk endpoint publik (`index`, `store`, `checkStatus`, `queryStatus`)**
- [x] **Step 4: Buat `AdmissionController` untuk endpoint staf terproteksi (`index`, `storeBatch`, `updateBatch`, `toggleBatch`, `updateStatus`, `convertToStudent`, `destroy`)**
- [x] **Step 5: Daftarkan seluruh rute di `routes/web.php`**
- [x] **Step 6: Verifikasi daftar rute via `php artisan route:list --name=admission` dan `php artisan route:list --name=ppdb`**

---

### Task 3: Laman Publik Pendaftaran PPDB Mandiri & Cek Status

**Files:**
- Create: `resources/js/Pages/Public/Admission/Register.tsx`
- Create: `resources/js/Pages/Public/Admission/CheckStatus.tsx`

**Interfaces:**
- Consumes: Props dari `PublicAdmissionController` (`batches`, `gradeLevels`, `systemSettings`)
- Produces: Antarmuka pendaftaran multi-step responsif dan pelacak status publik

- [x] **Step 1: Buat `resources/js/Pages/Public/Admission/Register.tsx` dengan kartu informasi gelombang dan form wizard multi-step**
- [x] **Step 2: Implementasikan unggah berkas digital dinamis (Akta, KK, Foto, Rapor) dengan preview nama file**
- [x] **Step 3: Tambahkan modal/layar sukses dengan Nomor Registrasi dan tombol cetak bukti pendaftaran**
- [x] **Step 4: Buat `resources/js/Pages/Public/Admission/CheckStatus.tsx` dengan formulir input nomor registrasi + tanggal lahir dan kartu status progres pendaftaran**
- [x] **Step 5: Verifikasi typecheck TypeScript via `cmd /c npx tsc --noEmit`**

---

### Task 4: Dasbor Internal Admisi Staf, Verifikasi Berkas & 1-Klik Konversi

**Files:**
- Create: `resources/js/Pages/Administration/Admissions/Index.tsx`

**Interfaces:**
- Consumes: Props dari `AdmissionController` (`applications`, `batches`, `classes`, `stats`, `filters`)
- Produces: Dasbor seleksi berkas, filter multi-kriteria, modal verifikasi berkas, dan modal 1-klik konversi siswa

- [x] **Step 1: Buat `resources/js/Pages/Administration/Admissions/Index.tsx` dengan 4 kartu metrik KPI dan tab switcher (Antrean Calon Siswa & Gelombang PPDB)**
- [x] **Step 2: Buat tabel pendaftar dengan filter gelombang, status seleksi, jalur belajar, serta link cepat WhatsApp orang tua**
- [x] **Step 3: Buat modal peninjauan berkas digital pendaftar dan input skor asesmen/observasi**
- [x] **Step 4: Buat modal form 1-klik konversi ke Buku Induk Siswa (pemilihan rombel kelas & input NIS)**
- [x] **Step 5: Buat modal tambah/edit gelombang pendaftaran PPDB**
- [x] **Step 6: Verifikasi kompilasi TypeScript `cmd /c npx tsc --noEmit`**

---

### Task 5: Integrasi Antarmuka, Verifikasi Sistem & Update Roadmap

**Files:**
- Modify: `resources/js/Pages/Welcome.tsx`
- Modify: `resources/js/Layouts/AuthenticatedLayout.tsx`
- Modify: `.docs/MODULE_ROADMAP.md`
- Modify: `.docs/DETAILED_FEATURES.md`

**Interfaces:**
- Menghubungkan tombol "Daftar PPDB Online" di landing page utama
- Menambahkan menu sidebar "Admisi & PPDB" di tata letak aplikasi

- [x] **Step 1: Tambahkan tombol aksi "Pendaftaran PPDB Online" di `Welcome.tsx`**
- [x] **Step 2: Tambahkan menu "Admisi & PPDB" di sidebar `AuthenticatedLayout.tsx`**
- [x] **Step 3: Uji seluruh aliran fungsionalitas (submit pendaftaran publik $\to$ cek status $\to$ verifikasi staf $\to$ konversi ke Buku Induk)**
- [x] **Step 4: Perbarui `.docs/MODULE_ROADMAP.md` dan `.docs/DETAILED_FEATURES.md`**
- [x] **Step 5: Jalankan typecheck final `cmd /c npx tsc --noEmit`**

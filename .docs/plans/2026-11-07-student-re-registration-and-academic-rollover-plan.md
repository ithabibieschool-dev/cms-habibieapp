# Modul Daftar Ulang & Kenaikan Kelas (Student Re-Registration & Academic Rollover) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul Daftar Ulang & Kenaikan Kelas untuk memfasilitasi transisi siswa antar tahun ajaran dengan verifikasi tunggakan keuangan (Financial Clearance), alur dispensasi bersurat komitmen dengan approval Kepsek/Bendahara, serta penempatan rombel kelas dan wali kelas baru baik satuan maupun massal.

**Architecture:** Menerapkan tabel `student_re_registrations` untuk melacak status kelayakan keuangan (`cleared`, `pending`, `dispensation`) dan keputusan akademik (`naik_kelas`, `tinggal_kelas`, `lulus`). `StudentReRegistrationService` bertindak sebagai mesin clearance otomatis terhadap `StudentInvoice` serta mengorkestrasi pembuatan `ClassEnrollment` baru saat penempatan kelas tervalidasi. Antarmuka React/Inertia menyediakan dasbor 3-tahap (Clearance, Class Assignment, dan Arsip Dispensasi).

**Tech Stack:** Laravel 11, PHP 8.2+, MySQL, Inertia.js, React 18, TypeScript, Tailwind CSS, Spatie Permission.

**Spec:** [`.docs/specs/2026-11-07-student-re-registration-and-academic-rollover-design.md`](file:///d:/Sibuk/Sistem%20Sekolah/sistem-management-sekolah/aplikasi-management-sekolah/.docs/specs/2026-11-07-student-re-registration-and-academic-rollover-design.md)

## Global Constraints

- Integritas data historis: Tidak boleh menghapus `class_enrollments` masa lalu saat menempatkan siswa ke kelas baru.
- Backward compatibility: Seluruh 235 existing unit & feature tests wajib tetap passing.
- Proteksi kapasitas rombel: Penempatan kelas tidak boleh melebihi `school_classes.capacity`.
- File upload aman: Berkas dispensasi disimpan di disk `'public'` di direktori `re-registrations/dispensations` dengan validasi tipe file (PDF/JPG/PNG) dan batas ukuran 5MB.

## Review Focus

- Siswa dengan tunggakan dilarang di-assign ke kelas kecuali berstatus `financial_status == 'dispensation'` dan telah disetujui (`approved_at IS NOT NULL`).
- Penempatan massal (*batch assign*) wajib memvalidasi sisa kapasitas kelas tujuan dan menolak jika melebihi kuota.
- Siswa yang statusnya `tinggal_kelas` tetap dialokasikan ke tingkat kelas yang sama pada tahun ajaran baru, bukan naik jenjang.
- Siswa yang berstatus `lulus` atau `mutasi_keluar` tidak dialokasikan ke rombel baru dan status `registration_status` diset `completed` / `cancelled`.
- Upload dokumen dispensasi tersimpan aman dan tautan unduhnya dapat diakses oleh pejabat berwenang.

---

### Task 1: Database Migration & Eloquent Model

**Files:**
- Create: `database/migrations/2026_11_07_172000_create_student_re_registrations_table.php`
- Create: `app/Models/StudentReRegistration.php`
- Test: `tests/Feature/StudentReRegistrationStructureTest.php`

- [x] **Step 1: Write failing model unit test**
  Buat file `tests/Feature/StudentReRegistrationStructureTest.php` yang memverifikasi model `StudentReRegistration` dapat dibuat dan memiliki relasi yang tepat ke `student`, `fromAcademicYear`, `toAcademicYear`, `fromClass`, `toClass`, `approver`, dan `processor`.

- [x] **Step 2: Run test to confirm it fails**
  Jalankan `php artisan test tests/Feature/StudentReRegistrationStructureTest.php` dan pastikan gagal karena tabel dan model belum ada.

- [x] **Step 3: Create database migration**
  Buat migration `2026_11_07_172000_create_student_re_registrations_table.php` dengan kolom:
  `student_id`, `from_academic_year_id`, `to_academic_year_id`, `from_class_id`, `to_class_id`, `academic_status` (`naik_kelas`, `tinggal_kelas`, `lulus`, `mutasi_keluar`), `financial_status` (`cleared`, `pending`, `dispensation`), `unpaid_invoices_count`, `total_arrears_amount`, `dispensation_reason`, `dispensation_document`, `dispensation_target_date`, `approved_by`, `approved_at`, `registration_status` (`draft`, `ready_for_class`, `completed`, `cancelled`), `notes`, `processed_by`, `completed_at`, `timestamps`.

- [x] **Step 4: Create Eloquent Model**
  Buat model `app/Models/StudentReRegistration.php` dengan `$fillable`, `$casts` (date, decimal, int), dan relasi Eloquent (`belongsTo`).

- [x] **Step 5: Run migration and unit test**
  Jalankan `php artisan migrate` dan `php artisan test tests/Feature/StudentReRegistrationStructureTest.php`. Pastikan PASS.

---

### Task 2: Service Layer & Clearance Engine

**Files:**
- Create: `app/Services/StudentReRegistrationService.php`
- Test: `tests/Feature/StudentReRegistrationServiceTest.php`

- [x] **Step 1: Write failing service feature test**
  Buat `tests/Feature/StudentReRegistrationServiceTest.php` menguji:
  1. `initiateReRegistration()`: Mendaftarkan siswa tahun asal, otomatis menghitung invoice `unpaid` / `partial`.
  2. Siswa tanpa tunggakan otomatis berstatus `financial_status = 'cleared'` dan `registration_status = 'ready_for_class'`.
  3. Siswa dengan tunggakan berstatus `financial_status = 'pending'` dan `registration_status = 'draft'`.
  4. `submitDispensation()`: Menyimpan alasan, berkas surat komitmen, dan tanggal janji bayar.
  5. `approveDispensation()`: Mengubah status menjadi `dispensation` dan `ready_for_class`.
  6. `assignClass()`: Memvalidasi kapasitas kelas, membuat `ClassEnrollment` tahun ajaran baru, memperbarui `student.current_class_id`, dan menandai `completed`.
  7. Penolakan `assignClass()` jika siswa masih `pending` tanpa approval dispensasi.

- [x] **Step 2: Run test to confirm it fails**
  Jalankan `php artisan test tests/Feature/StudentReRegistrationServiceTest.php`.

- [x] **Step 3: Implement StudentReRegistrationService**
  Implementasikan method di `app/Services/StudentReRegistrationService.php`:
  - `initiateReRegistration(int $fromYearId, int $toYearId, ?int $gradeLevelId = null, ?int $classId = null): array`
  - `auditStudentFinancialClearance(int $studentId, int $fromYearId): array`
  - `submitDispensation(StudentReRegistration $reReg, array $data, ?UploadedFile $documentFile, int $userId): StudentReRegistration`
  - `approveDispensation(StudentReRegistration $reReg, int $approverId): StudentReRegistration`
  - `assignClass(array $reRegistrationIds, int $toClassId, string $academicStatus, int $userId): array`
  - `resetClassAssignment(StudentReRegistration $reReg, int $userId): void`
  - `getDashboardStats(int $fromYearId, int $toYearId): array`

- [x] **Step 4: Run service tests**
  Jalankan `php artisan test tests/Feature/StudentReRegistrationServiceTest.php` dan pastikan seluruh skenario lulus (PASS).

---

### Task 3: Http Controllers, Requests, Permissions & Web Routes

**Files:**
- Create: `app/Http/Requests/StoreReRegistrationDispensationRequest.php`
- Create: `app/Http/Requests/BatchAssignClassRequest.php`
- Create: `app/Http/Controllers/StudentReRegistrationController.php`
- Modify: `database/seeders/RolePermissionSeeder.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/StudentReRegistrationHttpTest.php`

- [x] **Step 1: Write failing HTTP feature test**
  Buat `tests/Feature/StudentReRegistrationHttpTest.php` yang menguji:
  - Akses endpoint `GET /student-re-registrations` dengan autentikasi & otorisasi.
  - Inisiasi muat siswa `POST /student-re-registrations/initiate`.
  - Pengajuan dispensasi dengan upload file `POST /student-re-registrations/{id}/dispensation`.
  - Approval dispensasi oleh kepala sekolah `PATCH /student-re-registrations/{id}/approve-dispensation`.
  - Penempatan kelas massal `POST /student-re-registrations/assign-class`.
  - Pembatalan penempatan kelas `DELETE /student-re-registrations/{id}/reset-class`.

- [x] **Step 2: Run test to confirm it fails**
  Jalankan `php artisan test tests/Feature/StudentReRegistrationHttpTest.php`.

- [x] **Step 3: Define Permissions in Seeder**
  Tambahkan permission di `RolePermissionSeeder.php`:
  `re_registration.view`, `re_registration.manage`, `re_registration.dispensation`, `re_registration.assign`.
  Berikan ke role `admin`, `kepala_sekolah`, dan `tata_usaha`. Role `bendahara` mendapatkan akses view & approve.

- [x] **Step 4: Create Form Requests & Controller**
  - Buat `StoreReRegistrationDispensationRequest.php` (validasi reason, date, file PDF/JPG/PNG max 5MB).
  - Buat `BatchAssignClassRequest.php` (validasi array IDs, class exists, academic status).
  - Buat `StudentReRegistrationController.php` mengintegrasikan `StudentReRegistrationService` dan mengembalikan Inertia render.

- [x] **Step 5: Register Routes**
  Daftarkan rute di `routes/web.php` di dalam middleware group `auth` dengan proteksi permission yang sesuai.

- [x] **Step 6: Run HTTP tests**
  Jalankan `php artisan test tests/Feature/StudentReRegistrationHttpTest.php` dan pastikan PASS.

---

### Task 4: Frontend UI (Inertia React & TypeScript)

**Files:**
- Create: `resources/js/Pages/Academic/ReRegistration/Index.tsx`
- Create: `resources/js/Pages/Academic/ReRegistration/Partials/DispensationModal.tsx`
- Create: `resources/js/Pages/Academic/ReRegistration/Partials/BatchAssignModal.tsx`
- Modify: `resources/js/Layouts/AuthenticatedLayout.tsx` (Tambahkan menu Daftar Ulang)

- [x] **Step 1: Create DispensationModal Component**
  Buat `DispensationModal.tsx` dengan field: alasan pertimbangan, tenggat waktu bayar, input upload berkas, dan catatan kesepakatan.

- [x] **Step 2: Create BatchAssignModal Component**
  Buat `BatchAssignModal.tsx` yang menampilkan daftar siswa terpilih, dropdown status akademik (Naik Kelas / Tinggal Kelas), dropdown kelas tujuan tahun ajaran baru dengan visualisasi kapasitas kursi dan nama wali kelas.

- [x] **Step 3: Create Main Index Page**
  Buat `resources/js/Pages/Academic/ReRegistration/Index.tsx`:
  - Selector Tahun Ajaran Asal dan Tujuan + Tombol *"Sinkronisasi / Muat Siswa"*.
  - 5 Kartu Statistik KPI (Total Siswa, Lolos Lunas, Jalur Dispensasi, Tertahan Tunggakan, Selesai Kelas).
  - 3 Tab Navigasi:
    1. **Tab 1: Clearance Tunggakan:** Tabel siswa dengan lencana status, tombol Cek Invoice / Bayar Kas, dan tombol Ajukan Dispensasi.
    2. **Tab 2: Penempatan Kelas:** Tabel multi-select siswa yang `ready_for_class` untuk batch assignment.
    3. **Tab 3: Monitoring Dispensasi:** Arsip siswa berstatus dispensasi beserta tenggat waktu dan link berkas.

- [x] **Step 4: Add Navigation Menu**
  Tambahkan tautan menu *"Daftar Ulang & Kenaikan"* di `AuthenticatedLayout.tsx` pada grup menu Akademik dengan permission `re_registration.view`.

- [x] **Step 5: Build frontend assets**
  Jalankan `npm.cmd run build` dan pastikan kompilasi TypeScript dan Vite sukses 100%.

---

### Task 5: Documentation Update & End-to-End Regression Verification

**Files:**
- Modify: `.docs/DETAILED_FEATURES.md`
- Modify: `.docs/MODULE_ROADMAP.md`
- Modify: `.docs/SPESIFIKASI_MODULE_FITUR.md`

- [x] **Step 1: Update documentation files**
  Dokumentasikan subsistem baru di `.docs/DETAILED_FEATURES.md`, `MODULE_ROADMAP.md`, dan `SPESIFIKASI_MODULE_FITUR.md` dengan status TERIMPLEMENTASI.

- [x] **Step 2: Run all tests in the project**
  Jalankan `php artisan test` untuk memastikan seluruh 249 unit & feature tests tetap lulus tanpa regresi.


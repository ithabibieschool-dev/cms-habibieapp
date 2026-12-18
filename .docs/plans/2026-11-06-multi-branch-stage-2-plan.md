# Multi-Branch & School Types (Tahap 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengikat Rombel/Kelas dan Buku Induk Siswa ke Cabang tertentu, serta memungkinkan penugasan Guru/Staf lintas cabang melalui tabel pivot `branch_employee`.

**Architecture:** 
1. Menambahkan foreign key `school_branch_id` pada tabel `school_classes` dan `students`.
2. Membuat tabel pivot `branch_employee` dengan atribut `is_primary` dan `role_in_branch`.
3. Mengisi data awal (data backfill) pada seluruh record kelas, siswa, dan pegawai yang ada ke Cabang Pusat (`PST`).
4. Memperbarui `AcademicService`, `StudentService`, dan `EmployeeService` agar mendukung filter dan penetapan cabang.
5. Memperbarui antarmuka di `Academic/Index.tsx` dan `Student/Index.tsx` / `Student/Show.tsx`.

**Tech Stack:** Laravel 11, SQLite/MySQL, Inertia.js, React 18, TypeScript, Tailwind CSS.

**Spec:** `.docs/specs/2026-11-06-multi-branch-and-school-types-design.md`

## Global Constraints
- 100% Data Integrity: Seluruh kelas, siswa, dan pegawai yang sudah ada otomatis diasosiasikan ke Cabang Pusat default tanpa data null yang menggantung.
- Jika sebuah cabang memiliki kelas atau siswa terdaftar, cabang tersebut tidak boleh dihapus sampai kelas/siswanya dipindahkan.
- Guru dapat memiliki 1 cabang utama (`is_primary = true`) dan beberapa cabang penugasan tambahan (misal di Cabang 2 atau Tempat Les).

## Review Focus
1. Siswa yang mendaftar atau dibuat baru tanpa menentukan cabang harus default ke Cabang Pusat.
2. Kelas yang dibuat di Master Akademik dapat dialokasikan ke cabang tertentu atau unit les.
3. Guru dapat ditugaskan sebagai wali kelas di kelas cabang tempat ia ditugaskan.
4. Filter cabang di tabel rombel kelas dan buku induk siswa bekerja dengan benar saat multi-cabang aktif.
5. Proteksi hapus cabang di `SchoolBranchService::deleteBranch` harus memblokir penghapusan jika cabang masih memiliki rombel kelas atau siswa.

---

### Task 1: Migrations & Relasi Model
**Files:**
- Create: `database/migrations/2026_11_06_210000_add_branch_id_to_classes_and_students_table.php`
- Create: `database/migrations/2026_11_06_210100_create_branch_employee_table.php`
- Modify: `app/Models/SchoolBranch.php`
- Modify: `app/Models/SchoolClass.php`
- Modify: `app/Models/Student.php`
- Modify: `app/Models/Employee.php`
- Test: `tests/Feature/MultiBranchRelationsTest.php`

- [ ] **Step 1:** Tulis test `tests/Feature/MultiBranchRelationsTest.php` untuk memvalidasi ketersediaan foreign key dan relasi antar model.
- [ ] **Step 2:** Buat migrasi penambahan `school_branch_id` pada `school_classes` dan `students` dengan auto-assign ke Cabang Pusat.
- [ ] **Step 3:** Buat migrasi tabel pivot `branch_employee` dengan auto-assign seluruh karyawan yang ada ke Cabang Pusat sebagai cabang primer.
- [ ] **Step 4:** Tambahkan relasi `branch()` di `SchoolClass` dan `Student`, serta relasi many-to-many `branches()` di `Employee` dan `employees()` di `SchoolBranch`.
- [ ] **Step 5:** Jalankan migrasi dan test (`php artisan test tests/Feature/MultiBranchRelationsTest.php`).

---

### Task 2: Service Layer & Proteksi Hapus Cabang
**Files:**
- Modify: `app/Services/SchoolBranchService.php`
- Modify: `app/Services/AcademicService.php`
- Modify: `app/Services/StudentService.php`
- Modify: `app/Http/Controllers/AcademicYearController.php`
- Modify: `app/Http/Requests/StoreSchoolClassRequest.php`
- Test: `tests/Feature/MultiBranchServicesTest.php`

- [ ] **Step 1:** Tulis test di `tests/Feature/MultiBranchServicesTest.php` untuk menguji alokasi kelas ke cabang, proteksi hapus cabang berelasi, dan penugasan guru multi-cabang.
- [ ] **Step 2:** Perbarui `AcademicService`:
  - `createSchoolClass` dan `updateSchoolClass` menerima `school_branch_id`.
  - `getClassesForAcademicYear` mendukung filter opsional `school_branch_id` dan memuat relasi `branch`.
  - `getAllAcademicYears` menyertakan info cabang pada kelas.
- [ ] **Step 3:** Perbarui `SchoolBranchService::deleteBranch` untuk memverifikasi `schoolClasses()->exists()` dan `students()->exists()`.
- [ ] **Step 4:** Tambahkan method penugasan cabang guru di `SchoolBranchService` / `Employee`: `assignEmployeeToBranch(int $employeeId, int $branchId, bool $isPrimary = false, ?string $role = null)`.
- [ ] **Step 5:** Jalankan test service (`php artisan test tests/Feature/MultiBranchServicesTest.php`).

---

### Task 3: Antarmuka Master Akademik (Rombel per Cabang)
**Files:**
- Modify: `resources/js/types/index.d.ts`
- Modify: `resources/js/Pages/Academic/Index.tsx`
- Modify: `app/Http/Controllers/AcademicYearController.php`

- [ ] **Step 1:** Perbarui interface `SchoolClass` dan `AcademicIndexProps` di TypeScript untuk menyertakan `branch?: SchoolBranch` dan daftar `branches`.
- [ ] **Step 2:** Di `AcademicYearController@index`, kirimkan daftar `branches` dan terima query param `branch_id` jika filter cabang dipilih.
- [ ] **Step 3:** Di `Academic/Index.tsx`:
  - Tambahkan dropdown filter cabang jika terdapat lebih dari 1 cabang/unit.
  - Tambahkan field pilihan cabang pada modal Tambah / Edit Rombel.
  - Tampilkan badge cabang pada setiap baris rombel di tabel kelas (misal: "PST", "BDG-01", "Bimbel").
- [ ] **Step 4:** Jalankan `npm run build` untuk memverifikasi TypeScript.

---

### Task 5: Pengujian Menyeluruh & Regresi
**Files:**
- Test: Seluruh suite tes aplikasi

- [ ] **Step 1:** Jalankan semua feature tests baru: `php artisan test --filter=MultiBranch`.
- [ ] **Step 2:** Jalankan full test suite aplikasi untuk memastikan 188+ test lulus.
- [ ] **Step 3:** Verifikasi build frontend final (`npm run build`).


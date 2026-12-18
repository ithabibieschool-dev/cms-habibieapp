# Multi-Branch & School Types (Tahap 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun fondasi sistem sekolah multi-cabang dan unit tempat les/bimbingan belajar, dimulai dari pengaturan jenis struktur sekolah, database cabang, dan antarmuka manajemen cabang operasional.

**Architecture:** Menggunakan model `SchoolBranch` yang fleksibel dengan pengelompokan tipe unit (`pusat`, `cabang_sekolah`, `tempat_les`, `kampus_satelit`) dan mode kurikulum (`shared_from_center`, `independent`). Dikelola melalui `SchoolBranchService` dan `SchoolBranchController`, serta antarmuka React Inertia di `resources/js/Pages/Settings/Branches.tsx`.

**Tech Stack:** Laravel 11, SQLite/MySQL, Inertia.js, React 18, TypeScript, Tailwind CSS.

**Spec:** `.docs/specs/2026-11-06-multi-branch-and-school-types-design.md`

## Global Constraints
- 100% Backward Compatibility: Database migration otomatis menginisialisasi 1 Cabang Pusat default dari konfigurasi `settings` yang sudah berjalan.
- Cabang bertipe `pusat` tidak boleh dihapus demi menjaga integritas data sistem.
- Cabang yang masih memiliki relasi tidak boleh dihapus sebelum data dipindahkan.
- Validasi kode cabang harus unik (case-insensitive).
- Desain UI responsif dengan Tailwind CSS dan konsisten dengan komponen desain sistem yang ada (`Modal`, `TextInput`, `InputLabel`, `PrimaryButton`, `SecondaryButton`, `Checkbox`).

## Review Focus
1. Upaya menghapus cabang `pusat` harus ditolak dengan pesan error yang jelas.
2. Migrasi pada database yang sudah berisi data harus sukses dan menghasilkan minimal 1 cabang pusat aktif tanpa error.
3. Form pembaruan kode cabang harus menolak kode yang sudah dipakai cabang lain, namun mengizinkan kode milik cabang itu sendiri.
4. Perubahan jenis struktur sekolah (`institution_structure_type`) harus tersimpan dan ter-cache secara benar di `SettingService`.
5. Tampilan mode `tempat_les` harus menampilkan badge khusus yang membedakannya dengan cabang formal.

---

### Task 1: Database Migration & Model `SchoolBranch`
**Files:**
- Create: `database/migrations/2026_11_06_200000_create_school_branches_table.php`
- Create: `app/Models/SchoolBranch.php`
- Test: `tests/Feature/SchoolBranchModelTest.php`

- [ ] **Step 1:** Tulis test `tests/Feature/SchoolBranchModelTest.php` untuk memvalidasi pembuatan record cabang dan default seeder pusat saat migrasi.
- [ ] **Step 2:** Jalankan test untuk memastikan test gagal sebelum migrasi dibuat (`php artisan test tests/Feature/SchoolBranchModelTest.php`).
- [ ] **Step 3:** Buat file migrasi `database/migrations/2026_11_06_200000_create_school_branches_table.php` lengkap dengan schema dan auto-seeder cabang pusat.
- [ ] **Step 4:** Buat model `app/Models/SchoolBranch.php` dengan `$fillable`, casting, dan helper query scopes (`active()`, `pusat()`).
- [ ] **Step 5:** Jalankan migrasi dan test untuk memastikan test lulus (`php artisan test tests/Feature/SchoolBranchModelTest.php`).

---

### Task 2: Service Layer `SchoolBranchService` & Konfigurasi Lembaga
**Files:**
- Create: `app/Services/SchoolBranchService.php`
- Test: `tests/Feature/SchoolBranchServiceTest.php`

- [ ] **Step 1:** Tulis test `tests/Feature/SchoolBranchServiceTest.php` menguji CRUD cabang, proteksi penghapusan cabang pusat, dan penyimpanan setting struktur lembaga.
- [ ] **Step 2:** Buat service `app/Services/SchoolBranchService.php` dengan method:
  - `getAllBranches(bool $activeOnly = false)`
  - `createBranch(array $data): SchoolBranch`
  - `updateBranch(int $id, array $data): SchoolBranch`
  - `deleteBranch(int $id): void` (dengan guard `pusat`)
  - `getInstitutionStructureSettings(): array`
  - `updateInstitutionStructureSettings(array $settings): void`
- [ ] **Step 3:** Jalankan test service untuk memastikan seluruh skenario lulus (`php artisan test tests/Feature/SchoolBranchServiceTest.php`).

---

### Task 3: Controller & Routing `SchoolBranchController`
**Files:**
- Create: `app/Http/Controllers/SchoolBranchController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/SchoolBranchHttpTest.php`

- [ ] **Step 1:** Tulis test HTTP di `tests/Feature/SchoolBranchHttpTest.php` (index, store, update, delete guard, update structure settings).
- [ ] **Step 2:** Buat `app/Http/Controllers/SchoolBranchController.php` dengan validasi ketat dan pesan bahasa Indonesia.
- [ ] **Step 3:** Daftarkan rute di `routes/web.php` di bawah middleware `auth` dan permission `settings.manage|academic.manage`.
- [ ] **Step 4:** Jalankan test HTTP (`php artisan test tests/Feature/SchoolBranchHttpTest.php`).

---

### Task 4: Tipe TypeScript & Antarmuka UI `Settings/Branches.tsx`
**Files:**
- Modify: `resources/js/types/index.d.ts`
- Create: `resources/js/Pages/Settings/Branches.tsx`
- Modify: `resources/js/Layouts/AuthenticatedLayout.tsx` (tambahkan menu navigasi Cabang & Unit)

- [ ] **Step 1:** Perbarui `resources/js/types/index.d.ts` dengan interface `SchoolBranch` dan `InstitutionStructureSettings`.
- [ ] **Step 2:** Buat halaman `resources/js/Pages/Settings/Branches.tsx`:
  - Panel 1: Pengaturan Jenis Struktur Lembaga (4 kartu pilihan + switchers).
  - Panel 2: Manajemen Daftar Cabang/Unit (tabel, badge, aksi edit/hapus).
  - Modal Tambah & Modal Edit Cabang.
- [ ] **Step 3:** Tambahkan menu tautan "Cabang & Unit Lembaga" pada navigasi menu Pengaturan di `AuthenticatedLayout.tsx`.
- [ ] **Step 4:** Jalankan `npm run build` untuk memverifikasi tidak ada error kompilasi frontend TypeScript/JSX.

---

### Task 5: Pengujian Menyeluruh & Verifikasi Regresi
**Files:**
- Test: Seluruh unit & feature tests aplikasi

- [ ] **Step 1:** Jalankan seluruh pengujian branch: `php artisan test --filter=SchoolBranch`.
- [ ] **Step 2:** Jalankan full test suite aplikasi untuk memastikan 0 regresi di modul lain.
- [ ] **Step 3:** Verifikasi build frontend final (`npm run build`).


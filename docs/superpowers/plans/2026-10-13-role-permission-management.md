# Manajemen Peran & Izin Pengguna Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun sistem Role-Based Access Control (RBAC) dinamis dengan taksonomi izin modular, bypass global Superadmin, seeder preset, backend RoleService & Controller, antarmuka matriks izin (`/roles`), serta navigasi sidebar adaptif sesuai hak akses pengguna.

**Architecture:** Menggunakan Spatie Laravel Permission untuk manajemen `Role` dan `Permission`. Gate global didaftarkan di `AppServiceProvider` untuk Superadmin. Peran dan izin disalurkan ke React via `HandleInertiaRequests`. Frontend menyediakan antarmuka konfigurasi izin per peran dan menyaring visibilitas menu sidebar secara dinamis.

**Tech Stack:** Laravel 11, Spatie Laravel Permission, Inertia.js, React 18, TypeScript, Tailwind CSS.

**Spec:** `docs/superpowers/specs/2026-10-13-role-permission-management-design.md`

## Global Constraints
- Laravel 11 dengan Spatie Permission v6.
- Arsitektur Service layer terpisah dengan Controller ramping (*thin controller*).
- AuditLog terintegrasi pada setiap mutasi izin peran.
- Superadmin terkunci dari penghapusan atau pencabutan hak akses sistem.
- Tidak boleh menggunakan tipe `any` pada TypeScript.
- Desain UI konsisten dengan standar container `py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6`.

## Review Focus
1. Percobaan mencabut izin dari peran `Superadmin` harus dicegah dengan validasi ramah.
2. User tanpa izin tidak boleh dapat mengakses route `/roles` atau mengeksekusi update via PUT.
3. Cache izin Spatie (`PermissionRegistrar::forgetCachedPermissions()`) harus selalu di-clear setelah pembaruan izin agar langsung efektif.
4. User dengan akun anonim / belum login tidak boleh menyebabkan runtime error pada helper otorisasi frontend.
5. Perubahan izin pada satu peran tidak boleh merusak relasi izin pada peran lainnya.

---

### Task 1: Taksonomi Izin & Database Seeder Preset

**Files:**
- Modify: `database/seeders/RolePermissionSeeder.php:1-33`

**Interfaces:**
- Consumes: Spatie `Role` dan `Permission` models.
- Produces: 23 izin terdaftar dan terasosiasi ke 6 peran (Superadmin, Admin, Guru, Karyawan, Siswa, Orang Tua).

- [x] **Step 1: Definisikan daftar taksonomi izin dan relasi default di seeder**
- [x] **Step 2: Jalankan seeder di database**
- [x] **Step 3: Verifikasi database**

---

### Task 2: Global Superadmin Gate Bypass & Sharing Props ke Inertia

**Files:**
- Modify: `app/Providers/AppServiceProvider.php`
- Modify: `app/Http/Middleware/HandleInertiaRequests.php`
- Modify: `resources/js/types/index.d.ts`

**Interfaces:**
- Consumes: `Illuminate\Support\Facades\Gate`, `User->getRoleNames()`, `User->getAllPermissions()`.
- Produces: `auth.user.roles` dan `auth.user.permissions` tersedia di semua komponen React.

- [x] **Step 1: Tambahkan `Gate::before` untuk Superadmin di `AppServiceProvider.php`**
- [x] **Step 2: Tambahkan roles dan permissions pada `HandleInertiaRequests.php`**
- [x] **Step 3: Perbarui interface `User` di `resources/js/types/index.d.ts`**
- [x] **Step 4: Verifikasi sintaks PHP**

---

### Task 3: Backend RoleService, RoleController, dan Protected Routes

**Files:**
- Create: `app/Services/RoleService.php`
- Create: `app/Http/Controllers/RoleController.php`
- Modify: `routes/web.php`

**Interfaces:**
- Consumes: Spatie `Role`, `Permission`, `AuditLog`.
- Produces:
  - `RoleService::getRolesData(): array`
  - `RoleService::syncRolePermissions(Role $role, array $permissionNames): void`
  - Endpoint `GET /roles` (`roles.index`)
  - Endpoint `PUT /roles/{role}` (`roles.update`)

- [x] **Step 1: Buat `app/Services/RoleService.php`**
- [x] **Step 2: Buat `app/Http/Controllers/RoleController.php`**
- [x] **Step 3: Daftarkan rute di `routes/web.php`**
- [x] **Step 4: Verifikasi sintaks dan rute**

---

### Task 4: Frontend UI - Halaman Manajemen Matriks Peran & Izin

**Files:**
- Create: `resources/js/Pages/System/Roles/Index.tsx`
- Create: `resources/js/Utils/authorization.ts` (helper `hasRole`, `can`)

**Interfaces:**
- Consumes: Props `roles`, `groupedPermissions` dari `RoleController`.
- Produces: Antarmuka interaktif matriks izin per peran.

- [x] **Step 1: Buat helper otorisasi `resources/js/Utils/authorization.ts`**
- [x] **Step 2: Bangun antarmuka `resources/js/Pages/System/Roles/Index.tsx`**

---

### Task 5: Integrasi Navigasi Adaptif pada Sidebar & Topbar

**Files:**
- Modify: `resources/js/Layouts/AuthenticatedLayout.tsx`

**Interfaces:**
- Consumes: Helper `can(user, ...)` dan `hasRole(user, ...)`.
- Produces: Sidebar menu hanya menampilkan modul yang relevan dengan izin pengguna.

- [x] **Step 1: Import helper otorisasi ke `AuthenticatedLayout.tsx`**
- [x] **Step 2: Jalankan build frontend Vite**
- [x] **Step 3: Uji fungsionalitas keseluruhan**

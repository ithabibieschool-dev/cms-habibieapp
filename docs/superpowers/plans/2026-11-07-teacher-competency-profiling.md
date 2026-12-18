# Layer 2: Teacher Competency Profiling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul Profiling Keahlian Guru (`Employee`) yang mencakup pemetaan multi-mapel, multi-tingkatan kelas, level materi ajar spesifik yang dikuasai, gaya mengajar, serta pencarian kecocokan guru (*teacher matching engine*).

**Architecture:** Menggunakan dua tabel relasi pivot baru (`employee_grade_levels` & `employee_topic_levels`), kolom profil kualitatif pada `employees`, service layer atomik (`TeacherCompetencyService`), FormRequest validasi, controller dengan endpoint sinkronisasi & query matching, serta antarmuka UI modal profil kompetensi di halaman Kepegawaian.

**Tech Stack:** Laravel 11 (Eloquent, Migrations, DB Transactions, FormRequests), Inertia.js React, TypeScript, Tailwind CSS, Pest/PHPUnit.

**Spec:** `docs/superpowers/specs/2026-11-07-teacher-competency-profiling-design.md`

## Global Constraints
- Tetap kompatibel dengan sistem multi-cabang (`SchoolBranch`) yang telah ada.
- Gunakan nama indeks komposit eksplisit pendek (maks 64 karakter) untuk MySQL.
- Pertahankan validasi integritas data: guru hanya dapat dikaitkan dengan level materi ajar yang valid dan aktif.
- Gunakan `npm.cmd` di lingkungan Windows PowerShell.

## Review Focus
- **Input class 1:** Sinkronisasi kompetensi guru ketika level materi berasal dari topik/mapel yang berbeda.
- **Input class 2:** Validasi array kosong (guru direset keahliannya tanpa menyebabkan error SQL).
- **Input class 3:** Pencarian guru (*match query*) dengan filter parsial (hanya mapel saja, mapel+tingkatan, atau mapel+tingkatan+level materi).
- **Input class 4:** Kompatibilitas data guru lama yang belum memiliki data profiling (kolom nullable / default aman).
- **Input class 5:** Isolasi cabang: pencarian guru dapat difilter per cabang tempat guru ditugaskan.

---

## Tasks

### Task 1: Database Migration & Model Extensions
**Files:**
- Create: `database/migrations/2026_11_07_140000_create_teacher_competency_profiling_tables.php`
- Modify: `app/Models/Employee.php`
- Modify: `app/Models/GradeLevel.php`
- Modify: `app/Models/TopicLevel.php`
- Test: `tests/Feature/TeacherCompetencyStructureTest.php`

- [ ] Step 1: Buat file migrasi `2026_11_07_140000_create_teacher_competency_profiling_tables.php` untuk membuat tabel `employee_grade_levels`, `employee_topic_levels`, dan kolom `specialization_notes`, `teaching_styles`, `max_student_capacity` pada tabel `employees`.
- [ ] Step 2: Tambahkan relasi `gradeLevels()`, `topicLevels()`, casts `teaching_styles => 'array'`, dan query scopes pada `app/Models/Employee.php`.
- [ ] Step 3: Tambahkan relasi balik `teachers()` pada `GradeLevel.php` dan `TopicLevel.php`.
- [ ] Step 4: Tulis test `tests/Feature/TeacherCompetencyStructureTest.php` untuk memvalidasi relasi pivot dan atribut profil.
- [ ] Step 5: Jalankan test dan pastikan lulus hijau.

---

### Task 2: Service Layer & Form Request
**Files:**
- Create: `app/Services/TeacherCompetencyService.php`
- Create: `app/Http/Requests/UpdateTeacherCompetencyRequest.php`
- Test: `tests/Feature/TeacherCompetencyServiceTest.php`

- [ ] Step 1: Buat Form Request `UpdateTeacherCompetencyRequest` dengan validasi:
  - `subject_ids`: array of existing subject IDs.
  - `grade_level_ids`: array of existing grade_level IDs.
  - `topic_level_ids`: array of existing topic_level IDs.
  - `specialization_notes`: nullable string.
  - `teaching_styles`: nullable array of string.
  - `max_student_capacity`: nullable integer min 1.
- [ ] Step 2: Buat `TeacherCompetencyService` dengan method:
  - `getTeacherCompetencies(Employee $employee): array`
  - `syncCompetencies(Employee $employee, array $data): Employee`
  - `findEligibleTeachers(array $filters): Collection` (matching engine).
- [ ] Step 3: Tulis unit/feature test `tests/Feature/TeacherCompetencyServiceTest.php` untuk menguji sinkronisasi keahlian dan algoritma matching.
- [ ] Step 4: Jalankan test dan pastikan lulus.

---

### Task 3: Controller & Web Routing
**Files:**
- Create: `app/Http/Controllers/TeacherCompetencyController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/TeacherCompetencyControllerTest.php`

- [ ] Step 1: Buat `TeacherCompetencyController` dengan method `getCompetencies`, `updateCompetencies`, dan `findMatches`.
- [ ] Step 2: Daftarkan routes di `routes/web.php` di bawah grup autentikasi.
- [ ] Step 3: Tulis HTTP feature test `tests/Feature/TeacherCompetencyControllerTest.php`.
- [ ] Step 4: Jalankan test dan pastikan lulus.

---

### Task 4: Frontend UI & TypeScript Definitions
**Files:**
- Modify: `resources/js/types/index.d.ts`
- Modify: `resources/js/Pages/Employee/Index.tsx`
- Create: `resources/js/Pages/Employee/Partials/TeacherCompetencyModal.tsx`

- [ ] Step 1: Perbarui tipe TypeScript di `resources/js/types/index.d.ts` (atribut `grade_levels`, `topic_levels`, `specialization_notes`, `teaching_styles`, `max_student_capacity` pada `Employee`).
- [ ] Step 2: Buat komponen modal `TeacherCompetencyModal.tsx` yang memungkinkan admin/guru memilih:
  - Mata pelajaran yang dikuasai.
  - Tingkatan kelas yang diajar.
  - Level pembagian materi yang sanggup diajarkan (dikelompokkan rapi per mata pelajaran & topik).
  - Gaya pengajaran & catatan spesialisasi.
- [ ] Step 3: Sambungkan modal ke halaman `resources/js/Pages/Employee/Index.tsx` dengan tombol aksi *"🎯 Profil Keahlian"* pada setiap guru.
- [ ] Step 4: Jalankan `npm.cmd run build` untuk memverifikasi tidak ada error kompilasi TypeScript atau Vite.

---

### Task 5: End-to-End Tests & MySQL Migration
**Files:**
- Create: `tests/Feature/TeacherCompetencyFullFlowTest.php`

- [ ] Step 1: Buat full flow test `tests/Feature/TeacherCompetencyFullFlowTest.php` menguji skenario nyata:
  - Guru A menguasai Matematika Kelas 10 SMP (Level Mudah & Sedang) dan Kelas 11 SMP.
  - Guru B menguasai Matematika Kelas 10 SMP (Level Sedang & Sukar) dan Bahasa Inggris.
  - Query matching untuk mencari guru Kelas 10 SMP materi Bilangan Level Mudah -> menghasilkan Guru A (skor kecocokan tinggi).
  - Query matching untuk level Sukar -> menghasilkan Guru B.
- [ ] Step 2: Jalankan seluruh test suite dengan `php artisan test --filter="TeacherCompetency"`.
- [ ] Step 3: Terapkan migrasi ke database MySQL lokal (`php artisan migrate`).


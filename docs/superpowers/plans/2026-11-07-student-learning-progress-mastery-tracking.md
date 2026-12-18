# Layer 4: Student Learning Progress & Mastery Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul Pelaporan dan Pelacakan Perkembangan Belajar Mengajar Siswa (*Mastery Learning Tracking*) berbasis unit kompetensi materi berjenjang, riwayat pengajaran guru, inisialisasi baseline dari trial class, dan visualisasi pohon penguasaan di profil siswa.

**Architecture:** Tabel `student_level_progress`, model Eloquent dengan relasi ke siswa, kurikulum berjenjang, dan guru, service layer terintegrasi (`StudentMasteryProgressService`), controller HTTP endpoints, serta antarmuka tab "🌳 Progres Materi" di halaman profil siswa.

**Tech Stack:** Laravel 11 (Eloquent, Transactions, FormRequests), Inertia.js React, TypeScript, Tailwind CSS, Pest/PHPUnit.

**Spec:** `docs/superpowers/specs/2026-11-07-student-learning-progress-mastery-tracking-design.md`

## Global Constraints
- Integrasikan secara mulus dengan modul `Student` (`resources/js/Pages/Student/Show.tsx`) yang sudah memiliki 7 tab.
- Pertahankan kompatibilitas dengan baseline diagnostik Layer 3.
- Gunakan nama index komposit eksplisit pendek (maks 64 karakter) untuk MySQL.
- Gunakan `npm.cmd` di Windows PowerShell.

---

## Tasks

### Task 1: Database Migration & Models
**Files:**
- Create: `database/migrations/2026_11_07_160000_create_student_level_progress_table.php`
- Create: `app/Models/StudentLevelProgress.php`
- Modify: `app/Models/Student.php`
- Test: `tests/Feature/StudentLevelProgressStructureTest.php`

- [ ] Step 1: Buat migrasi untuk tabel `student_level_progress`.
- [ ] Step 2: Buat model `StudentLevelProgress` lengkap dengan casts dan relasi ke `Student`, `Subject`, `GradeLevel`, `SubjectTopic`, `TopicLevel`, `Employee`, dan `AcademicYear`.
- [ ] Step 3: Tambahkan relasi `levelProgress()` pada model `Student`.
- [ ] Step 4: Tulis test `tests/Feature/StudentLevelProgressStructureTest.php` untuk memvalidasi struktur tabel, relasi, dan enum status.
- [ ] Step 5: Jalankan test dan pastikan lulus.

---

### Task 2: Service Layer & Form Request
**Files:**
- Create: `app/Services/StudentMasteryProgressService.php`
- Create: `app/Http/Requests/UpdateStudentLevelProgressRequest.php`
- Test: `tests/Feature/StudentMasteryProgressServiceTest.php`

- [ ] Step 1: Buat Form Request `UpdateStudentLevelProgressRequest` dengan validasi:
  - `topic_level_id`: required integer exists:topic_levels,id
  - `status`: required in:belum_mulai,sedang_belajar,tuntas,remedial
  - `mastery_score`: nullable numeric min:0 max:100
  - `employee_id`: nullable integer exists:employees,id
  - `teacher_notes`: nullable string max:2000
  - `completed_at`: nullable date
- [ ] Step 2: Buat `StudentMasteryProgressService` dengan method:
  - `updateLevelProgress(Student $student, int $topicLevelId, array $data): StudentLevelProgress`
  - `getStudentProgressReport(Student $student): array` (menghitung KPI total tuntas, sedang belajar, rata-rata skor, dan pengelompokan pohon materi).
  - `initializeBaselineFromTrialClass(Student $student, TrialClass $trialClass): void`
- [ ] Step 3: Tulis unit/feature test `tests/Feature/StudentMasteryProgressServiceTest.php`.
- [ ] Step 4: Jalankan test dan pastikan lulus.

---

### Task 3: Controller & Web Routing
**Files:**
- Create: `app/Http/Controllers/StudentMasteryProgressController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/StudentMasteryProgressControllerTest.php`

- [ ] Step 1: Buat `StudentMasteryProgressController` dengan method `show` dan `update`.
- [ ] Step 2: Daftarkan routes di `routes/web.php` di bawah prefix `/students/{student}/mastery-progress`.
- [ ] Step 3: Tulis HTTP test `tests/Feature/StudentMasteryProgressControllerTest.php`.
- [ ] Step 4: Jalankan test dan pastikan lulus.

---

### Task 4: Frontend UI & TypeScript Definitions
**Files:**
- Modify: `resources/js/types/index.d.ts`
- Create: `resources/js/Pages/Student/Partials/StudentMasteryProgressTab.tsx`
- Modify: `resources/js/Pages/Student/Show.tsx`
- Modify: `app/Http/Controllers/StudentController.php`

- [ ] Step 1: Tambahkan interface `StudentLevelProgress` dan perbarui `Student` di `resources/js/types/index.d.ts`.
- [ ] Step 2: Eager-load `levelProgress.topic.subject`, `levelProgress.level`, `levelProgress.teacher` pada `StudentController@show`, serta kirimkan `allSubjectsWithTopics`.
- [ ] Step 3: Buat komponen partial `StudentMasteryProgressTab.tsx` dengan KPI cards, visualisasi peta pohon materi (Mastery Tree), dan modal bagi guru untuk memperbarui status level materi siswa.
- [ ] Step 4: Sematkan tab ke-8 **"🌳 Progres Materi"** di `resources/js/Pages/Student/Show.tsx`.
- [ ] Step 5: Jalankan `npm.cmd run build` untuk memverifikasi tidak ada error TypeScript/Vite.

---

### Task 5: End-to-End Tests & MySQL Migration
**Files:**
- Create: `tests/Feature/StudentMasteryProgressFullFlowTest.php`

- [ ] Step 1: Buat full flow test `tests/Feature/StudentMasteryProgressFullFlowTest.php` menguji skenario lengkap:
  - Siswa memiliki baseline dari trial class (Matematika: Level Mudah tuntas, Level Sedang sedang belajar dengan Guru Ahmad).
  - Guru Ahmad mengupdate perkembangan: menandai Level Sedang tuntas dengan skor 92 dan catatan evaluasi.
  - Verifikasi rekap progress penguasaan materi bertambah dan terverifikasi secara akurat.
- [ ] Step 2: Jalankan seluruh test suite dengan `php artisan test --filter="StudentMasteryProgress|StudentLevelProgress"`.
- [ ] Step 3: Terapkan migrasi ke database MySQL lokal (`php artisan migrate`).


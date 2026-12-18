# Layer 3: Trial Class Diagnostic & Multi-Teacher Recommendation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul Asesmen Diagnostik Siswa Saat Trial Class untuk memetakan level saat ini, tingkatan & level materi yang cocok dipelajari, serta menghasilkan rekomendasi multi-guru berbasis profil kompetensi guru.

**Architecture:** Dua tabel baru (`trial_class_diagnostics` & `trial_class_teacher_recommendations`), model Eloquent dengan relasi lengkap ke kurikulum dan guru, service layer terintegrasi dengan `TeacherCompetencyService`, controller endpoints, dan modal observasi diagnostik pada antarmuka Trial Class.

**Tech Stack:** Laravel 11 (Eloquent, Transactions, FormRequests), Inertia.js React, TypeScript, Tailwind CSS, Pest/PHPUnit.

**Spec:** `docs/superpowers/specs/2026-11-07-trial-class-diagnostic-and-teacher-recommendation-design.md`

## Global Constraints
- Integrasikan secara mulus dengan modul `TrialClass` dan `TrialClassOffer` yang sudah ada.
- Mendukung skenario multi-guru: satu observasi dapat menghasilkan beberapa kandidat guru yang cocok dengan indikator persentase skor kecocokan (*match score*).
- Gunakan nama index komposit eksplisit pendek (maks 64 karakter) untuk MySQL.
- Gunakan `npm.cmd` di Windows PowerShell.

---

## Tasks

### Task 1: Database Migration & Models
**Files:**
- Create: `database/migrations/2026_11_07_150000_create_trial_class_diagnostic_and_recommendation_tables.php`
- Create: `app/Models/TrialClassDiagnostic.php`
- Create: `app/Models/TrialClassTeacherRecommendation.php`
- Modify: `app/Models/TrialClass.php`
- Test: `tests/Feature/TrialClassDiagnosticStructureTest.php`

- [ ] Step 1: Buat migrasi untuk tabel `trial_class_diagnostics` dan `trial_class_teacher_recommendations`.
- [ ] Step 2: Buat model `TrialClassDiagnostic` dan `TrialClassTeacherRecommendation` dengan casts dan relasi lengkap.
- [ ] Step 3: Tambahkan relasi `diagnostics()` dan `teacherRecommendations()` pada model `TrialClass`.
- [ ] Step 4: Tulis test `tests/Feature/TrialClassDiagnosticStructureTest.php` untuk memvalidasi struktur tabel dan relasi.
- [ ] Step 5: Jalankan test dan pastikan lulus.

---

### Task 2: Service Layer & Form Request
**Files:**
- Create: `app/Services/TrialClassDiagnosticService.php`
- Create: `app/Http/Requests/StoreTrialClassDiagnosticRequest.php`
- Test: `tests/Feature/TrialClassDiagnosticServiceTest.php`

- [ ] Step 1: Buat Form Request `StoreTrialClassDiagnosticRequest` untuk validasi item observasi:
  - `diagnostics`: array min 1
  - `diagnostics.*.subject_id`: exists:subjects,id
  - `diagnostics.*.current_grade_level_id`: nullable exists:grade_levels,id
  - `diagnostics.*.recommended_grade_level_id`: exists:grade_levels,id
  - `diagnostics.*.subject_topic_id`: exists:subject_topics,id
  - `diagnostics.*.current_topic_level_id`: exists:topic_levels,id
  - `diagnostics.*.recommended_topic_level_id`: exists:topic_levels,id
  - `diagnostics.*.diagnostic_score`: nullable numeric min:0 max:100
  - `diagnostics.*.observer_notes`: nullable string
- [ ] Step 2: Buat `TrialClassDiagnosticService` dengan method:
  - `recordDiagnostics(TrialClass $trialClass, array $items): Collection` (otomatis kalkulasi rekomendasi multi-guru via `TeacherCompetencyService`).
  - `selectRecommendedTeacher(TrialClass $trialClass, int $employeeId, ?int $subjectId = null): TrialClass`
  - `getDiagnosticsWithRecommendations(TrialClass $trialClass): array`
- [ ] Step 3: Tulis test `tests/Feature/TrialClassDiagnosticServiceTest.php`.
- [ ] Step 4: Jalankan test dan pastikan lulus.

---

### Task 3: Controller & Web Routing
**Files:**
- Create: `app/Http/Controllers/TrialClassDiagnosticController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/TrialClassDiagnosticControllerTest.php`

- [ ] Step 1: Buat `TrialClassDiagnosticController` dengan method `storeDiagnostics`, `selectTeacher`, dan `showDiagnostics`.
- [ ] Step 2: Daftarkan routes di `routes/web.php`.
- [ ] Step 3: Tulis HTTP test `tests/Feature/TrialClassDiagnosticControllerTest.php`.
- [ ] Step 4: Jalankan test dan pastikan lulus.

---

### Task 4: Frontend UI & TypeScript Definitions
**Files:**
- Modify: `resources/js/types/index.d.ts`
- Create: `resources/js/Pages/TrialClass/Partials/TrialClassDiagnosticModal.tsx`
- Modify: `resources/js/Pages/TrialClass/Index.tsx`

- [ ] Step 1: Tambahkan interface `TrialClassDiagnostic` dan `TrialClassTeacherRecommendation` di `resources/js/types/index.d.ts`.
- [ ] Step 2: Buat komponen modal `TrialClassDiagnosticModal.tsx`:
  - Input diagnostik per mata pelajaran (Tingkat cocok, topik materi, level saat ini, level rekomendasi, skor, catatan).
  - Tampilan live list Rekomendasi Multi-Guru lengkap dengan skor kecocokan (*match score* %), gaya ajar guru, dan tombol aksi "Tetapkan Guru".
- [ ] Step 3: Tambahkan tombol aksi *"📋 Observasi Diagnostik & Guru"* pada daftar pendaftaran di `resources/js/Pages/TrialClass/Index.tsx`.
- [ ] Step 4: Jalankan `npm.cmd run build` untuk memverifikasi tidak ada error TypeScript/Vite.

---

### Task 5: End-to-End Tests & MySQL Migration
**Files:**
- Create: `tests/Feature/TrialClassDiagnosticFullFlowTest.php`

- [ ] Step 1: Buat full flow test `tests/Feature/TrialClassDiagnosticFullFlowTest.php` yang menguji skenario lengkap:
  - Calon siswa mengikuti trial class.
  - Guru mengobservasi Matematika: usia kelas 10 SMP, namun cocok belajar di tingkat 10 SMP materi Bilangan dari level saat ini (Level Mudah) menuju level rekomendasi (Level Sedang).
  - Sistem otomatis merekomendasikan multi-guru yang cocok dengan skor persentase.
  - Admin/staf memilih salah satu guru rekomendasi sebagai pengajar tetap.
- [ ] Step 2: Jalankan seluruh test suite dengan `php artisan test --filter="TrialClassDiagnostic"`.
- [ ] Step 3: Terapkan migrasi ke database MySQL lokal (`php artisan migrate`).


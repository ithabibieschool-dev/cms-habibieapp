# Struktur Akademik Berjenjang: Pembagian Materi & Level yang Diajarkan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul struktur kurikulum akademik terperinci: Tingkatan Akademik -> Kategori -> Mata Pelajaran -> Pembagian Materi (Topik) -> Level Pembagian Materi yang Diajarkan (dengan uraian cakupan materi & indikator penguasaan).

**Architecture:** Menerapkan skema relasi database berjenjang (`SubjectTopic` terikat pada `Subject` & `GradeLevel`, `TopicLevel` terikat pada `SubjectTopic` dengan rank urutan, teaching scope, dan mastery indicators). Menyediakan service layer modular dengan validasi integritas kode unik per tingkatan dan controller RESTful, serta tampilan antarmuka interaktif pohon kurikulum di dashboard akademik.

**Tech Stack:** Laravel 11, PHP 8.2+, MySQL / SQLite, Inertia.js, React 18, TypeScript, Tailwind CSS, Pest/PHPUnit.

**Spec:** `docs/superpowers/specs/2026-11-07-academic-structure-topics-levels-design.md`

## Global Constraints
- Pembagian materi (`subject_topics`) unik berdasarkan kombinasi `['subject_id', 'grade_level_id', 'code']`.
- Level materi (`topic_levels`) unik berdasarkan kombinasi `['subject_topic_id', 'code']` dan diurutkan berdasarkan `rank_order`.
- Safe delete: Topik tidak dapat dihapus jika level-levelnya telah digunakan dalam penugasan profil guru atau asesmen siswa.
- Frontend: Menggunakan helper otorisasi `can(user, 'academic.manage')`, `hasRole(user, 'Superadmin')`, serta komponen UI proyek.

## Review Focus
- Duplikasi kode pembagian materi pada mapel dan tingkatan yang sama (harus ditolak validasi).
- Dua tingkatan berbeda memiliki pembagian materi dengan nama/kode sama (harus diizinkan karena spesifik per tingkatan).
- Penghapusan pembagian materi yang memiliki level aktif (harus dicegah oleh safe guard).
- Pembuatan level materi tanpa uraian cakupan materi ajar (harus divalidasi).

---

### Task 1: Database Migration & Models (Subject Topics & Topic Levels)

**Files:**
- Create: `database/migrations/2026_11_07_130000_create_subject_topics_and_topic_levels_tables.php`
- Create: `app/Models/SubjectTopic.php`
- Create: `app/Models/TopicLevel.php`
- Modify: `app/Models/Subject.php`
- Modify: `app/Models/GradeLevel.php`
- Test: `tests/Feature/SubjectTopicsAndLevelsStructureTest.php`

**Interfaces:**
- Consumes: `Subject` model, `GradeLevel` model.
- Produces: `SubjectTopic` (`subject()`, `gradeLevel()`, `levels()`), `TopicLevel` (`topic()`), relasi `topics()` pada `Subject` dan `GradeLevel`.

- [ ] **Step 1: Write the failing test for SubjectTopic and TopicLevel models**

```php
// tests/Feature/SubjectTopicsAndLevelsStructureTest.php
public function test_subject_topics_and_topic_levels_belong_to_subject_and_grade(): void
{
    $grade = GradeLevel::firstOrCreate(['level_number' => 10], ['name' => 'Kelas 10 SMP']);
    $subject = Subject::firstOrCreate(['code' => 'MTK-10'], ['name' => 'Matematika', 'type' => 'wajib']);

    $topic = SubjectTopic::create([
        'subject_id' => $subject->id,
        'grade_level_id' => $grade->id,
        'code' => 'BIL',
        'name' => 'Bilangan',
        'order' => 1,
    ]);

    $this->assertDatabaseHas('subject_topics', [
        'id' => $topic->id,
        'code' => 'BIL',
        'grade_level_id' => $grade->id,
    ]);

    $level = TopicLevel::create([
        'subject_topic_id' => $topic->id,
        'name' => 'Level Mudah',
        'code' => 'EASY',
        'rank_order' => 1,
        'teaching_scope' => 'Operasi hitung dasar dan pecahan',
        'mastery_indicators' => 'Mampu menjumlahkan dan mengurangkan pecahan campuran',
    ]);

    $this->assertDatabaseHas('topic_levels', [
        'id' => $level->id,
        'subject_topic_id' => $topic->id,
        'code' => 'EASY',
    ]);

    $this->assertEquals(1, $topic->levels()->count());
    $this->assertEquals($topic->id, $level->topic->id);
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=SubjectTopicsAndLevelsStructureTest`
Expected: FAIL with "Class SubjectTopic not found".

- [ ] **Step 3: Implement migration and models**

1. Buat migration `2026_11_07_130000_create_subject_topics_and_topic_levels_tables.php`:
   - Tabel `subject_topics`: `id`, `subject_id`, `grade_level_id`, `name`, `code`, `description` nullable, `order`, `is_active`, `timestamps`, unique `['subject_id', 'grade_level_id', 'code']`.
   - Tabel `topic_levels`: `id`, `subject_topic_id`, `name`, `code`, `rank_order`, `teaching_scope`, `mastery_indicators` nullable, `is_active`, `timestamps`, unique `['subject_topic_id', 'code']`.
2. Buat model `app/Models/SubjectTopic.php`.
3. Buat model `app/Models/TopicLevel.php`.
4. Update `Subject.php` dan `GradeLevel.php` dengan relasi `topics()`.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=SubjectTopicsAndLevelsStructureTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 2: Service Layer & Form Requests for Topics and Levels

**Files:**
- Create: `app/Services/SubjectTopicService.php`
- Create: `app/Services/TopicLevelService.php`
- Create: `app/Http/Requests/StoreSubjectTopicRequest.php`
- Create: `app/Http/Requests/UpdateSubjectTopicRequest.php`
- Create: `app/Http/Requests/StoreTopicLevelRequest.php`
- Create: `app/Http/Requests/UpdateTopicLevelRequest.php`
- Test: `tests/Feature/SubjectTopicsAndLevelsServicesTest.php`

**Interfaces:**
- Consumes: Models dari Task 1.
- Produces:
  - `SubjectTopicService`: `getTopicsBySubjectAndGrade($subjectId, $gradeId)`, `createTopic($data)`, `updateTopic($topic, $data)`, `deleteTopic($topic)`.
  - `TopicLevelService`: `createLevel($data)`, `updateLevel($level, $data)`, `deleteLevel($level)`, `seedDefaultLevels($topicId)`.

- [ ] **Step 1: Write the failing test for Services**

```php
// tests/Feature/SubjectTopicsAndLevelsServicesTest.php
public function test_topic_and_level_service_operations(): void
{
    $grade = GradeLevel::first();
    $subject = Subject::first();
    $topicService = app(SubjectTopicService::class);
    $levelService = app(TopicLevelService::class);

    $topic = $topicService->createTopic([
        'subject_id' => $subject->id,
        'grade_level_id' => $grade->id,
        'code' => 'ALJ',
        'name' => 'Aljabar',
        'order' => 2,
    ]);

    $this->assertNotNull($topic->id);

    // Seed default levels (Mudah & Sedang)
    $levels = $levelService->seedDefaultLevels($topic->id);
    $this->assertCount(2, $levels);

    // Safe delete guard
    $this->expectException(\Illuminate\Validation\ValidationException::class);
    $topicService->deleteTopic($topic);
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=SubjectTopicsAndLevelsServicesTest`
Expected: FAIL with "Target class [SubjectTopicService] does not exist".

- [ ] **Step 3: Implement Services and Form Requests**

1. Implementasikan `SubjectTopicService.php` dengan safe-delete guard (`$topic->levels()->exists()`).
2. Implementasikan `TopicLevelService.php` dengan fungsi `seedDefaultLevels($topicId)`.
3. Buat Form Requests validasi unik komposit.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=SubjectTopicsAndLevelsServicesTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 3: Controllers & Web Routing

**Files:**
- Create: `app/Http/Controllers/SubjectTopicController.php`
- Create: `app/Http/Controllers/TopicLevelController.php`
- Modify: `app/Http/Controllers/SubjectController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/SubjectTopicsAndLevelsControllerTest.php`

**Interfaces:**
- Consumes: Services dari Task 2.
- Produces: HTTP Endpoints:
  - `POST /academic/subject-topics`, `PUT /academic/subject-topics/{topic}`, `DELETE /academic/subject-topics/{topic}`
  - `POST /academic/subject-topics/{topic}/levels`, `PUT /academic/topic-levels/{level}`, `DELETE /academic/topic-levels/{level}`
  - `POST /academic/subject-topics/{topic}/seed-levels`
  - JSON API: `GET /api/academic/topics?subject_id=&grade_level_id=`

- [ ] **Step 1: Write the failing test for Controller endpoints**

```php
// tests/Feature/SubjectTopicsAndLevelsControllerTest.php
public function test_can_manage_subject_topics_and_levels_via_http(): void
{
    $user = User::factory()->create();
    $user->assignRole('Superadmin');
    $grade = GradeLevel::first();
    $subject = Subject::first();

    $response = $this->actingAs($user)->post(route('academic.subject-topics.store'), [
        'subject_id' => $subject->id,
        'grade_level_id' => $grade->id,
        'code' => 'GEO',
        'name' => 'Geometri & Bangun Ruang',
        'order' => 3,
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('subject_topics', ['code' => 'GEO']);
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=SubjectTopicsAndLevelsControllerTest`
Expected: FAIL with "Route [academic.subject-topics.store] not defined".

- [ ] **Step 3: Implement Controllers and Web Routes**

1. Daftarkan routes di `routes/web.php` di bawah permission `academic.manage`.
2. Implementasikan `SubjectTopicController.php`.
3. Implementasikan `TopicLevelController.php`.
4. Update `SubjectController@index` untuk meneruskan topics & levels per tingkatan kelas.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=SubjectTopicsAndLevelsControllerTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 4: Frontend UI (Pohon Struktur Akademik Berjenjang & Modal Kelola Topik)

**Files:**
- Modify: `resources/js/types/index.d.ts`
- Modify: `resources/js/Pages/Curriculum/Index.tsx`

**Interfaces:**
- Consumes: `SubjectTopic`, `TopicLevel`, `GradeLevel`, `SubjectCategory`, `Subject`.
- Produces:
  - Tab baru / Tampilan Pohon: **"Pohon Struktur Akademik"** di `Curriculum/Index.tsx`.
  - Filter Tingkatan Akademik (misal: *10 SMP*).
  - Tampilan visual bersarang: Kategori ➔ Mata Pelajaran ➔ Pembagian Materi (Topik) ➔ Level yang Diajarkan (Mudah, Sedang, dll. beserta uraian materi ajar).
  - Modal Tambah/Edit Pembagian Materi dan Modal Tambah/Edit Level yang Diajarkan.

- [ ] **Step 1: Update TypeScript types in `resources/js/types/index.d.ts`**

Tambahkan `SubjectTopic` dan `TopicLevel`, serta relasi pada `Subject` dan `GradeLevel`.

- [ ] **Step 2: Enhance `resources/js/Pages/Curriculum/Index.tsx`**

Integrasikan tab "Struktur Akademik Berjenjang" lengkap dengan tree viewer dan modal manajemen materi & level ajar.

- [ ] **Step 3: Build frontend with Vite**

Run: `npm.cmd run build`
Expected: 0 errors.

---

### Task 5: Comprehensive End-to-End Test & Verification

**Files:**
- Create: `tests/Feature/AcademicStructureTopicsAndLevelsFullFlowTest.php`

**Interfaces:**
- Memverifikasi alur penuh 5 tingkat struktur akademik dan kesiapan data untuk profiling guru & asesmen trial class.

- [ ] **Step 1: Write and run comprehensive full flow test**

Run: `php artisan test --filter=AcademicStructureTopicsAndLevelsFullFlowTest`
Expected: PASS with 100% assertions green.

- [ ] **Step 2: Run all related tests**

Run: `php artisan test tests/Feature/SubjectTopicsAndLevels* tests/Feature/CurriculumHierarchy*`
Expected: All tests pass.

- [ ] **Step 3: Run migration on MySQL & verify build**

Run: `php artisan migrate`
Run: `npm.cmd run build`
Expected: Clean build and successful database sync.


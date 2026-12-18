# Hierarki Modul Mata Pelajaran, Tingkatan, Kategori, Materi & Level Kesulitan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul kurikulum hierarki 6 tingkat: Cabang Sekolah -> Tingkatan -> Kategori Mapel -> Mata Pelajaran -> Materi Pembelajaran -> Level Kesulitan Materi, yang dapat disesuaikan (custom) secara penuh per cabang.

**Architecture:** Menerapkan skema database berjenjang dengan relasi bertingkat (`SchoolBranch` -> `GradeLevel` -> `SubjectCategory` -> `Subject` -> `LearningMaterial` -> `LearningMaterialItem` & `MaterialDifficultyLevel`). Menyediakan service layer modular dengan validasi integritas per cabang, controller RESTful, serta antarmuka tabbed interaktif di menu Kurikulum dan LMS Materi.

**Tech Stack:** Laravel 11, PHP 8.2+, MySQL / SQLite, Inertia.js, React 18, TypeScript, Tailwind CSS, Pest/PHPUnit.

**Spec:** `docs/superpowers/specs/2026-11-07-curriculum-subject-material-hierarchy-design.md`

## Global Constraints
- Isolasi cabang: Tingkatan (`grade_levels`), Kategori (`subject_categories`), dan Level Kesulitan (`material_difficulty_levels`) unik dan terisolasi per `school_branch_id`.
- Backwards compatibility: Data lama di-backfill otomatis ke Cabang ID 1 (Habibie School Pusat) tanpa merusak relasi jadwal, nilai rapor, atau tagihan.
- Progression check: Item materi yang memiliki flag `requires_previous_level = true` memvalidasi kelulusan level prasyarat sebelum dapat dibuka.
- Frontend: Menggunakan helper otorisasi `can(user, '...')` dan `hasRole(user, '...')`, serta komponen modal standar project.

## Review Focus
- Duplikasi kode kategori mapel di cabang yang sama (harus ditolak validasi unik per cabang).
- Dua cabang berbeda memiliki nomor tingkatan yang sama (harus diizinkan karena unik per cabang).
- Penghapusan kategori mapel yang masih memiliki mata pelajaran aktif (harus dicegah oleh safe guard).
- Pembuatan materi pembelajaran bertingkat tanpa memilih level kesulitan (harus divalidasi).
- Siswa mengakses materi level bertingkat dengan prasyarat yang belum terpenuhi (harus terblokir dan menampilkan status terkunci).

---

### Task 1: Database Migration & Models (Grade Levels Multi-Branch, Subject Categories, & Subject Relationships)

**Files:**
- Create: `database/migrations/2026_11_07_110000_update_grade_levels_and_create_subject_categories_table.php`
- Create: `app/Models/SubjectCategory.php`
- Modify: `app/Models/GradeLevel.php`
- Modify: `app/Models/Subject.php`
- Test: `tests/Feature/CurriculumHierarchyStructureTest.php`

**Interfaces:**
- Consumes: `SchoolBranch` model, `GradeLevel` model, `Subject` model.
- Produces: `SubjectCategory` model dengan relasi `branch()`, `gradeLevel()`, `subjects()`; relasi `branch()` dan compound scope pada `GradeLevel`; relasi `category()` dan `branch()` pada `Subject`.

- [ ] **Step 1: Write the failing test for GradeLevel multi-branch and SubjectCategory creation**

```php
// tests/Feature/CurriculumHierarchyStructureTest.php
public function test_grade_levels_and_subject_categories_belong_to_branches(): void
{
    $branchA = SchoolBranch::firstOrCreate(['code' => 'TEST-A'], ['name' => 'Branch A', 'type' => 'cabang_sekolah']);
    $branchB = SchoolBranch::firstOrCreate(['code' => 'TEST-B'], ['name' => 'Branch B', 'type' => 'tempat_les']);

    $gradeA = GradeLevel::create(['school_branch_id' => $branchA->id, 'name' => 'Level 1', 'level_number' => 1]);
    $gradeB = GradeLevel::create(['school_branch_id' => $branchB->id, 'name' => 'Level 1 Les', 'level_number' => 1]);

    $this->assertDatabaseHas('grade_levels', ['id' => $gradeA->id, 'school_branch_id' => $branchA->id]);
    $this->assertDatabaseHas('grade_levels', ['id' => $gradeB->id, 'school_branch_id' => $branchB->id]);

    $category = SubjectCategory::create([
        'school_branch_id' => $branchA->id,
        'grade_level_id' => $gradeA->id,
        'code' => 'MIPA',
        'name' => 'Peminatan MIPA',
        'order' => 1,
    ]);

    $this->assertDatabaseHas('subject_categories', ['code' => 'MIPA', 'school_branch_id' => $branchA->id]);
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=CurriculumHierarchyStructureTest`
Expected: FAIL with missing column or table not found.

- [ ] **Step 3: Implement migration and models**

1. Buat migration `2026_11_07_110000_update_grade_levels_and_create_subject_categories_table.php`:
   - Tambah kolom `school_branch_id` pada `grade_levels`, drop foreign/unique lama pada `level_number`, buat composite unique `['school_branch_id', 'level_number']`, backfill data lama ke Cabang Pusat.
   - Buat tabel `subject_categories` (`id`, `school_branch_id`, `grade_level_id` nullable, `code`, `name`, `description` nullable, `order`, `is_active`, `timestamps`, unique `['school_branch_id', 'code']`).
   - Tambah kolom `school_branch_id` nullable dan `subject_category_id` nullable pada `subjects`.
2. Buat model `app/Models/SubjectCategory.php`.
3. Tambahkan relasi `branch()` dan `categories()` pada `GradeLevel.php`.
4. Tambahkan relasi `category()` dan `branch()` pada `Subject.php`.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=CurriculumHierarchyStructureTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 2: Database Migration & Models (Material Difficulty Levels & Learning Material Items)

**Files:**
- Create: `database/migrations/2026_11_07_120000_create_material_difficulty_levels_and_items_table.php`
- Create: `app/Models/MaterialDifficultyLevel.php`
- Create: `app/Models/LearningMaterialItem.php`
- Modify: `app/Models/LearningMaterial.php`
- Modify: `tests/Feature/CurriculumHierarchyStructureTest.php`

**Interfaces:**
- Consumes: `SchoolBranch`, `Subject`, `LearningMaterial`.
- Produces: `MaterialDifficultyLevel` (`branch()`, `items()`), `LearningMaterialItem` (`material()`, `difficultyLevel()`), `LearningMaterial` (`items()`, `branch()`).

- [ ] **Step 1: Write the failing test for MaterialDifficultyLevel and LearningMaterialItem**

```php
public function test_material_difficulty_levels_and_learning_material_items(): void
{
    $branch = SchoolBranch::first();
    $diffLevel = MaterialDifficultyLevel::create([
        'school_branch_id' => $branch->id,
        'code' => 'EASY',
        'name' => 'Dasar / Mudah',
        'rank_order' => 1,
        'color_badge' => 'emerald',
    ]);

    $this->assertDatabaseHas('material_difficulty_levels', ['code' => 'EASY', 'school_branch_id' => $branch->id]);

    $subject = Subject::first();
    $material = LearningMaterial::create([
        'subject_id' => $subject->id,
        'uploaded_by' => 1,
        'title' => 'Bab 1 Bilangan Bulat',
    ]);

    $item = LearningMaterialItem::create([
        'learning_material_id' => $material->id,
        'material_difficulty_level_id' => $diffLevel->id,
        'title' => 'Konsep Dasar Bilangan',
        'type' => 'dokumen',
        'requires_previous_level' => false,
    ]);

    $this->assertDatabaseHas('learning_material_items', ['id' => $item->id, 'learning_material_id' => $material->id]);
    $this->assertEquals(1, $material->items()->count());
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=CurriculumHierarchyStructureTest`
Expected: FAIL with "Class MaterialDifficultyLevel not found".

- [ ] **Step 3: Implement migration and models**

1. Buat migration `2026_11_07_120000_create_material_difficulty_levels_and_items_table.php`:
   - Tambah kolom `school_branch_id` pada `learning_materials`.
   - Buat tabel `material_difficulty_levels` (`id`, `school_branch_id`, `name`, `code`, `rank_order`, `color_badge`, `description` nullable, `is_active`, `timestamps`, unique `['school_branch_id', 'code']`).
   - Buat tabel `learning_material_items` (`id`, `learning_material_id`, `material_difficulty_level_id`, `title`, `description` nullable, `type`, `file_path` nullable, `file_name` nullable, `file_type` nullable, `file_size` nullable, `external_url` nullable, `content` nullable, `order`, `requires_previous_level`, `is_published`, `timestamps`).
2. Buat model `app/Models/MaterialDifficultyLevel.php`.
3. Buat model `app/Models/LearningMaterialItem.php`.
4. Update `app/Models/LearningMaterial.php` dengan relasi `items()`, `difficultyLevels()`, dan `branch()`.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=CurriculumHierarchyStructureTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 3: Service Layer & Form Requests for Curriculum Hierarchy

**Files:**
- Create: `app/Services/SubjectCategoryService.php`
- Create: `app/Services/MaterialDifficultyLevelService.php`
- Modify: `app/Services/AcademicService.php`
- Modify: `app/Services/SubjectService.php`
- Modify: `app/Services/LearningMaterialService.php`
- Create: `app/Http/Requests/StoreSubjectCategoryRequest.php`
- Create: `app/Http/Requests/UpdateSubjectCategoryRequest.php`
- Create: `app/Http/Requests/StoreMaterialDifficultyLevelRequest.php`
- Create: `app/Http/Requests/StoreLearningMaterialItemRequest.php`
- Test: `tests/Feature/CurriculumHierarchyServicesTest.php`

**Interfaces:**
- Consumes: Models dari Task 1 & 2.
- Produces: Service methods untuk CRUD dan validasi hierarki:
  - `SubjectCategoryService`: `getCategoriesByBranch($branchId)`, `createCategory($data)`, `updateCategory($category, $data)`, `deleteCategory($category)` (safe guard: cegah hapus jika ada mapel).
  - `MaterialDifficultyLevelService`: `getLevelsByBranch($branchId)`, `createLevel($data)`, `updateLevel($level, $data)`, `seedDefaultLevels($branchId)`.
  - `SubjectService`: Penambahan parameter `subject_category_id` dan `school_branch_id` saat create/update mapel.
  - `LearningMaterialService`: Manajemen bab (`LearningMaterial`) dan item konten berjenjang (`LearningMaterialItem`).

- [ ] **Step 1: Write the failing test for Service Layer**

```php
// tests/Feature/CurriculumHierarchyServicesTest.php
public function test_subject_category_safe_delete_and_material_difficulty_service(): void
{
    $branch = SchoolBranch::first();
    $catService = app(SubjectCategoryService::class);
    $diffService = app(MaterialDifficultyLevelService::class);

    $category = $catService->createCategory([
        'school_branch_id' => $branch->id,
        'code' => 'CAT-TEST',
        'name' => 'Kategori Uji',
        'order' => 1,
    ]);

    $this->assertNotNull($category->id);

    // Seed default difficulty levels for branch
    $diffService->seedDefaultLevels($branch->id);
    $levels = $diffService->getLevelsByBranch($branch->id);
    $this->assertGreaterThanOrEqual(3, $levels->count()); // Dasar, Menengah, HOTS
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=CurriculumHierarchyServicesTest`
Expected: FAIL with "Target class [SubjectCategoryService] does not exist".

- [ ] **Step 3: Implement Services and Form Requests**

1. Implementasikan `SubjectCategoryService.php` lengkap dengan pencegahan penghapusan jika kategori memiliki mata pelajaran (`$category->subjects()->exists()`).
2. Implementasikan `MaterialDifficultyLevelService.php` lengkap dengan fungsi `seedDefaultLevels($branchId)` (menghasilkan preset: Dasar / Mudah `emerald`, Menengah / Sedang `blue`, HOTS / Sulit `rose`, Pengayaan `purple`).
3. Update `AcademicService.php` untuk memfilter tingkatan dan rombel sesuai `school_branch_id`.
4. Update `SubjectService.php` untuk mendukung pemetaan `subject_category_id` dan `school_branch_id`.
5. Update `LearningMaterialService.php` untuk mendukung sub-item `LearningMaterialItem`.
6. Buat Form Requests validasi unik per cabang.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=CurriculumHierarchyServicesTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 4: Controllers & Web Routing

**Files:**
- Create: `app/Http/Controllers/SubjectCategoryController.php`
- Create: `app/Http/Controllers/MaterialDifficultyLevelController.php`
- Create: `app/Http/Controllers/LearningMaterialItemController.php`
- Modify: `app/Http/Controllers/SubjectController.php`
- Modify: `app/Http/Controllers/LearningMaterialController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/CurriculumHierarchyControllerTest.php`

**Interfaces:**
- Consumes: Services dari Task 3.
- Produces: HTTP Endpoints:
  - `POST /subject-categories`, `PUT /subject-categories/{category}`, `DELETE /subject-categories/{category}`
  - `POST /material-difficulty-levels`, `PUT /material-difficulty-levels/{level}`, `DELETE /material-difficulty-levels/{level}`
  - `POST /learning-materials/{material}/items`, `PUT /learning-material-items/{item}`, `DELETE /learning-material-items/{item}`
  - Inertia response pada `CurriculumController@index` memuat `categories`, `branches`, dan `difficultyLevels`.

- [ ] **Step 1: Write the failing test for Controller endpoints**

```php
// tests/Feature/CurriculumHierarchyControllerTest.php
public function test_can_manage_subject_categories_and_difficulty_levels(): void
{
    $user = User::factory()->create();
    $user->assignRole('Superadmin');
    $branch = SchoolBranch::first();

    $response = $this->actingAs($user)->post(route('subject-categories.store'), [
        'school_branch_id' => $branch->id,
        'code' => 'KEJURUAN',
        'name' => 'Muatan Kejuruan',
        'order' => 2,
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('subject_categories', ['code' => 'KEJURUAN']);
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=CurriculumHierarchyControllerTest`
Expected: FAIL with "Route [subject-categories.store] not defined".

- [ ] **Step 3: Implement Controllers and Web Routes**

1. Daftarkan routes di `routes/web.php` di bawah middleware auth dan permissions yang sesuai (`curriculum.manage`, `lms.materials.manage`).
2. Implementasikan `SubjectCategoryController.php`.
3. Implementasikan `MaterialDifficultyLevelController.php`.
4. Implementasikan `LearningMaterialItemController.php` (termasuk upload berkas per item level).
5. Sesuaikan `SubjectController` dan `LearningMaterialController` untuk mengirimkan data kategori, tingkatan cabang, dan level materi ke Inertia props.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter=CurriculumHierarchyControllerTest`
Expected: PASS

- [ ] **Step 5: Commit changes**

---

### Task 5: Frontend UI & TypeScript Definitions (Hierarki Kurikulum & LMS Berjenjang)

**Files:**
- Modify: `resources/js/types/index.d.ts`
- Modify: `resources/js/Pages/Curriculum/Index.tsx`
- Modify: `resources/js/Pages/LMS/Material/Index.tsx`
- Modify: `resources/js/Pages/LMS/Material/Show.tsx`

**Interfaces:**
- Consumes: Data props dari Controller: `branches`, `subjectCategories`, `difficultyLevels`, `materials`, `subjects`, `gradeLevels`.
- Produces:
  - Antarmuka Tabbed di `Curriculum/Index.tsx` (Mata Pelajaran, Kategori Mapel, Jenjang Tingkat Cabang, Master Level Kesulitan).
  - Selector Cabang Aktif di header Kurikulum & LMS.
  - Kartu Bab Materi di `LMS/Material/Show.tsx` dengan sub-item yang dikelompokkan berdasarkan Level Kesulitan (Mudah, Sedang, Sulit) disertai indikator lock/progression.

- [ ] **Step 1: Update TypeScript types in `resources/js/types/index.d.ts`**

Tambahkan `SubjectCategory`, `MaterialDifficultyLevel`, `LearningMaterialItem`, dan perbarui relasi pada `Subject`, `GradeLevel`, dan `LearningMaterial`.

- [ ] **Step 2: Update `resources/js/Pages/Curriculum/Index.tsx`**

- Tambahkan Branch Selector dropdown di atas.
- Sediakan 4 Tab navigasi:
  1. *Daftar Mata Pelajaran* (menampilkan mapel per kategori dan tingkatan).
  2. *Kategori Mapel* (tabel & modal CRUD kategori mapel).
  3. *Tingkatan Kelas* (daftar jenjang tingkat cabang terpilih).
  4. *Master Level Kesulitan* (konfigurasi nama level, warna badge, dan urutan).
- Modal Tambah/Edit Mata Pelajaran diperbarui dengan pilihan Kategori Mapel.

- [ ] **Step 3: Update `resources/js/Pages/LMS/Material/Index.tsx` & `Show.tsx`**

- Filter materi mendukung pemilihan Cabang -> Tingkatan -> Kategori -> Mapel.
- Halaman detail materi (`Show.tsx`) menampilkan daftar sub-konten per level kesulitan dengan visual badge warna level, tombol upload konten per level, dan sakelar `requires_previous_level`.

- [ ] **Step 4: Build assets with Vite**

Run: `npm run build`
Expected: 0 errors, successful build.

---

### Task 6: Comprehensive Feature Tests & Verification

**Files:**
- Create: `tests/Feature/CurriculumHierarchyFullFlowTest.php`

**Interfaces:**
- Menjalankan uji end-to-end seluruh alur 6 tingkat dari pembuatan cabang -> penetapan tingkatan -> kategori -> mata pelajaran -> bab materi -> item level materi.

- [ ] **Step 1: Write comprehensive test**

Verifikasi bahwa:
1. Cabang A dan Cabang B dapat memiliki kategori dan tingkatan mandiri.
2. Mata pelajaran dapat dikelompokkan berdasarkan kategori.
3. Item materi pembelajaran dapat diunggah dengan level kesulitan tertentu.
4. Validasi safe-delete kategori berhasil mencegah penghapusan jika masih ada mapel terkait.

- [ ] **Step 2: Run all related tests**

Run: `php artisan test tests/Feature/CurriculumHierarchy*`
Expected: 100% Passed.

- [ ] **Step 3: Run full regression test suite & verify build**

Run: `php artisan test`
Run: `npm run build`
Expected: Seluruh test suite hijau, frontend build tanpa error.


<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\LearningMaterial;
use App\Models\LearningMaterialItem;
use App\Models\MaterialDifficultyLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CurriculumHierarchyFullFlowTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected SchoolBranch $formalBranch;
    protected SchoolBranch $tutoringBranch;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        // Branch 1: Formal School
        $this->formalBranch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            ['name' => 'Habibie School Pusat', 'type' => 'pusat']
        );

        // Branch 2: Tutoring / Kursus
        $this->tutoringBranch = SchoolBranch::firstOrCreate(
            ['code' => 'LES-DIR'],
            ['name' => 'Unit Les Dirgantara', 'type' => 'tempat_les']
        );
    }

    public function test_complete_6_tier_curriculum_and_material_hierarchy_across_branches(): void
    {
        // -------------------------------------------------------------
        // TIER 1: Cabang Sekolah (formalBranch & tutoringBranch)
        // -------------------------------------------------------------
        $this->assertDatabaseHas('school_branches', ['code' => 'PST']);
        $this->assertDatabaseHas('school_branches', ['code' => 'LES-DIR']);

        // -------------------------------------------------------------
        // TIER 2: Tingkatan (Grade Levels) independen per cabang
        // -------------------------------------------------------------
        $formalGrade10 = GradeLevel::create([
            'school_branch_id' => $this->formalBranch->id,
            'name' => 'Kelas 10 SMA',
            'level_number' => 10,
        ]);

        $tutoringLevel1 = GradeLevel::create([
            'school_branch_id' => $this->tutoringBranch->id,
            'name' => 'Level 1: Beginner Coding',
            'level_number' => 1,
        ]);

        $this->assertEquals($this->formalBranch->id, $formalGrade10->branch->id);
        $this->assertEquals($this->tutoringBranch->id, $tutoringLevel1->branch->id);

        // -------------------------------------------------------------
        // TIER 3: Kategori Mapel (SubjectCategory)
        // -------------------------------------------------------------
        $catMipa = SubjectCategory::create([
            'school_branch_id' => $this->formalBranch->id,
            'grade_level_id' => $formalGrade10->id,
            'code' => 'MIPA',
            'name' => 'Peminatan MIPA',
            'order' => 1,
        ]);

        $catCoding = SubjectCategory::create([
            'school_branch_id' => $this->tutoringBranch->id,
            'code' => 'TECH',
            'name' => 'Programming & Robotics',
            'order' => 1,
        ]);

        // -------------------------------------------------------------
        // TIER 4: Mata Pelajaran (Subject)
        // -------------------------------------------------------------
        $subjMath = Subject::create([
            'school_branch_id' => $this->formalBranch->id,
            'subject_category_id' => $catMipa->id,
            'code' => 'MTK-MIPA',
            'name' => 'Matematika Peminatan',
            'type' => 'pilihan',
            'order' => 1,
        ]);

        $subjScratch = Subject::create([
            'school_branch_id' => $this->tutoringBranch->id,
            'subject_category_id' => $catCoding->id,
            'code' => 'SCR-01',
            'name' => 'Scratch Game Development',
            'type' => 'wajib',
            'order' => 1,
        ]);

        $this->assertEquals($catMipa->id, $subjMath->category->id);
        $this->assertEquals($catCoding->id, $subjScratch->category->id);

        // -------------------------------------------------------------
        // TIER 5: Materi Pembelajaran / Bab Pokok Bahasan (LearningMaterial)
        // -------------------------------------------------------------
        $materialMath = LearningMaterial::create([
            'school_branch_id' => $this->formalBranch->id,
            'subject_id' => $subjMath->id,
            'grade_level_id' => $formalGrade10->id,
            'uploaded_by' => $this->adminUser->id,
            'title' => 'Bab 1: Persamaan Polinomial',
            'type' => 'dokumen',
        ]);

        // -------------------------------------------------------------
        // TIER 6: Master Level Kesulitan & Konten Berjenjang (Items)
        // -------------------------------------------------------------
        $diffEasy = MaterialDifficultyLevel::create([
            'school_branch_id' => $this->formalBranch->id,
            'name' => 'Dasar / Konsep',
            'code' => 'EASY',
            'rank_order' => 1,
            'color_badge' => 'emerald',
        ]);

        $diffHard = MaterialDifficultyLevel::create([
            'school_branch_id' => $this->formalBranch->id,
            'name' => 'HOTS / Analisis',
            'code' => 'HARD',
            'rank_order' => 2,
            'color_badge' => 'rose',
        ]);

        $item1 = LearningMaterialItem::create([
            'learning_material_id' => $materialMath->id,
            'material_difficulty_level_id' => $diffEasy->id,
            'title' => 'Modul 1: Pengenalan Suku Banyak',
            'type' => 'dokumen',
            'requires_previous_level' => false,
        ]);

        $item2 = LearningMaterialItem::create([
            'learning_material_id' => $materialMath->id,
            'material_difficulty_level_id' => $diffHard->id,
            'title' => 'Tantangan 1: Pemfaktoran Polinomial Derajat Tinggi',
            'type' => 'kuis_latihan',
            'requires_previous_level' => true,
        ]);

        $this->assertCount(2, $materialMath->items);
        $this->assertEquals($diffEasy->id, $item1->difficultyLevel->id);
        $this->assertTrue($item2->requires_previous_level);

        // -------------------------------------------------------------
        // VERIFIKASI HTTP INERTIA PAGES
        // -------------------------------------------------------------
        // 1. Curriculum Index Page
        $curriculumResponse = $this->get(route('curriculum.index', ['branch_id' => $this->formalBranch->id]));
        $curriculumResponse->assertOk();
        $curriculumResponse->assertInertia(fn ($page) => $page
            ->component('Curriculum/Index')
            ->has('branches')
            ->has('categories')
            ->has('difficultyLevels')
            ->has('subjects')
        );

        // 2. Learning Material Show Page
        $materialResponse = $this->get(route('learning-materials.show', $materialMath->id));
        $materialResponse->assertOk();
        $materialResponse->assertInertia(fn ($page) => $page
            ->component('LMS/Material/Show')
            ->has('material')
            ->has('difficultyLevels')
        );
    }
}


<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\LearningMaterial;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\User;
use App\Services\MaterialDifficultyLevelService;
use App\Services\SubjectCategoryService;
use App\Services\SubjectService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class CurriculumHierarchyServicesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_subject_category_service_crud_and_safe_delete(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'SRV-BR'], ['name' => 'Service Branch', 'type' => 'cabang_sekolah']);
        $service = app(SubjectCategoryService::class);

        // 1. Create Category
        $category = $service->createCategory([
            'school_branch_id' => $branch->id,
            'code' => 'MIPA',
            'name' => 'Peminatan MIPA',
            'order' => 1,
            'is_active' => true,
        ]);

        $this->assertEquals('MIPA', $category->code);
        $this->assertEquals($branch->id, $category->school_branch_id);

        // 2. Update Category
        $service->updateCategory($category, [
            'name' => 'Peminatan Sains & Teknologi',
        ]);
        $this->assertEquals('Peminatan Sains & Teknologi', $category->fresh()->name);

        // 3. Safe delete guard: attach subject
        $subject = Subject::create([
            'school_branch_id' => $branch->id,
            'subject_category_id' => $category->id,
            'code' => 'FIS-01',
            'name' => 'Fisika',
            'type' => 'pilihan',
            'order' => 1,
        ]);

        $this->expectException(ValidationException::class);
        $service->deleteCategory($category);
    }

    public function test_material_difficulty_level_service_seeding_and_retrieval(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'DIFF-SRV'], ['name' => 'Diff Branch', 'type' => 'tempat_les']);
        $service = app(MaterialDifficultyLevelService::class);

        // Seed default levels for the branch
        $service->seedDefaultLevels($branch->id);

        $levels = $service->getLevelsByBranch($branch->id);
        $this->assertCount(4, $levels);

        $codes = $levels->pluck('code')->toArray();
        $this->assertContains('EASY', $codes);
        $this->assertContains('MEDIUM', $codes);
        $this->assertContains('HARD', $codes);
        $this->assertContains('CHALLENGE', $codes);
    }
}


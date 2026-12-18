<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CurriculumHierarchyStructureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_grade_levels_and_subject_categories_belong_to_branches(): void
    {
        $branchA = SchoolBranch::firstOrCreate(
            ['code' => 'TEST-A'],
            ['name' => 'Branch A', 'type' => 'cabang_sekolah']
        );
        $branchB = SchoolBranch::firstOrCreate(
            ['code' => 'TEST-B'],
            ['name' => 'Branch B', 'type' => 'tempat_les']
        );

        $gradeA = GradeLevel::create([
            'school_branch_id' => $branchA->id,
            'name' => 'Level 1',
            'level_number' => 1,
        ]);

        $gradeB = GradeLevel::create([
            'school_branch_id' => $branchB->id,
            'name' => 'Level 1 Les',
            'level_number' => 1,
        ]);

        $this->assertDatabaseHas('grade_levels', [
            'id' => $gradeA->id,
            'school_branch_id' => $branchA->id,
            'level_number' => 1,
        ]);
        $this->assertDatabaseHas('grade_levels', [
            'id' => $gradeB->id,
            'school_branch_id' => $branchB->id,
            'level_number' => 1,
        ]);

        $category = SubjectCategory::create([
            'school_branch_id' => $branchA->id,
            'grade_level_id' => $gradeA->id,
            'code' => 'MIPA',
            'name' => 'Peminatan MIPA',
            'order' => 1,
        ]);

        $this->assertDatabaseHas('subject_categories', [
            'code' => 'MIPA',
            'school_branch_id' => $branchA->id,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $branchA->id,
            'subject_category_id' => $category->id,
            'code' => 'BIO-01',
            'name' => 'Biologi',
            'type' => 'pilihan',
            'order' => 1,
        ]);

        $this->assertDatabaseHas('subjects', [
            'id' => $subject->id,
            'school_branch_id' => $branchA->id,
            'subject_category_id' => $category->id,
        ]);

        $this->assertEquals($category->id, $subject->category->id);
        $this->assertEquals($branchA->id, $gradeA->branch->id);
    }

    public function test_material_difficulty_levels_and_learning_material_items(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'DIFF-TEST'], ['name' => 'Diff Branch', 'type' => 'cabang_sekolah']);
        $user = \App\Models\User::factory()->create();

        $diffLevel = \App\Models\MaterialDifficultyLevel::create([
            'school_branch_id' => $branch->id,
            'code' => 'EASY',
            'name' => 'Dasar / Mudah',
            'rank_order' => 1,
            'color_badge' => 'emerald',
        ]);

        $this->assertDatabaseHas('material_difficulty_levels', [
            'code' => 'EASY',
            'school_branch_id' => $branch->id,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $branch->id,
            'code' => 'MTK-DIFF',
            'name' => 'Matematika Diff',
            'type' => 'wajib',
            'order' => 1,
        ]);

        $material = \App\Models\LearningMaterial::create([
            'school_branch_id' => $branch->id,
            'subject_id' => $subject->id,
            'uploaded_by' => $user->id,
            'title' => 'Bab 1 Bilangan Bulat',
        ]);

        $item = \App\Models\LearningMaterialItem::create([
            'learning_material_id' => $material->id,
            'material_difficulty_level_id' => $diffLevel->id,
            'title' => 'Konsep Dasar Bilangan',
            'type' => 'dokumen',
            'requires_previous_level' => false,
        ]);

        $this->assertDatabaseHas('learning_material_items', [
            'id' => $item->id,
            'learning_material_id' => $material->id,
            'material_difficulty_level_id' => $diffLevel->id,
        ]);

        $this->assertEquals(1, $material->items()->count());
        $this->assertEquals($diffLevel->id, $item->difficultyLevel->id);
    }
}


<?php

namespace Tests\Feature;

use App\Models\LearningMaterial;
use App\Models\MaterialDifficultyLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CurriculumHierarchyControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected SchoolBranch $branch;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->branch = SchoolBranch::firstOrCreate(
            ['code' => 'CTRL-BR'],
            ['name' => 'Controller Test Branch', 'type' => 'cabang_sekolah']
        );
    }

    public function test_can_manage_subject_categories(): void
    {
        // 1. Store
        $response = $this->post(route('subject-categories.store'), [
            'school_branch_id' => $this->branch->id,
            'code' => 'KEJURUAN',
            'name' => 'Muatan Kejuruan',
            'order' => 1,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('subject_categories', [
            'school_branch_id' => $this->branch->id,
            'code' => 'KEJURUAN',
            'name' => 'Muatan Kejuruan',
        ]);

        $category = SubjectCategory::where('code', 'KEJURUAN')->first();

        // 2. Update
        $updateResponse = $this->put(route('subject-categories.update', $category->id), [
            'name' => 'Muatan Kejuruan & Vokasi',
        ]);
        $updateResponse->assertSessionHasNoErrors();
        $this->assertEquals('Muatan Kejuruan & Vokasi', $category->fresh()->name);

        // 3. Destroy
        $destroyResponse = $this->delete(route('subject-categories.destroy', $category->id));
        $destroyResponse->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('subject_categories', ['id' => $category->id]);
    }

    public function test_can_manage_difficulty_levels_and_seed_defaults(): void
    {
        $response = $this->post(route('material-difficulty-levels.seed-defaults'), [
            'school_branch_id' => $this->branch->id,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('material_difficulty_levels', [
            'school_branch_id' => $this->branch->id,
            'code' => 'EASY',
        ]);
    }

    public function test_can_add_item_to_learning_material(): void
    {
        $this->withoutExceptionHandling();
        $diffLevel = MaterialDifficultyLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Dasar / Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $this->branch->id,
            'code' => 'MAT-ITM',
            'name' => 'Matematika Item',
            'type' => 'wajib',
            'order' => 1,
        ]);

        $material = LearningMaterial::create([
            'school_branch_id' => $this->branch->id,
            'subject_id' => $subject->id,
            'uploaded_by' => $this->adminUser->id,
            'title' => 'Bab 1 Bilangan',
        ]);

        $response = $this->post(route('learning-materials.items.store', $material->id), [
            'material_difficulty_level_id' => $diffLevel->id,
            'title' => 'Pengenalan Bilangan Positif',
            'type' => 'dokumen',
            'requires_previous_level' => false,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('learning_material_items', [
            'learning_material_id' => $material->id,
            'material_difficulty_level_id' => $diffLevel->id,
            'title' => 'Pengenalan Bilangan Positif',
        ]);
    }
}


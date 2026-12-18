<?php

namespace Tests\Feature;

use App\Models\EvaluationCriterion;
use App\Models\GradeLevel;
use App\Models\MaterialDifficultyLevel;
use App\Models\SchoolBranch;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Wave13FormRequestValidationTest extends TestCase
{
    use RefreshDatabase;

    protected User $superadmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->superadmin = User::factory()->create();
        $this->superadmin->assignRole('Superadmin');
    }

    public function test_material_difficulty_level_and_grade_level_form_requests_validate_and_persist(): void
    {
        $branch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            [
                'name' => 'Pusat',
                'type' => 'pusat',
                'curriculum_mode' => 'shared_from_center',
                'is_active' => true,
            ]
        );

        $this->actingAs($this->superadmin)->post(route('material-difficulty-levels.seed-defaults'), [
            'school_branch_id' => $branch->id,
        ])->assertRedirect();

        $level = MaterialDifficultyLevel::firstOrFail();

        $this->actingAs($this->superadmin)->put(route('material-difficulty-levels.update', $level->id), [
            'name' => 'Dasar Revisi',
            'rank_order' => 1,
            'is_active' => true,
        ])->assertRedirect();
        $this->assertEquals('Dasar Revisi', $level->fresh()->name);

        $invalidGrade = $this->actingAs($this->superadmin)->post(route('academic.grade-levels.store'), []);
        $invalidGrade->assertSessionHasErrors(['name', 'level_number']);

        $this->actingAs($this->superadmin)->post(route('academic.grade-levels.store'), [
            'name' => 'Kelas 9',
            'level_number' => 9,
        ])->assertRedirect();

        $grade = GradeLevel::where('level_number', 9)->firstOrFail();

        $this->actingAs($this->superadmin)->put(route('academic.grade-levels.update', $grade->id), [
            'name' => 'Kelas 9 Unggulan',
            'level_number' => 9,
        ])->assertRedirect();
        $this->assertEquals('Kelas 9 Unggulan', $grade->fresh()->name);
    }

    public function test_evaluation_criterion_form_request_validates_and_persists(): void
    {
        $invalid = $this->actingAs($this->superadmin)->post(route('evaluation-criteria.store'), []);
        $invalid->assertSessionHasErrors(['name', 'weight']);

        $this->actingAs($this->superadmin)->post(route('evaluation-criteria.store'), [
            'name' => 'Kemandirian',
            'code' => 'kmd',
            'weight' => 40,
            'is_active' => true,
        ])->assertRedirect();

        $criterion = EvaluationCriterion::where('code', 'KMD')->firstOrFail();

        $this->actingAs($this->superadmin)->put(route('evaluation-criteria.update', $criterion->id), [
            'name' => 'Kemandirian Siswa',
            'code' => 'kmd',
            'weight' => 50,
            'is_active' => true,
        ])->assertRedirect();
        $this->assertEquals('Kemandirian Siswa', $criterion->fresh()->name);
    }
}

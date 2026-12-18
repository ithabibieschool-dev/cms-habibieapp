<?php

namespace Tests\Feature;

use App\Models\SchoolBranch;
use App\Services\SchoolBranchService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolBranchServiceTest extends TestCase
{
    use RefreshDatabase;

    protected SchoolBranchService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = app(SchoolBranchService::class);
    }

    public function test_can_create_update_and_list_branches(): void
    {
        $branch = $this->service->createBranch([
            'name' => 'Cabang Surabaya Barat',
            'code' => 'sby-01',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'shared_from_center',
            'head_name' => 'Bambang Sudirman, M.Si',
            'is_active' => true,
        ]);

        $this->assertEquals('SBY-01', $branch->code); // Auto-uppercase code
        $this->assertDatabaseHas('school_branches', ['code' => 'SBY-01']);

        // Update
        $updated = $this->service->updateBranch($branch->id, [
            'name' => 'Cabang Surabaya Pusat',
            'code' => 'SBY-01',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'independent',
            'head_name' => 'Bambang Sudirman, M.Si',
            'is_active' => false,
        ]);

        $this->assertEquals('Cabang Surabaya Pusat', $updated->name);
        $this->assertEquals('independent', $updated->curriculum_mode);
        $this->assertFalse($updated->is_active);

        // List
        $all = $this->service->getAllBranches();
        $this->assertTrue($all->contains('code', 'SBY-01'));

        $activeOnly = $this->service->getAllBranches(activeOnly: true);
        $this->assertFalse($activeOnly->contains('code', 'SBY-01'));
    }

    public function test_cannot_delete_pusat_branch(): void
    {
        $pusat = SchoolBranch::where('type', 'pusat')->first();
        $this->assertNotNull($pusat);

        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Cabang Utama/Pusat tidak dapat dihapus');

        $this->service->deleteBranch($pusat->id);
    }

    public function test_can_delete_non_pusat_branch(): void
    {
        $branch = $this->service->createBranch([
            'name' => 'Cabang Sementara',
            'code' => 'TMP-01',
            'type' => 'cabang_sekolah',
            'is_active' => true,
        ]);

        $this->service->deleteBranch($branch->id);

        $this->assertDatabaseMissing('school_branches', [
            'id' => $branch->id,
        ]);
    }

    public function test_can_get_and_update_institution_structure_settings(): void
    {
        $settings = $this->service->getInstitutionStructureSettings();

        $this->assertArrayHasKey('institution_structure_type', $settings);
        $this->assertArrayHasKey('allow_cross_branch_teaching', $settings);
        $this->assertArrayHasKey('allow_student_branch_transfer', $settings);
        $this->assertArrayHasKey('enable_branch_switcher', $settings);

        $this->service->updateInstitutionStructureSettings([
            'institution_structure_type' => 'school_and_tutoring',
            'allow_cross_branch_teaching' => true,
            'allow_student_branch_transfer' => false,
            'enable_branch_switcher' => true,
        ]);

        $updated = $this->service->getInstitutionStructureSettings();
        $this->assertEquals('school_and_tutoring', $updated['institution_structure_type']);
        $this->assertTrue($updated['allow_cross_branch_teaching']);
        $this->assertFalse($updated['allow_student_branch_transfer']);
        $this->assertTrue($updated['enable_branch_switcher']);
    }
}


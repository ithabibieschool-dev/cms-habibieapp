<?php

namespace Tests\Feature;

use App\Models\SchoolBranch;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolBranchModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_migration_automatically_seeds_default_pusat_branch(): void
    {
        // When migrations run, the default pusat branch should be created automatically
        $pusat = SchoolBranch::where('type', 'pusat')->first();

        $this->assertNotNull($pusat, 'Default pusat branch must be seeded during migration');
        $this->assertEquals('PST', $pusat->code);
        $this->assertEquals('pusat', $pusat->type);
        $this->assertTrue($pusat->is_active);
    }

    public function test_can_create_school_branch_and_tutoring_unit(): void
    {
        $branch = SchoolBranch::create([
            'name' => 'Cabang Dago Bandung',
            'code' => 'BDG-01',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'shared_from_center',
            'address' => 'Jl. Ir. H. Juanda No. 123, Bandung',
            'phone' => '022-1234567',
            'email' => 'bandung@sekolah.sch.id',
            'head_name' => 'Drs. Supriyadi, M.Pd',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('school_branches', [
            'code' => 'BDG-01',
            'name' => 'Cabang Dago Bandung',
            'type' => 'cabang_sekolah',
        ]);

        $tutoring = SchoolBranch::create([
            'name' => 'Unit Bimbel & Privat Prestasi',
            'code' => 'BMB-01',
            'type' => 'tempat_les',
            'curriculum_mode' => 'independent',
            'address' => 'Gedung C Lantai 2',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('school_branches', [
            'code' => 'BMB-01',
            'type' => 'tempat_les',
            'curriculum_mode' => 'independent',
        ]);
    }

    public function test_scopes_active_and_pusat(): void
    {
        SchoolBranch::create([
            'name' => 'Cabang Surabaya',
            'code' => 'SBY-01',
            'type' => 'cabang_sekolah',
            'is_active' => false,
        ]);

        $activeBranches = SchoolBranch::active()->get();
        $this->assertFalse($activeBranches->contains('code', 'SBY-01'));

        $pusat = SchoolBranch::pusat()->first();
        $this->assertNotNull($pusat);
        $this->assertEquals('pusat', $pusat->type);
    }
}


<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use App\Services\AcademicService;
use App\Services\SchoolBranchService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MultiBranchServicesTest extends TestCase
{
    use RefreshDatabase;

    protected AcademicService $academicService;
    protected SchoolBranchService $branchService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->academicService = app(AcademicService::class);
        $this->branchService = app(SchoolBranchService::class);
    }

    public function test_create_and_filter_classes_by_branch(): void
    {
        $pusat = SchoolBranch::pusat()->first();

        $cabangBali = $this->branchService->createBranch([
            'name' => 'Cabang Denpasar Bali',
            'code' => 'DPS-01',
            'type' => 'cabang_sekolah',
            'is_active' => true,
        ]);

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        // Create class in Pusat
        $classPusat = $this->academicService->createSchoolClass([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'school_branch_id' => $pusat->id,
            'name' => '10-IPA-Pusat',
            'capacity' => 30,
        ]);

        // Create class in Bali
        $classBali = $this->academicService->createSchoolClass([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'school_branch_id' => $cabangBali->id,
            'name' => '10-IPA-Bali',
            'capacity' => 25,
        ]);

        $allClasses = $this->academicService->getClassesForAcademicYear($year->id);
        $this->assertEquals(2, $allClasses->count());

        $baliClasses = $this->academicService->getClassesForAcademicYear($year->id, $cabangBali->id);
        $this->assertEquals(1, $baliClasses->count());
        $this->assertEquals('10-IPA-Bali', $baliClasses->first()->name);
        $this->assertEquals('DPS-01', $baliClasses->first()->branch->code);
    }

    public function test_cannot_delete_branch_with_registered_classes_or_students(): void
    {
        $branch = $this->branchService->createBranch([
            'name' => 'Cabang Medan',
            'code' => 'MDN-01',
            'type' => 'cabang_sekolah',
            'is_active' => true,
        ]);

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Kelas 7',
            'level_number' => 7,
        ]);

        $class = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'school_branch_id' => $branch->id,
            'name' => '7-A Medan',
            'capacity' => 30,
        ]);

        // Trying to delete branch with class should throw
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('masih memiliki data rombel/kelas');
        $this->branchService->deleteBranch($branch->id);
    }

    public function test_assign_employee_to_branch_service_helper(): void
    {
        $pusat = SchoolBranch::pusat()->first();
        $tutoring = $this->branchService->createBranch([
            'name' => 'Unit Les Privat',
            'code' => 'LES-99',
            'type' => 'tempat_les',
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $user->id,
            'nip' => 'TCH-088',
            'name' => 'Nurul Hidayah, S.Pd',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);

        // Assign to pusat as primary
        $this->branchService->assignEmployeeToBranch($employee->id, $pusat->id, isPrimary: true, role: 'Wali Kelas');

        // Assign to tutoring as secondary
        $this->branchService->assignEmployeeToBranch($employee->id, $tutoring->id, isPrimary: false, role: 'Tutor Privat');

        $this->assertEquals(2, $employee->fresh()->branches->count());
        $this->assertEquals($pusat->id, $employee->fresh()->primaryBranch->id);
    }
}


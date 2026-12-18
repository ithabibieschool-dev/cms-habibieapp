<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MultiBranchRelationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_school_class_and_student_belong_to_branch(): void
    {
        $pusat = SchoolBranch::pusat()->first();
        $this->assertNotNull($pusat);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $cabangBandung = SchoolBranch::create([
            'name' => 'Cabang Bandung',
            'code' => 'BDG-01',
            'type' => 'cabang_sekolah',
            'is_active' => true,
        ]);

        $classPusat = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'school_branch_id' => $pusat->id,
            'name' => '10-IPA-Pusat',
            'capacity' => 30,
        ]);

        $classBandung = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'school_branch_id' => $cabangBandung->id,
            'name' => '10-IPA-Bandung',
            'capacity' => 30,
        ]);

        $this->assertEquals($pusat->id, $classPusat->branch->id);
        $this->assertEquals($cabangBandung->id, $classBandung->branch->id);

        $student = Student::create([
            'current_class_id' => $classBandung->id,
            'school_branch_id' => $cabangBandung->id,
            'name' => 'Rizky Pratama',
            'gender' => 'L',
            'birth_date' => '2010-03-15',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $this->assertEquals($cabangBandung->id, $student->branch->id);
        $this->assertTrue($cabangBandung->students->contains($student));
        $this->assertTrue($cabangBandung->schoolClasses->contains($classBandung));
    }

    public function test_employee_can_be_assigned_to_multiple_branches(): void
    {
        $pusat = SchoolBranch::pusat()->first();
        $tutoring = SchoolBranch::create([
            'name' => 'Unit Bimbel Prestasi',
            'code' => 'BMB-01',
            'type' => 'tempat_les',
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $user->id,
            'nip' => 'GUR-001',
            'name' => 'Dr. Hendra Gunawan',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        // Assign to Pusat as primary, and Tutoring as secondary
        $employee->branches()->attach($pusat->id, ['is_primary' => true, 'role_in_branch' => 'Guru Matematika']);
        $employee->branches()->attach($tutoring->id, ['is_primary' => false, 'role_in_branch' => 'Tutor SBMPTN']);

        $this->assertEquals(2, $employee->branches()->count());
        $this->assertEquals($pusat->id, $employee->primaryBranch?->id);
        $this->assertTrue($tutoring->employees->contains($employee));
    }
}


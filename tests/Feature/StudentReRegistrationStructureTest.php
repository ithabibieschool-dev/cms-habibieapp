<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentReRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentReRegistrationStructureTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_student_re_registration_with_proper_relations_and_casts(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Kampus Pusat', 'type' => 'pusat']);
        $user = User::factory()->create(['name' => 'Kepala Sekolah']);
        $operator = User::factory()->create(['name' => 'Staf Tata Usaha']);

        $yearOld = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-14',
            'end_date' => '2026-06-25',
            'is_active' => true,
        ]);

        $yearNew = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-26',
            'end_date' => '2027-06-26',
            'is_active' => false,
        ]);

        $grade10 = GradeLevel::create([
            'school_branch_id' => $branch->id,
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $grade11 = GradeLevel::create([
            'school_branch_id' => $branch->id,
            'name' => 'Kelas 11',
            'level_number' => 11,
        ]);

        $classOld = SchoolClass::create([
            'academic_year_id' => $yearOld->id,
            'grade_level_id' => $grade10->id,
            'name' => '10-IPA-1',
            'capacity' => 30,
        ]);

        $classNew = SchoolClass::create([
            'academic_year_id' => $yearNew->id,
            'grade_level_id' => $grade11->id,
            'name' => '11-IPA-1',
            'capacity' => 30,
        ]);

        $student = Student::create([
            'school_branch_id' => $branch->id,
            'current_class_id' => $classOld->id,
            'nis' => 'NIS-2025-001',
            'nisn' => '0012345678',
            'name' => 'Muhammad Bilal Arkananta',
            'gender' => 'L',
            'status' => 'aktif',
        ]);

        $reReg = StudentReRegistration::create([
            'student_id' => $student->id,
            'from_academic_year_id' => $yearOld->id,
            'to_academic_year_id' => $yearNew->id,
            'from_class_id' => $classOld->id,
            'to_class_id' => $classNew->id,
            'academic_status' => 'naik_kelas',
            'financial_status' => 'dispensation',
            'unpaid_invoices_count' => 2,
            'total_arrears_amount' => 1500000,
            'dispensation_reason' => 'Orang tua menunggu pencairan dana kantor tanggal 25',
            'dispensation_document' => 're-registrations/dispensations/surat_perjanjian.pdf',
            'dispensation_target_date' => '2026-11-25',
            'approved_by' => $user->id,
            'approved_at' => now(),
            'registration_status' => 'completed',
            'notes' => 'Telah diverifikasi berkas komitmen bermeterai',
            'processed_by' => $operator->id,
            'completed_at' => now(),
        ]);

        $this->assertDatabaseHas('student_re_registrations', [
            'id' => $reReg->id,
            'student_id' => $student->id,
            'academic_status' => 'naik_kelas',
            'financial_status' => 'dispensation',
        ]);

        // Verifikasi relasi Eloquent
        $this->assertEquals($student->id, $reReg->student->id);
        $this->assertEquals($yearOld->id, $reReg->fromAcademicYear->id);
        $this->assertEquals($yearNew->id, $reReg->toAcademicYear->id);
        $this->assertEquals($classOld->id, $reReg->fromClass->id);
        $this->assertEquals($classNew->id, $reReg->toClass->id);
        $this->assertEquals($user->id, $reReg->approver->id);
        $this->assertEquals($operator->id, $reReg->processor->id);

        // Verifikasi casting tipe data
        $this->assertSame(2, $reReg->unpaid_invoices_count);
        $this->assertEquals(1500000.0, (float) $reReg->total_arrears_amount);
        $this->assertEquals('2026-11-25', $reReg->dispensation_target_date->format('Y-m-d'));
        $this->assertNotNull($reReg->approved_at);
        $this->assertNotNull($reReg->completed_at);
    }
}


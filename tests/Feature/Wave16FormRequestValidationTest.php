<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\OfficialLetter;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Subject;
use App\Models\TrialClass;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class Wave16FormRequestValidationTest extends TestCase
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

    public function test_learning_preparation_student_enrollment_and_subject_bulk_form_requests(): void
    {
        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'Kelas 11', 'level_number' => 11]);
        $class = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '11-A',
            'capacity' => 30,
        ]);
        $student = Student::create([
            'name' => 'Siswa Penempatan',
            'gender' => 'L',
            'nis' => '11001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $this->actingAs($this->superadmin)->post(route('learning-preparation.assign-students'), [
            'student_ids' => [$student->id],
            'school_class_id' => $class->id,
            'verified_obligations' => true,
        ])->assertRedirect();
        $this->assertEquals($class->id, $student->fresh()->current_class_id);

        $subject = Subject::create(['code' => 'KIM-11', 'name' => 'Kimia']);

        $this->actingAs($this->superadmin)->post(route('students.subject-enrollments.store', $student->id), [
            'enrollment_type' => 'exempt',
            'replaced_subject_id' => $subject->id,
            'notes' => 'Bebas mapel',
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->post(route('subjects.bulk-store'), [
            'type' => 'reguler',
            'hours_per_week' => 3,
            'is_active' => true,
            'items' => [
                ['school_class_id' => $class->id, 'code' => 'BIO-11', 'name' => 'Biologi'],
            ],
        ])->assertRedirect();
        $this->assertDatabaseHas('subjects', ['code' => 'BIO-11']);
    }

    public function test_official_letter_role_competency_and_trial_diagnostic_form_requests(): void
    {
        $letter = OfficialLetter::create([
            'letter_number' => '001/SK/2026',
            'letter_type' => 'surat_keterangan',
            'title' => 'Surat Keterangan Aktif',
            'signatory_name' => 'Dr. Ahmad',
            'signatory_title' => 'Kepala Sekolah',
            'letter_date' => '2026-12-09',
            'status' => 'terbit',
        ]);

        $this->actingAs($this->superadmin)->post(route('letters.cancel', $letter->id), [
            'reason' => 'Revisi data penerima',
        ])->assertRedirect();
        $this->assertEquals('batal', $letter->fresh()->status);

        $role = Role::findByName('Admin');
        $this->actingAs($this->superadmin)->put(route('roles.update', $role->id), [
            'permissions' => ['students.view'],
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->getJson(route('academic.teachers.match-query', [
            'limit' => 5,
        ]))->assertOk();

        $employee = Employee::create([
            'nip' => 'EMP-160',
            'name' => 'Guru Diagnostik',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'join_date' => '2025-01-01',
        ]);
        $trialClass = TrialClass::create([
            'registration_number' => 'TRL-202612-0160',
            'student_name' => 'Calon Siswa 16',
            'gender' => 'P',
            'parent_name' => 'Ibu 16',
            'parent_phone' => '081234567890',
            'learning_type' => 'reguler',
            'status' => 'terjadwal',
        ]);

        $this->actingAs($this->superadmin)->post(route('trial-classes.select-teacher', $trialClass->id), [
            'employee_id' => $employee->id,
        ])->assertRedirect();
        $this->assertEquals($employee->id, $trialClass->fresh()->assigned_teacher_id);
    }
}

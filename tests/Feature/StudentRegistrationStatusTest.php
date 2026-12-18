<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentRegistrationStatusTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_student_without_class_gets_belum_ada_kelas_status_and_promotes_when_assigned(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');
        $this->actingAs($admin);

        $branch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            [
                'name' => 'Habibie School Pusat',
                'type' => 'pusat',
                'curriculum_mode' => 'integrated',
                'is_active' => true,
            ]
        );

        $year = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Tingkat 7',
            'level_number' => 7,
        ]);

        $class = SchoolClass::create([
            'school_branch_id' => $branch->id,
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '7A',
            'capacity' => 30,
        ]);

        // 1. Register student without class -> status becomes belum_ada_kelas
        $createRes = $this->post(route('students.store'), [
            'name' => 'Siswa Baru Tanpa Kelas',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'school_branch_id' => $branch->id,
            'status' => 'aktif',
            'current_class_id' => null,
        ]);

        $createRes->assertRedirect(route('students.index'));
        $student = Student::where('name', 'Siswa Baru Tanpa Kelas')->firstOrFail();
        $this->assertSame('belum_ada_kelas', $student->status);

        // 2. Assign class -> status automatically becomes aktif
        $updateRes = $this->put(route('students.update', $student->id), [
            'name' => 'Siswa Baru Tanpa Kelas',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'school_branch_id' => $branch->id,
            'status' => 'belum_ada_kelas',
            'current_class_id' => $class->id,
        ]);

        $updateRes->assertRedirect();
        $student->refresh();
        $this->assertSame('aktif', $student->status);
        $this->assertSame($class->id, $student->current_class_id);
    }

    public function test_learning_preparation_placement_validates_unpaid_invoices_and_allows_dispensation(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');
        $this->actingAs($admin);

        $branch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            [
                'name' => 'Habibie School Pusat',
                'type' => 'pusat',
                'curriculum_mode' => 'integrated',
                'is_active' => true,
            ]
        );

        $year = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Tingkat 7',
            'level_number' => 7,
        ]);

        $class = SchoolClass::create([
            'school_branch_id' => $branch->id,
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '7B',
            'capacity' => 30,
        ]);

        $student = Student::create([
            'name' => 'Murid Tunggakan',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'school_branch_id' => $branch->id,
            'status' => 'belum_ada_kelas',
            'current_class_id' => null,
        ]);

        \App\Models\StudentInvoice::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'invoice_number' => 'INV-TEST-001',
            'title' => 'SPP Juli 2025',
            'invoice_date' => now()->toDateString(),
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
            'due_date' => now()->addDays(7)->toDateString(),
        ]);

        // 0. Verify LearningPreparation index loads cleanly with unpaid invoice data
        $indexRes = $this->get(route('learning-preparation.index'));
        $indexRes->assertOk();
        $indexRes->assertInertia(fn($page) =>
            $page->component('LearningPreparation/Index')
                ->where('students.0.unpaid_invoices_count', 1)
                ->where('students.0.unpaid_total_amount', 500000)
        );

        // 1. Blocked if verified_obligations is missing or unpaid without dispensation
        $blocked = $this->post(route('learning-preparation.assign-students'), [
            'student_ids' => [$student->id],
            'school_class_id' => $class->id,
            'verified_obligations' => true,
            'allow_dispensation' => false,
        ]);
        $blocked->assertSessionHasErrors('allow_dispensation');

        // 2. Allowed with dispensation + reason, and promotes status to aktif
        $allowed = $this->post(route('learning-preparation.assign-students'), [
            'student_ids' => [$student->id],
            'school_class_id' => $class->id,
            'verified_obligations' => true,
            'allow_dispensation' => true,
            'dispensation_reason' => 'Janji bayar orang tua tanggal 10',
        ]);
        $allowed->assertSessionHasNoErrors();

        $student->refresh();
        $this->assertSame($class->id, $student->current_class_id);
        $this->assertSame('aktif', $student->status);
    }
}

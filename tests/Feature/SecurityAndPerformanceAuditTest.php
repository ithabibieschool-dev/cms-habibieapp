<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentPortfolio;
use App\Models\User;
use App\Services\ParentPortalService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityAndPerformanceAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_read_only_teacher_cannot_mutate_or_delete_students_or_employees(): void
    {
        $teacher = User::factory()->create();
        $teacher->assignRole('Guru'); // Has students.view & staff.view, NOT students.manage or staff.manage

        $student = Student::create([
            'name' => 'Siswa Uji',
            'gender' => 'L',
            'nis' => '998877',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        // Teacher can view students index
        $this->actingAs($teacher)->get(route('students.index'))->assertOk();

        // Teacher cannot delete or create student
        $this->actingAs($teacher)->delete(route('students.destroy', $student->id))->assertForbidden();
        $this->actingAs($teacher)->post(route('students.store'), [
            'name' => 'Hacker Student',
        ])->assertForbidden();
    }

    public function test_unlinked_parent_account_does_not_leak_other_students_in_parent_portal(): void
    {
        $student = Student::create([
            'name' => 'Anak Orang Lain',
            'gender' => 'P',
            'nis' => '112233',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $realParent = User::factory()->create();
        $realParent->assignRole('Orang Tua');
        $realParent->children()->attach($student->id);

        $unlinkedParent = User::factory()->create();
        $unlinkedParent->assignRole('Orang Tua');

        $service = app(ParentPortalService::class);
        $available = $service->getAvailableStudents($unlinkedParent);

        $this->assertCount(0, $available);
    }

    public function test_admin_cannot_delete_or_reset_password_of_superadmin_account(): void
    {
        $superadmin = User::factory()->create(['email' => 'super@sekolah.sch.id']);
        $superadmin->assignRole('Superadmin');

        $admin = User::factory()->create(['email' => 'admin2@sekolah.sch.id']);
        $admin->assignRole('Admin');

        $this->actingAs($admin)
            ->delete(route('users.destroy', $superadmin->id))
            ->assertForbidden();

        $this->actingAs($admin)
            ->patch(route('users.reset-password', $superadmin->id), [
                'password' => 'newpassword123',
            ])
            ->assertForbidden();
    }

    public function test_student_cannot_view_or_delete_another_students_portfolio(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);

        $userA = User::factory()->create();
        $userA->assignRole('Siswa');
        $studentA = Student::create([
            'user_id' => $userA->id,
            'name' => 'Siswa A',
            'gender' => 'L',
            'nis' => '1001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $userB = User::factory()->create();
        $userB->assignRole('Siswa');
        $studentB = Student::create([
            'user_id' => $userB->id,
            'name' => 'Siswa B',
            'gender' => 'P',
            'nis' => '1002',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $portfolioB = StudentPortfolio::create([
            'student_id' => $studentB->id,
            'academic_year_id' => $academicYear->id,
            'title' => 'Karya Ilmiah Siswa B',
            'category' => 'proyek_sains',
            'activity_date' => '2026-10-29',
            'status' => 'diserahkan',
        ]);

        // Siswa A tries to view or delete Siswa B's portfolio -> 403 Forbidden
        $this->actingAs($userA)->get(route('portfolios.show', $portfolioB->id))->assertForbidden();
        $this->actingAs($userA)->delete(route('portfolios.destroy', $portfolioB->id))->assertForbidden();
    }

    public function test_dashboard_renders_cleanly_for_admin_and_student_without_subquery_limit_errors(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);

        $studentUser = User::factory()->create();
        $studentUser->assignRole('Siswa');
        Student::create([
            'user_id' => $studentUser->id,
            'name' => 'Siswa Dashboard',
            'gender' => 'L',
            'nis' => '2001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $adminUser = User::factory()->create();
        $adminUser->assignRole('Superadmin');

        $this->actingAs($adminUser)->get(route('dashboard'))->assertOk();
        $this->actingAs($studentUser)->get(route('dashboard'))->assertOk();
    }
}


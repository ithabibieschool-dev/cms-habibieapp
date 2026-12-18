<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\TrialClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TrialClassFormRequestValidationTest extends TestCase
{
    use RefreshDatabase;

    protected User $staffUser;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('admissions.manage');
        $adminRole = Role::findOrCreate('admin');
        $adminRole->givePermissionTo(['admissions.manage']);

        $this->staffUser = User::factory()->create();
        $this->staffUser->assignRole($adminRole);
    }

    public function test_store_trial_class_validates_required_fields_via_form_request(): void
    {
        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.store'), []);

        $response->assertSessionHasErrors([
            'student_name',
            'gender',
            'parent_name',
            'parent_phone',
        ]);
    }

    public function test_store_trial_class_succeeds_with_valid_payload(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 1',
            'level_number' => 1,
        ]);

        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.store'), [
            'academic_year_id' => $academicYear->id,
            'student_name' => 'Budi Santoso',
            'gender' => 'L',
            'target_grade_level_id' => $gradeLevel->id,
            'learning_type' => 'reguler',
            'parent_name' => 'Ahmad Santoso',
            'parent_phone' => '081234567890',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('trial_classes', [
            'student_name' => 'Budi Santoso',
            'parent_name' => 'Ahmad Santoso',
            'learning_type' => 'reguler',
        ]);
    }

    public function test_schedule_trial_class_sanitizes_empty_optional_fields_and_validates(): void
    {
        $trialClass = TrialClass::create([
            'registration_number' => 'TRL-202612-0001',
            'student_name' => 'Siti Aminah',
            'gender' => 'P',
            'parent_name' => 'Hasan',
            'parent_phone' => '081299988877',
            'learning_type' => 'reguler',
            'status' => 'pendaftaran',
        ]);

        $employee = Employee::create([
            'nip' => 'EMP-001',
            'name' => 'Guru Trial',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'join_date' => '2025-01-01',
        ]);

        $response = $this->actingAs($this->staffUser)->patch(
            route('trial-classes.schedule', $trialClass->id),
            [
                'assigned_teacher_id' => $employee->id,
                'assigned_teacher_2_id' => '',
                'room_id' => '',
                'session_type' => '',
                'scheduled_date' => '2026-12-15',
                'scheduled_time_start' => '09:00',
                'scheduled_time_end' => '10:00',
            ]
        );

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $trialClass->refresh();
        $this->assertEquals($employee->id, $trialClass->assigned_teacher_id);
        $this->assertNull($trialClass->room_id);
        $this->assertEquals('tatap_muka', $trialClass->session_type);
    }

    public function test_store_aspect_setting_validates_type_via_form_request(): void
    {
        $response = $this->actingAs($this->staffUser)->post(
            route('trial-class-aspects.store'),
            [
                'title' => 'Fokus Belajar',
                'type' => 'invalid_type',
            ]
        );

        $response->assertSessionHasErrors(['type']);
    }
}

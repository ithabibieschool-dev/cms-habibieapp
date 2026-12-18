<?php

namespace Tests\Feature;

use App\Models\AcademicQuarter;
use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\Room;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Wave12FormRequestValidationTest extends TestCase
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

    public function test_school_branch_and_room_form_requests_validate_and_persist(): void
    {
        $invalidBranch = $this->actingAs($this->superadmin)->post(route('settings.branches.store'), []);
        $invalidBranch->assertSessionHasErrors(['name', 'code', 'type', 'curriculum_mode']);

        $storeBranch = $this->actingAs($this->superadmin)->post(route('settings.branches.store'), [
            'name' => 'Cabang Timur',
            'code' => ' cbg-tmr ',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'shared_from_center',
            'is_active' => true,
        ]);
        $storeBranch->assertRedirect();
        $branch = SchoolBranch::where('code', 'CBG-TMR')->firstOrFail();

        $updateBranch = $this->actingAs($this->superadmin)->put(route('settings.branches.update', $branch->id), [
            'name' => 'Cabang Timur Baru',
            'code' => 'cbg-tmr',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'independent',
            'is_active' => true,
        ]);
        $updateBranch->assertRedirect();
        $this->assertEquals('Cabang Timur Baru', $branch->fresh()->name);

        $structRes = $this->actingAs($this->superadmin)->post(route('settings.branches.structure'), [
            'institution_structure_type' => 'multi_branch',
            'allow_cross_branch_teaching' => true,
        ]);
        $structRes->assertRedirect();

        $roomRes = $this->actingAs($this->superadmin)->post(route('rooms.store'), [
            'school_branch_id' => $branch->id,
            'name' => 'Lab Komputer',
            'code' => 'LAB-01',
            'type' => 'laboratorium',
            'capacity' => 30,
        ]);
        $roomRes->assertRedirect();
        $room = Room::where('code', 'LAB-01')->firstOrFail();

        $roomUpdate = $this->actingAs($this->superadmin)->put(route('rooms.update', $room->id), [
            'school_branch_id' => $branch->id,
            'name' => 'Lab Komputer 2',
            'code' => 'LAB-01',
            'type' => 'laboratorium',
            'capacity' => 35,
        ]);
        $roomUpdate->assertRedirect();
        $this->assertEquals('Lab Komputer 2', $room->fresh()->name);
    }

    public function test_user_form_requests_validate_and_persist(): void
    {
        $storeRes = $this->actingAs($this->superadmin)->post(route('users.store'), [
            'name' => 'Staf Baru',
            'email' => 'staf.baru@example.com',
            'password' => 'Password123!',
            'role' => 'Admin',
        ]);
        $storeRes->assertRedirect();
        $user = User::where('email', 'staf.baru@example.com')->firstOrFail();

        $updateRes = $this->actingAs($this->superadmin)->put(route('users.update', $user->id), [
            'name' => 'Staf Updated',
            'email' => 'staf.baru@example.com',
            'role' => 'Admin',
        ]);
        $updateRes->assertRedirect();
        $this->assertEquals('Staf Updated', $user->fresh()->name);

        $resetRes = $this->actingAs($this->superadmin)->patch(route('users.reset-password', $user->id), [
            'password' => 'NewPassword123!',
        ]);
        $resetRes->assertRedirect();
    }

    public function test_academic_year_and_report_card_form_requests_validate_and_execute(): void
    {
        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $semester = Semester::create([
            'academic_year_id' => $year->id,
            'name' => 'Ganjil',
            'semester_number' => 1,
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);
        $quarter = AcademicQuarter::create([
            'academic_year_id' => $year->id,
            'semester_id' => $semester->id,
            'name' => 'Q1',
            'quarter_number' => 1,
            'start_date' => '2026-07-01',
            'end_date' => '2026-09-30',
            'is_active' => true,
        ]);

        $this->actingAs($this->superadmin)->put(route('academic.years.update', $year->id), [
            'name' => '2026/2027 Revisi',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->put(route('academic.semesters.update', $semester->id), [
            'name' => 'Ganjil Updated',
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->put(route('academic.quarters.update', $quarter->id), [
            'name' => 'Q1 Revisi',
        ])->assertRedirect();

        $grade = GradeLevel::create(['name' => 'Kelas 8', 'level_number' => 8]);
        $class = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '8-A',
            'capacity' => 30,
        ]);
        $subject = Subject::create(['code' => 'BIN-8', 'name' => 'Bahasa Indonesia']);
        $student = Student::create([
            'name' => 'Siswa Rapor',
            'gender' => 'L',
            'nis' => '80001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $class->id,
        ]);

        $this->actingAs($this->superadmin)->getJson(route('report-cards.subject-grades', [
            'class_id' => $class->id,
            'subject_id' => $subject->id,
            'semester_id' => $semester->id,
        ]))->assertOk();

        $this->actingAs($this->superadmin)->post(route('report-cards.lock-snapshot', $student->id), [
            'semester_id' => $semester->id,
        ])->assertRedirect();
    }
}

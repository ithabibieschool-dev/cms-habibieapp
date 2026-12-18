<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\Room;
use App\Models\Schedule;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MultiBranchRoomAndScheduleTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected SchoolBranch $pusatBranch;
    protected SchoolBranch $dirgantaraBranch;
    protected AcademicYear $academicYear;
    protected GradeLevel $gradeLevel;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->pusatBranch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            [
                'name' => 'Habibie School Pusat',
                'type' => 'pusat',
                'curriculum_mode' => 'integrated',
                'is_active' => true,
            ]
        );

        $this->dirgantaraBranch = SchoolBranch::create([
            'name' => 'Habibie Dirgantara',
            'code' => 'HBB-DGT',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'independent',
            'is_active' => true,
        ]);

        $this->academicYear = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $this->gradeLevel = GradeLevel::create([
            'name' => 'Tingkat 7',
            'level_number' => 7,
        ]);
    }

    public function test_can_create_room_associated_with_specific_branch(): void
    {
        $response = $this->from(route('rooms.index'))->post(route('rooms.store'), [
            'school_branch_id' => $this->dirgantaraBranch->id,
            'name' => 'Ruang Teori Dirgantara 101',
            'code' => 'RK-DGT-101',
            'type' => 'kelas_teori',
            'building' => 'Gedung Dirgantara Lt. 1',
            'capacity' => 30,
            'facilities' => 'AC, Smart TV',
            'description' => 'Ruangan cabang Dirgantara',
            'is_active' => true,
        ]);

        $response->assertRedirect(route('rooms.index'));

        $this->assertDatabaseHas('rooms', [
            'code' => 'RK-DGT-101',
            'school_branch_id' => $this->dirgantaraBranch->id,
            'name' => 'Ruang Teori Dirgantara 101',
        ]);
    }

    public function test_can_filter_rooms_by_branch(): void
    {
        Room::create([
            'school_branch_id' => $this->pusatBranch->id,
            'name' => 'Ruang Pusat A',
            'code' => 'PST-A',
            'type' => 'kelas_teori',
            'capacity' => 30,
            'is_active' => true,
        ]);

        Room::create([
            'school_branch_id' => $this->dirgantaraBranch->id,
            'name' => 'Ruang Dirgantara B',
            'code' => 'DGT-B',
            'type' => 'kelas_teori',
            'capacity' => 30,
            'is_active' => true,
        ]);

        $response = $this->get(route('rooms.index', ['branch_id' => $this->dirgantaraBranch->id]));
        $response->assertOk();
        $response->assertInertia(fn($page) =>
            $page->component('Room/Index')
                ->has('rooms', 1)
                ->where('rooms.0.code', 'DGT-B')
        );
    }

    public function test_can_filter_schedules_by_branch(): void
    {
        $subject = Subject::create([
            'code' => 'MAT-01',
            'name' => 'Matematika Dasar',
            'is_active' => true,
        ]);

        $teacher = Employee::create([
            'name' => 'Guru Pengampu',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $classPusat = SchoolClass::create([
            'school_branch_id' => $this->pusatBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '7-SMP Pusat',
            'capacity' => 30,
        ]);

        $classDirgantara = SchoolClass::create([
            'school_branch_id' => $this->dirgantaraBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '7-SMP Dirgantara',
            'capacity' => 30,
        ]);

        Schedule::create([
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $classPusat->id,
            'subject_id' => $subject->id,
            'employee_id' => $teacher->id,
            'day_of_week' => 'Senin',
            'start_time' => '07:30',
            'end_time' => '09:00',
            'is_active' => true,
        ]);

        Schedule::create([
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $classDirgantara->id,
            'subject_id' => $subject->id,
            'employee_id' => $teacher->id,
            'day_of_week' => 'Senin',
            'start_time' => '09:30',
            'end_time' => '11:00',
            'is_active' => true,
        ]);

        // Request filter branch Dirgantara
        $response = $this->get(route('schedules.index', [
            'branch_id' => $this->dirgantaraBranch->id,
            'academic_year_id' => $this->academicYear->id,
        ]));

        $response->assertOk();
        $response->assertInertia(fn($page) =>
            $page->component('Schedule/Index')
                ->has('schedules', 1)
                ->where('schedules.0.school_class_id', $classDirgantara->id)
        );
    }

    public function test_can_update_schedule_reducing_slots(): void
    {
        $subject = Subject::create([
            'code' => 'BIN-01',
            'name' => 'Bahasa Indonesia',
            'is_active' => true,
        ]);

        $schoolClass = SchoolClass::create([
            'school_branch_id' => $this->pusatBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '7-A',
            'capacity' => 30,
        ]);

        $schedule = Schedule::create([
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $schoolClass->id,
            'subject_id' => $subject->id,
            'employee_id' => null,
            'day_of_week' => 'Senin',
            'start_time' => '07:00',
            'end_time' => '09:15',
            'is_active' => true,
        ]);

        // Reduce 3 contiguous slots (07:00-09:15) to 2 contiguous slots (07:00-08:30)
        $response = $this->from(route('schedules.index'))
            ->put(route('schedules.update', $schedule->id), [
                'academic_year_id' => $this->academicYear->id,
                'school_class_id' => $schoolClass->id,
                'subject_id' => $subject->id,
                'employee_id' => '',
                'day_of_week' => 'Senin',
                'start_time' => '07:00',
                'end_time' => '08:30',
                'time_slots' => [
                    ['start_time' => '07:00', 'end_time' => '07:45'],
                ],
                'room_id' => '',
                'room' => '',
                'topic' => '',
                'notes' => '',
                'is_active' => true,
            ]);

        $response->assertRedirect(route('schedules.index'));
        $response->assertSessionHasNoErrors();

        $schedule->refresh();
        $this->assertSame('07:00', substr($schedule->start_time, 0, 5));
        $this->assertSame('07:45', substr($schedule->end_time, 0, 5));

        // Now split into 2 non-contiguous slots (JP 1 and JP 3)
        $splitResponse = $this->from(route('schedules.index'))
            ->put(route('schedules.update', $schedule->id), [
                'academic_year_id' => $this->academicYear->id,
                'school_class_id' => $schoolClass->id,
                'subject_id' => $subject->id,
                'employee_id' => '',
                'day_of_week' => 'Senin',
                'start_time' => '07:00',
                'end_time' => '09:15',
                'time_slots' => [
                    ['start_time' => '07:00', 'end_time' => '07:45'],
                    ['start_time' => '08:30', 'end_time' => '09:15'],
                ],
                'room_id' => '',
                'room' => '',
                'topic' => '',
                'notes' => '',
                'is_active' => true,
            ]);

        $splitResponse->assertRedirect(route('schedules.index'));
        $splitResponse->assertSessionHasNoErrors();

        $this->assertSame(2, Schedule::where('school_class_id', $schoolClass->id)->count());
    }
}

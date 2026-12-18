<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\Schedule;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScheduleWeeklyTopicTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_teacher_can_upsert_and_autofill_weekly_topics_for_own_schedule(): void
    {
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

        $subject = Subject::create([
            'code' => 'MAT-7',
            'name' => 'Matematika',
            'is_active' => true,
        ]);

        SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'name' => 'Bilangan Bulat',
            'code' => 'BAB-1',
            'order' => 1,
            'is_active' => true,
        ]);

        SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'name' => 'Aljabar Linear',
            'code' => 'BAB-2',
            'order' => 2,
            'is_active' => true,
        ]);

        $class = SchoolClass::create([
            'school_branch_id' => $branch->id,
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '7A',
            'capacity' => 30,
        ]);

        $teacherUser = User::factory()->create();
        $teacherUser->assignRole('Guru');
        $teacher = Employee::create([
            'user_id' => $teacherUser->id,
            'name' => 'Pak Budi',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $otherTeacher = Employee::create([
            'name' => 'Bu Sari',
            'gender' => 'P',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $ownSchedule = Schedule::create([
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'subject_id' => $subject->id,
            'employee_id' => $teacher->id,
            'day_of_week' => 'Senin',
            'start_time' => '07:00',
            'end_time' => '08:30',
            'is_active' => true,
        ]);

        $otherSchedule = Schedule::create([
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'subject_id' => $subject->id,
            'employee_id' => $otherTeacher->id,
            'day_of_week' => 'Selasa',
            'start_time' => '07:00',
            'end_time' => '08:30',
            'is_active' => true,
        ]);

        $this->actingAs($teacherUser);

        $currentMonday = Carbon::now()->startOfWeek(Carbon::MONDAY)->toDateString();

        // 1. Teacher can set weekly topic for own schedule
        $res = $this->from(route('dashboard'))->post(route('schedule-weekly-topics.upsert'), [
            'teaching_schedule_id' => $ownSchedule->id,
            'week_start_date' => $currentMonday,
            'topic' => 'Pengenalan Bilangan Bulat',
            'notes' => 'Bawa penggaris',
        ]);
        $res->assertRedirect(route('dashboard'));
        $res->assertSessionHasNoErrors();

        $this->assertDatabaseHas('schedule_weekly_topics', [
            'teaching_schedule_id' => $ownSchedule->id,
            'topic' => 'Pengenalan Bilangan Bulat',
        ]);

        // 2. Teacher cannot set weekly topic for another teacher's schedule
        $forbidden = $this->post(route('schedule-weekly-topics.upsert'), [
            'teaching_schedule_id' => $otherSchedule->id,
            'week_start_date' => $currentMonday,
            'topic' => 'Topik Orang Lain',
        ]);
        $forbidden->assertForbidden();

        // 3. Teacher can auto-fill upcoming weeks from SubjectTopic (without overwriting current week)
        $autoRes = $this->from(route('dashboard'))->post(route('schedule-weekly-topics.auto-fill'), [
            'teaching_schedule_id' => $ownSchedule->id,
            'week_start_date' => $currentMonday,
            'weeks_count' => 2,
            'overwrite' => false,
        ]);
        $autoRes->assertRedirect(route('dashboard'));

        $nextMonday = Carbon::parse($currentMonday)->addWeek()->toDateString();
        $this->assertDatabaseHas('schedule_weekly_topics', [
            'teaching_schedule_id' => $ownSchedule->id,
            'week_start_date' => $nextMonday,
            'topic' => 'Aljabar Linear',
        ]);
        $this->assertDatabaseHas('schedule_weekly_topics', [
            'teaching_schedule_id' => $ownSchedule->id,
            'week_start_date' => $currentMonday,
            'topic' => 'Pengenalan Bilangan Bulat',
        ]);

        // 4. Teacher can open own TeachingSession ("Buka Kelas") page, but not another teacher's
        $showRes = $this->get(route('teaching-sessions.show', [
            'schedule' => $ownSchedule->id,
            'date' => $currentMonday,
        ]));
        $showRes->assertOk();
        $showRes->assertInertia(fn($page) =>
            $page->component('TeachingSession/Show')
                ->where('schedule.id', $ownSchedule->id)
                ->where('weeklyTopic.topic', 'Pengenalan Bilangan Bulat')
        );

        $forbiddenShow = $this->get(route('teaching-sessions.show', $otherSchedule->id));
        $forbiddenShow->assertForbidden();
    }
}

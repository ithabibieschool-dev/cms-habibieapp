<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TeachingJournalSessionLockTest extends TestCase
{
    use RefreshDatabase;

    private User $teacherUser;
    private Employee $teacher;
    private SchoolClass $classA;
    private SchoolClass $classB;
    private Subject $subject;
    private Schedule $scheduleA;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->teacherUser = User::factory()->create(['name' => 'Guru Jurnal']);
        $this->teacherUser->assignRole('Guru');

        $this->teacher = Employee::create([
            'user_id' => $this->teacherUser->id,
            'name' => 'Guru Jurnal',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Kelas 5',
            'level_number' => 5,
        ]);

        $this->classA = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => 'Kelas 5A',
            'capacity' => 25,
        ]);

        $this->classB = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => 'Kelas 5B',
            'capacity' => 25,
        ]);

        $this->subject = Subject::create([
            'name' => 'IPA',
            'code' => 'IPA',
            'is_active' => true,
        ]);

        $this->scheduleA = Schedule::create([
            'academic_year_id' => $year->id,
            'school_class_id' => $this->classA->id,
            'subject_id' => $this->subject->id,
            'employee_id' => $this->teacher->id,
            'day_of_week' => 'senin',
            'start_time' => '08:00:00',
            'end_time' => '09:30:00',
            'is_active' => true,
        ]);
    }

    public function test_journal_page_locks_class_and_subject_from_teaching_session_and_blocks_unauthorized_class(): void
    {
        $res = $this->actingAs($this->teacherUser)->get(route('teaching-journals.index', [
            'school_class_id' => $this->classA->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-12-21',
            'teaching_schedule_id' => $this->scheduleA->id,
            'lock_class' => 1,
        ]));

        $res->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('TeachingJournal/Index')
            ->where('lockedSession.is_locked', true)
            ->where('lockedSession.teaching_schedule_id', $this->scheduleA->id)
            ->where('filters.school_class_id', $this->classA->id)
            ->where('filters.subject_id', $this->subject->id)
            ->has('classes', 1)
            ->has('subjects', 1)
        );

        // Halaman jurnal khusus jadwal mengajar (/teaching-sessions/{schedule}/journal)
        $sessionJournalRes = $this->actingAs($this->teacherUser)->get(route('teaching-sessions.journal', [
            'schedule' => $this->scheduleA->id,
            'date' => '2026-12-21',
        ]));

        $sessionJournalRes->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('TeachingJournal/Index')
            ->where('lockedSession.is_locked', true)
            ->where('lockedSession.teaching_schedule_id', $this->scheduleA->id)
            ->where('filters.school_class_id', $this->classA->id)
            ->where('filters.subject_id', $this->subject->id)
            ->where('filters.journal_date', '2026-12-21')
            ->has('classes', 1)
            ->has('subjects', 1)
        );

        // Tidak boleh mengirim teaching_schedule_id dengan kelas/mapel yang tidak sesuai jadwalnya
        $this->actingAs($this->teacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->classB->id,
            'subject_id' => $this->subject->id,
            'teaching_schedule_id' => $this->scheduleA->id,
            'journal_date' => '2026-12-21',
            'topic' => 'Materi Tidak Cocok',
            'duration_hours' => 2,
        ])->assertForbidden();

        // Tidak boleh membuka jurnal untuk kelas yang bukan kelas ajarnya
        $this->actingAs($this->teacherUser)->get(route('teaching-journals.index', [
            'school_class_id' => $this->classB->id,
        ]))->assertForbidden();

        // Tidak boleh menyimpan jurnal untuk kelas yang bukan kelas ajarnya
        $this->actingAs($this->teacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->classB->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-12-21',
            'topic' => 'Materi Ilegal',
            'duration_hours' => 2,
        ])->assertForbidden();
    }
}

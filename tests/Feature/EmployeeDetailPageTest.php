<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentLevelProgress;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TeacherEvaluation;
use App\Models\TopicLevel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class EmployeeDetailPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Setup permissions
        Permission::firstOrCreate(['name' => 'staff.view']);
        Permission::firstOrCreate(['name' => 'staff.manage']);
    }

    public function test_can_view_employee_detail_page(): void
    {
        // 1. Create User with staff.view permission
        $user = User::factory()->create();
        $user->givePermissionTo(['staff.view']);

        // 2. Create Master Academic Data
        $branch = SchoolBranch::create([
            'name' => 'Cabang Utama Jakarta',
            'code' => 'JKT01',
            'is_active' => true,
        ]);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027 Ganjil',
            'code' => '2026-1',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10 SMA',
            'level_number' => 10,
            'phase' => 'E',
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'name' => 'Fisika Terapan',
            'code' => 'FIS10',
            'school_branch_id' => $branch->id,
            'is_active' => true,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => 'Kinematika Gerak Lurus',
            'code' => 'KIN-01',
            'category' => 'akademik_umum',
            'order' => 1,
            'is_active' => true,
        ]);

        $topicLevel = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level 1: Konsep Kecepatan & Percepatan',
            'code' => 'KIN-L1',
            'rank_order' => 1,
            'teaching_scope' => 'mudah',
            'mastery_indicators' => 'Mampu menghitung kecepatan rata-rata dan GLB',
            'is_active' => true,
        ]);

        // 3. Create Teacher Employee
        $teacher = Employee::create([
            'name' => 'Drs. Bambang Sudarsono, M.Pd.',
            'nip' => '198501012010011005',
            'nuptk' => '8765432109876543',
            'nik' => '3271010101850002',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'email' => 'bambang.guru@sekolah.id',
            'phone' => '081234567890',
            'specialization_notes' => 'Ahli dalam visualisasi eksperimen fisika dan pendampingan olimpiade sains.',
            'teaching_styles' => ['Visual & Grafis', 'Kinestetik & Praktik'],
            'max_student_capacity' => 20,
            'join_date' => '2015-08-01',
            'is_active' => true,
        ]);

        // Attach Competencies
        $teacher->subjects()->attach($subject->id);
        $teacher->gradeLevels()->attach($gradeLevel->id);
        $teacher->topicLevels()->attach($topicLevel->id, ['notes' => 'Mentor inti persiapan lomba']);
        $teacher->branches()->attach($branch->id, ['is_primary' => true, 'role_in_branch' => 'Guru Fisika']);

        // 4. Create Homeroom Class & Schedule
        $room = \App\Models\Room::create([
            'school_branch_id' => $branch->id,
            'name' => 'Lab Fisika 1',
            'code' => 'LAB-FIS-01',
            'type' => 'laboratorium',
            'capacity' => 36,
            'is_active' => true,
        ]);

        $schoolClass = SchoolClass::create([
            'name' => '10-IPA-1',
            'grade_level_id' => $gradeLevel->id,
            'academic_year_id' => $academicYear->id,
            'school_branch_id' => $branch->id,
            'homeroom_teacher_id' => $teacher->id,
            'capacity' => 30,
        ]);

        $schedule = \App\Models\Schedule::create([
            'academic_year_id' => $academicYear->id,
            'school_class_id' => $schoolClass->id,
            'subject_id' => $subject->id,
            'employee_id' => $teacher->id,
            'day_of_week' => 'Senin',
            'start_time' => '08:00',
            'end_time' => '09:30',
            'room_id' => $room->id,
            'room' => $room->name,
            'is_active' => true,
        ]);

        // 5. Create Student and StudentLevelProgress
        $student = Student::create([
            'school_branch_id' => $branch->id,
            'name' => 'Ahmad Reza',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $schoolClass->id,
        ]);

        $progress = StudentLevelProgress::create([
            'student_id' => $student->id,
            'subject_id' => $subject->id,
            'grade_level_id' => $gradeLevel->id,
            'subject_topic_id' => $topic->id,
            'topic_level_id' => $topicLevel->id,
            'employee_id' => $teacher->id,
            'academic_year_id' => $academicYear->id,
            'status' => 'tuntas',
            'mastery_score' => 92.5,
            'started_at' => '2026-08-01',
            'completed_at' => '2026-08-20',
            'teacher_notes' => 'Siswa sangat cepat memahami konsep GLB dan GLBB.',
        ]);

        // 6. Request show page
        $response = $this->actingAs($user)->get(route('employees.show', $teacher->id));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Employee/Show')
            ->has('employee')
            ->where('employee.name', 'Drs. Bambang Sudarsono, M.Pd.')
            ->where('employee.nip', '198501012010011005')
            ->has('mentoredProgress', 1)
            ->where('mentoredProgress.0.mastery_score', 92.5)
            ->has('stats')
            ->where('stats.total_passed_topics', 1)
            ->where('stats.total_mentored_students', 1)
            ->where('stats.total_active_schedules', 1)
        );
    }
}

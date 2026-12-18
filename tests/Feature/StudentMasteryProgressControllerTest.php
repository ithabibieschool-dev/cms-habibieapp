<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Student;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentMasteryProgressControllerTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;
    private GradeLevel $grade10;
    private Subject $subject;
    private SubjectTopic $topic;
    private TopicLevel $levelEasy;
    private Employee $teacher;
    private Student $student;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'HIS-PST'], ['name' => 'Habibie Pusat', 'type' => 'pusat']);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->grade10 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        $this->subject = Subject::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $this->topic = SubjectTopic::create([
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->grade10->id,
            'name' => 'Aljabar',
            'code' => 'ALJ',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $this->levelEasy = TopicLevel::create([
            'subject_topic_id' => $this->topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Variabel Tunggal',
            'is_active' => true,
        ]);

        $this->teacher = Employee::create([
            'nip' => 'GUR-CTRL2',
            'name' => 'Ustadz Ilham',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $this->student = Student::create([
            'school_branch_id' => $this->branch->id,
            'nisn' => '9988776655',
            'nis' => 'NIS-99',
            'name' => 'Bilal bin Rabah',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'registration_date' => now(),
        ]);
    }

    public function test_can_view_and_update_student_mastery_progress_via_http(): void
    {
        // 1. Simpan progress via HTTP POST
        $postResponse = $this->post(route('students.mastery-progress.update', $this->student->id), [
            'topic_level_id' => $this->levelEasy->id,
            'status' => 'tuntas',
            'mastery_score' => 94.0,
            'employee_id' => $this->teacher->id,
            'teacher_notes' => 'Siswa sangat aktif dan menuntaskan tugas mandiri dengan baik',
        ]);

        $postResponse->assertRedirect();
        $postResponse->assertSessionHas('success');

        $this->assertDatabaseHas('student_level_progress', [
            'student_id' => $this->student->id,
            'topic_level_id' => $this->levelEasy->id,
            'status' => 'tuntas',
            'mastery_score' => 94.0,
        ]);

        // 2. Ambil data laporan via HTTP GET
        $getResponse = $this->getJson(route('students.mastery-progress.show', $this->student->id));
        $getResponse->assertOk();
        $getResponse->assertJsonStructure([
            'student',
            'summary' => [
                'total_mastered',
                'total_in_progress',
                'total_remedial',
                'total_tracked',
                'average_score',
            ],
            'subjects',
            'all_progress',
        ]);

        $this->assertEquals(1, $getResponse->json('summary.total_mastered'));
        $this->assertEquals(94.0, $getResponse->json('summary.average_score'));
    }
}


<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeacherCompetencyControllerTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;
    private Employee $teacher;
    private GradeLevel $gradeLevel;
    private Subject $subject;
    private TopicLevel $topicLevel;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Habibie School Pusat', 'type' => 'pusat']);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->teacher = Employee::create([
            'nip' => 'GUR-999',
            'name' => 'Ustadzah Siti Aminah, S.Pd.',
            'gender' => 'P',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);
        $this->teacher->branches()->attach($this->branch->id, ['is_primary' => true]);

        $this->gradeLevel = GradeLevel::firstOrCreate(
            ['school_branch_id' => $this->branch->id, 'level_number' => 10],
            ['name' => 'Kelas 10 SMP']
        );

        $this->subject = Subject::firstOrCreate(
            ['code' => 'MTK-10'],
            ['school_branch_id' => $this->branch->id, 'name' => 'Matematika', 'type' => 'wajib', 'order' => 1]
        );

        $topic = SubjectTopic::create([
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => 'Bilangan',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $this->topicLevel = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Dasar',
            'is_active' => true,
        ]);
    }

    public function test_can_view_and_update_teacher_competencies_via_http(): void
    {
        // 1. Get competencies endpoint
        $getResponse = $this->getJson(route('academic.teachers.competencies.show', $this->teacher->id));
        $getResponse->assertOk();
        $getResponse->assertJsonStructure([
            'employee',
            'assigned_subject_ids',
            'assigned_grade_level_ids',
            'assigned_topic_level_ids',
        ]);

        // 2. Update competencies endpoint
        $updateResponse = $this->put(route('academic.teachers.competencies.update', $this->teacher->id), [
            'subject_ids' => [$this->subject->id],
            'grade_level_ids' => [$this->gradeLevel->id],
            'topic_level_ids' => [$this->topicLevel->id],
            'specialization_notes' => 'Fokus penguatan dasar berhitung & pemahaman logika',
            'teaching_styles' => ['Konseptual', 'Sabar'],
            'max_student_capacity' => 12,
        ]);

        $updateResponse->assertRedirect();
        $updateResponse->assertSessionHas('success');

        $this->assertDatabaseHas('employees', [
            'id' => $this->teacher->id,
            'specialization_notes' => 'Fokus penguatan dasar berhitung & pemahaman logika',
            'max_student_capacity' => 12,
        ]);

        $this->assertDatabaseHas('employee_grade_levels', [
            'employee_id' => $this->teacher->id,
            'grade_level_id' => $this->gradeLevel->id,
        ]);

        $this->assertDatabaseHas('employee_topic_levels', [
            'employee_id' => $this->teacher->id,
            'topic_level_id' => $this->topicLevel->id,
        ]);

        // 3. Query Matching Teachers
        $matchResponse = $this->getJson(route('academic.teachers.match-query', [
            'branch_id' => $this->branch->id,
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'topic_level_id' => $this->topicLevel->id,
        ]));

        $matchResponse->assertOk();
        $matchResponse->assertJsonPath('total_candidates', 1);
        $matchResponse->assertJsonPath('matches.0.is_perfect_match', true);
        $matchResponse->assertJsonPath('matches.0.match_score', 100);
    }
}


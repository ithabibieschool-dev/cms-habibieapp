<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\User;
use App\Services\TeacherCompetencyService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrialClassDiagnosticControllerTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;
    private GradeLevel $grade10;
    private Subject $subject;
    private SubjectTopic $topic;
    private TopicLevel $levelEasy;
    private TopicLevel $levelMedium;
    private Employee $teacher;
    private TrialClass $trialClass;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Habibie School Pusat', 'type' => 'pusat']);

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
            'name' => 'Bilangan Real',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $this->levelEasy = TopicLevel::create([
            'subject_topic_id' => $this->topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Dasar',
            'is_active' => true,
        ]);

        $this->levelMedium = TopicLevel::create([
            'subject_topic_id' => $this->topic->id,
            'name' => 'Level Sedang',
            'code' => 'MEDIUM',
            'rank_order' => 2,
            'teaching_scope' => 'Pecahan Desimal',
            'is_active' => true,
        ]);

        $this->teacher = Employee::create([
            'nip' => 'GUR-CTRL',
            'name' => 'Ustadzah Sarah',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $this->teacher->branches()->attach($this->branch->id, ['is_primary' => true]);

        // Sync keahlian guru Sarah
        (new TeacherCompetencyService())->syncCompetencies($this->teacher, [
            'subject_ids' => [$this->subject->id],
            'grade_level_ids' => [$this->grade10->id],
            'topic_level_ids' => [$this->levelMedium->id],
        ]);

        $this->trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-HTTP',
            'student_name' => 'Khalid bin Walid',
            'gender' => 'L',
            'parent_name' => 'Walid',
            'parent_phone' => '081122334455',
            'target_grade_level_id' => $this->grade10->id,
            'status' => 'menunggu_jadwal',
        ]);
    }

    public function test_can_manage_trial_class_diagnostics_and_select_teacher_via_http(): void
    {
        // 1. Simpan observasi diagnostik
        $storeResponse = $this->post(route('trial-classes.diagnostics.store', $this->trialClass->id), [
            'diagnostics' => [
                [
                    'subject_id' => $this->subject->id,
                    'current_grade_level_id' => $this->grade10->id,
                    'recommended_grade_level_id' => $this->grade10->id,
                    'subject_topic_id' => $this->topic->id,
                    'current_topic_level_id' => $this->levelEasy->id,
                    'recommended_topic_level_id' => $this->levelMedium->id,
                    'diagnostic_score' => 88.5,
                    'observer_notes' => 'Memiliki potensi tinggi pada penalaran kuantitatif',
                ],
            ],
        ]);

        $storeResponse->assertRedirect();
        $storeResponse->assertSessionHas('success');

        $this->assertDatabaseHas('trial_class_diagnostics', [
            'trial_class_id' => $this->trialClass->id,
            'subject_id' => $this->subject->id,
            'recommended_topic_level_id' => $this->levelMedium->id,
        ]);

        $this->assertDatabaseHas('trial_class_teacher_recommendations', [
            'trial_class_id' => $this->trialClass->id,
            'employee_id' => $this->teacher->id,
            'match_score' => 100,
        ]);

        // 2. Query data diagnostik via JSON
        $getResponse = $this->getJson(route('trial-classes.diagnostics.show', $this->trialClass->id));
        $getResponse->assertOk();
        $getResponse->assertJsonStructure([
            'trial_class',
            'diagnostics',
            'recommendations',
        ]);

        // 3. Endpoint Select Teacher
        $selectResponse = $this->post(route('trial-classes.select-teacher', $this->trialClass->id), [
            'employee_id' => $this->teacher->id,
            'subject_id' => $this->subject->id,
        ]);

        $selectResponse->assertRedirect();
        $selectResponse->assertSessionHas('success');

        $this->assertDatabaseHas('trial_class_teacher_recommendations', [
            'trial_class_id' => $this->trialClass->id,
            'employee_id' => $this->teacher->id,
            'is_selected' => 1,
        ]);

        $this->assertEquals($this->teacher->id, $this->trialClass->fresh()->assigned_teacher_id);
    }
}


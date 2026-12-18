<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Services\TeacherCompetencyService;
use App\Services\TrialClassDiagnosticService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrialClassDiagnosticServiceTest extends TestCase
{
    use RefreshDatabase;

    private TrialClassDiagnosticService $service;
    private TeacherCompetencyService $competencyService;
    private SchoolBranch $branch;
    private GradeLevel $grade10;
    private Subject $subject;
    private SubjectTopic $topic;
    private TopicLevel $levelEasy;
    private TopicLevel $levelMedium;
    private Employee $teacherA;
    private Employee $teacherB;

    protected function setUp(): void
    {
        parent::setUp();
        $this->competencyService = new TeacherCompetencyService();
        $this->service = new TrialClassDiagnosticService($this->competencyService);

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'BDG-01'], ['name' => 'Bandung Branch', 'type' => 'cabang']);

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

        // Guru A: Menguasai MTK + 10 SMP + Level Sedang (100% cocok)
        $this->teacherA = Employee::create([
            'nip' => 'GUR-01',
            'name' => 'Guru Ahli Level Sedang',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $this->teacherA->branches()->attach($this->branch->id, ['is_primary' => true]);
        $this->competencyService->syncCompetencies($this->teacherA, [
            'subject_ids' => [$this->subject->id],
            'grade_level_ids' => [$this->grade10->id],
            'topic_level_ids' => [$this->levelMedium->id],
        ]);

        // Guru B: Hanya menguasai MTK + 10 SMP (Tanpa Level Sedang) (65% cocok)
        $this->teacherB = Employee::create([
            'nip' => 'GUR-02',
            'name' => 'Guru Umum Matematika',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $this->teacherB->branches()->attach($this->branch->id, ['is_primary' => true]);
        $this->competencyService->syncCompetencies($this->teacherB, [
            'subject_ids' => [$this->subject->id],
            'grade_level_ids' => [$this->grade10->id],
            'topic_level_ids' => [],
        ]);
    }

    public function test_can_record_diagnostics_and_generate_multi_teacher_recommendations(): void
    {
        $trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-X1',
            'student_name' => 'Ahmad Calon Siswa',
            'gender' => 'L',
            'parent_name' => 'Bapak Ahmad',
            'parent_phone' => '081234567890',
            'target_grade_level_id' => $this->grade10->id,
            'status' => 'menunggu_jadwal',
        ]);

        // Simpan hasil observasi diagnostik:
        // Saat ini berada di Level Mudah, dan direkomendasikan belajar Level Sedang
        $updatedTrial = $this->service->recordDiagnostics($trialClass, [
            [
                'subject_id' => $this->subject->id,
                'current_grade_level_id' => $this->grade10->id,
                'recommended_grade_level_id' => $this->grade10->id,
                'subject_topic_id' => $this->topic->id,
                'current_topic_level_id' => $this->levelEasy->id,
                'recommended_topic_level_id' => $this->levelMedium->id,
                'diagnostic_score' => 82.00,
                'observer_notes' => 'Siap akselerasi ke level sedang',
            ],
        ]);

        $this->assertEquals('selesai', $updatedTrial->status);
        $this->assertCount(1, $updatedTrial->diagnostics);
        $this->assertCount(2, $updatedTrial->teacherRecommendations);

        // Rekomendasi #1 harus Guru A dengan match score 100%
        $topRec = $updatedTrial->teacherRecommendations->first();
        $this->assertEquals($this->teacherA->id, $topRec->employee_id);
        $this->assertEquals(100, $topRec->match_score);
        $this->assertTrue($topRec->is_selected);
        $this->assertEquals($this->teacherA->id, $updatedTrial->assigned_teacher_id);

        // Rekomendasi #2 harus Guru B dengan match score 65%
        $secondRec = $updatedTrial->teacherRecommendations->get(1);
        $this->assertEquals($this->teacherB->id, $secondRec->employee_id);
        $this->assertEquals(65, $secondRec->match_score);
        $this->assertFalse($secondRec->is_selected);

        // Test manual pemilihan guru ke Guru B
        $this->service->selectRecommendedTeacher($updatedTrial, $this->teacherB->id, $this->subject->id);
        $refreshed = $updatedTrial->fresh(['teacherRecommendations']);
        $this->assertEquals($this->teacherB->id, $refreshed->assigned_teacher_id);
        $this->assertTrue($refreshed->teacherRecommendations->firstWhere('employee_id', $this->teacherB->id)->is_selected);
        $this->assertFalse($refreshed->teacherRecommendations->firstWhere('employee_id', $this->teacherA->id)->is_selected);
    }
}


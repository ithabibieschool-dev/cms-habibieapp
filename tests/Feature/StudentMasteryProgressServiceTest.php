<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Student;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\TrialClassDiagnostic;
use App\Services\StudentMasteryProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentMasteryProgressServiceTest extends TestCase
{
    use RefreshDatabase;

    private StudentMasteryProgressService $service;
    private SchoolBranch $branch;
    private GradeLevel $grade10;
    private Subject $subject;
    private SubjectTopic $topic;
    private TopicLevel $levelEasy;
    private TopicLevel $levelMedium;
    private Employee $teacher;
    private Student $student;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new StudentMasteryProgressService();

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

        $this->levelMedium = TopicLevel::create([
            'subject_topic_id' => $this->topic->id,
            'name' => 'Level Sedang',
            'code' => 'MEDIUM',
            'rank_order' => 2,
            'teaching_scope' => 'SPLDV',
            'is_active' => true,
        ]);

        $this->teacher = Employee::create([
            'nip' => 'GUR-MTR',
            'name' => 'Ustadz Harun',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $this->student = Student::create([
            'school_branch_id' => $this->branch->id,
            'nisn' => '1122334455',
            'nis' => 'NIS-88',
            'name' => 'Zubair bin Awwam',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'registration_date' => now(),
        ]);
    }

    public function test_can_update_level_progress_and_generate_report(): void
    {
        // 1. Update level mudah ke tuntas
        $progress1 = $this->service->updateLevelProgress($this->student, $this->levelEasy->id, [
            'status' => 'tuntas',
            'mastery_score' => 90.0,
            'employee_id' => $this->teacher->id,
            'teacher_notes' => 'Konsep dasar sangat mantap',
        ]);

        $this->assertEquals('tuntas', $progress1->status);
        $this->assertEquals(90.0, $progress1->mastery_score);
        $this->assertEquals($this->subject->id, $progress1->subject_id);
        $this->assertEquals($this->grade10->id, $progress1->grade_level_id);

        // 2. Update level sedang ke sedang_belajar
        $this->service->updateLevelProgress($this->student, $this->levelMedium->id, [
            'status' => 'sedang_belajar',
            'employee_id' => $this->teacher->id,
            'teacher_notes' => 'Baru masuk bab persamaan linier dua variabel',
        ]);

        // 3. Ambil progress report
        $report = $this->service->getStudentProgressReport($this->student);
        $this->assertEquals(1, $report['summary']['total_mastered']);
        $this->assertEquals(1, $report['summary']['total_in_progress']);
        $this->assertEquals(2, $report['summary']['total_tracked']);
        $this->assertEquals(90.0, $report['summary']['average_score']);
        $this->assertCount(1, $report['subjects']);
        $this->assertEquals(50, $report['subjects'][0]['completion_percentage']);
    }

    public function test_can_initialize_baseline_from_trial_class(): void
    {
        $trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-INIT',
            'student_name' => 'Zubair bin Awwam',
            'gender' => 'L',
            'parent_name' => 'Awwam',
            'parent_phone' => '08123456789',
            'target_grade_level_id' => $this->grade10->id,
            'assigned_teacher_id' => $this->teacher->id,
            'status' => 'selesai',
        ]);

        TrialClassDiagnostic::create([
            'trial_class_id' => $trialClass->id,
            'subject_id' => $this->subject->id,
            'current_grade_level_id' => $this->grade10->id,
            'recommended_grade_level_id' => $this->grade10->id,
            'subject_topic_id' => $this->topic->id,
            'current_topic_level_id' => $this->levelEasy->id,
            'recommended_topic_level_id' => $this->levelMedium->id,
            'diagnostic_score' => 84.5,
            'observer_notes' => 'Siap masuk materi sedang',
        ]);

        // Inisialisasi ke akun siswa baru
        $this->service->initializeBaselineFromTrialClass($this->student, $trialClass);

        $progressList = $this->student->fresh(['levelProgress'])->levelProgress;
        $this->assertCount(2, $progressList);

        // Level Mudah: Otomatis tuntas (Baseline)
        $pMudah = $progressList->firstWhere('topic_level_id', $this->levelEasy->id);
        $this->assertEquals('tuntas', $pMudah->status);
        $this->assertEquals(84.5, $pMudah->mastery_score);

        // Level Sedang: Otomatis sedang_belajar dengan Guru Harun
        $pSedang = $progressList->firstWhere('topic_level_id', $this->levelMedium->id);
        $this->assertEquals('sedang_belajar', $pSedang->status);
        $this->assertEquals($this->teacher->id, $pSedang->employee_id);
    }
}


<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Student;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\StudentLevelProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentLevelProgressStructureTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_level_progress_structure_and_relations(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'BDG'], ['name' => 'Bandung Branch', 'type' => 'cabang']);

        $grade10 = GradeLevel::create([
            'school_branch_id' => $branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $branch->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan Real',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $levelMudah = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Dasar',
            'is_active' => true,
        ]);

        $teacher = Employee::create([
            'nip' => 'GUR-STU',
            'name' => 'Ustadz Danang',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $student = Student::create([
            'school_branch_id' => $branch->id,
            'nisn' => '1234567890',
            'nis' => 'NIS-001',
            'name' => 'Thariq bin Ziyad',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'registration_date' => now(),
        ]);

        $progress = StudentLevelProgress::create([
            'student_id' => $student->id,
            'subject_id' => $subject->id,
            'grade_level_id' => $grade10->id,
            'subject_topic_id' => $topic->id,
            'topic_level_id' => $levelMudah->id,
            'employee_id' => $teacher->id,
            'status' => 'tuntas',
            'mastery_score' => 95.5,
            'started_at' => now()->subDays(10)->toDateString(),
            'completed_at' => now()->toDateString(),
            'teacher_notes' => 'Tuntas dengan pemahaman konsep sangat kuat',
        ]);

        // Verifikasi relasi
        $this->assertCount(1, $student->levelProgress);
        $this->assertEquals($student->id, $progress->student->id);
        $this->assertEquals($subject->id, $progress->subject->id);
        $this->assertEquals($grade10->id, $progress->gradeLevel->id);
        $this->assertEquals($topic->id, $progress->topic->id);
        $this->assertEquals($levelMudah->id, $progress->level->id);
        $this->assertEquals($teacher->id, $progress->teacher->id);
        $this->assertEquals('tuntas', $progress->status);
        $this->assertEquals(95.5, $progress->mastery_score);
    }
}


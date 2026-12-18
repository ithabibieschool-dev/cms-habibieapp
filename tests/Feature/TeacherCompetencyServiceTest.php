<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Services\TeacherCompetencyService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeacherCompetencyServiceTest extends TestCase
{
    use RefreshDatabase;

    private TeacherCompetencyService $service;
    private SchoolBranch $branch;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new TeacherCompetencyService();

        $this->branch = SchoolBranch::firstOrCreate(
            ['code' => 'BDG-01'],
            ['name' => 'Bandung Branch', 'type' => 'cabang']
        );
    }

    public function test_can_sync_and_get_teacher_competencies(): void
    {
        $teacher = Employee::create([
            'nip' => 'GUR-100',
            'name' => 'Ustadz Budi',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);
        $teacher->branches()->attach($this->branch->id, ['is_primary' => true]);

        $grade = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'name' => 'Aljabar',
            'code' => 'ALJ',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $level = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Variabel tunggal',
            'is_active' => true,
        ]);

        // Sync data
        $updated = $this->service->syncCompetencies($teacher, [
            'subject_ids' => [$subject->id],
            'grade_level_ids' => [$grade->id],
            'topic_level_ids' => [$level->id],
            'specialization_notes' => 'Spesialis konsep aljabar pemula',
            'teaching_styles' => ['Visual', 'Diskusi'],
            'max_student_capacity' => 10,
        ]);

        $this->assertEquals(10, $updated->max_student_capacity);
        $this->assertEquals(['Visual', 'Diskusi'], $updated->teaching_styles);
        $this->assertEquals('Spesialis konsep aljabar pemula', $updated->specialization_notes);
        $this->assertCount(1, $updated->subjects);
        $this->assertCount(1, $updated->gradeLevels);
        $this->assertCount(1, $updated->topicLevels);

        // Get Competencies
        $profile = $this->service->getTeacherCompetencies($teacher);
        $this->assertEquals([$subject->id], $profile['assigned_subject_ids']);
        $this->assertEquals([$grade->id], $profile['assigned_grade_level_ids']);
        $this->assertEquals([$level->id], $profile['assigned_topic_level_ids']);
    }

    public function test_matching_engine_ranks_eligible_teachers(): void
    {
        // Guru 1: Sempurna (Matematika + 10 SMP + Level Mudah)
        $teacher1 = Employee::create([
            'nip' => 'GUR-A',
            'name' => 'Guru Juara A',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $teacher1->branches()->attach($this->branch->id, ['is_primary' => true]);

        // Guru 2: Hanya Mapel Matematika & 10 SMP (Belum memegang Level Mudah)
        $teacher2 = Employee::create([
            'nip' => 'GUR-B',
            'name' => 'Guru Pendamping B',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $teacher2->branches()->attach($this->branch->id, ['is_primary' => true]);

        $grade10 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        $subjectMTK = Subject::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subjectMTK->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan',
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

        $this->service->syncCompetencies($teacher1, [
            'subject_ids' => [$subjectMTK->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$levelMudah->id],
        ]);

        $this->service->syncCompetencies($teacher2, [
            'subject_ids' => [$subjectMTK->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [], // Tidak pegang level mudah
        ]);

        // Cari guru untuk: MTK + 10 SMP + Level Mudah
        $matches = $this->service->findEligibleTeachers([
            'branch_id' => $this->branch->id,
            'subject_id' => $subjectMTK->id,
            'grade_level_id' => $grade10->id,
            'topic_level_id' => $levelMudah->id,
        ]);

        $this->assertCount(2, $matches);

        // Guru 1 harus urutan pertama dengan skor 100% dan is_perfect_match = true
        $topMatch = $matches->first();
        $this->assertEquals($teacher1->id, $topMatch['teacher']->id);
        $this->assertEquals(100, $topMatch['match_score']);
        $this->assertTrue($topMatch['is_perfect_match']);

        // Guru 2 urutan kedua dengan skor 65% (35% MTK + 30% Grade)
        $secondMatch = $matches->get(1);
        $this->assertEquals($teacher2->id, $secondMatch['teacher']->id);
        $this->assertEquals(65, $secondMatch['match_score']);
        $this->assertFalse($secondMatch['is_perfect_match']);
    }
}


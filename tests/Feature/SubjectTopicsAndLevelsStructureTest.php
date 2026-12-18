<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SubjectTopicsAndLevelsStructureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_subject_topics_and_topic_levels_belong_to_subject_and_grade(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Habibie School Pusat', 'type' => 'pusat']);
        $grade = GradeLevel::firstOrCreate(
            ['school_branch_id' => $branch->id, 'level_number' => 10],
            ['name' => 'Kelas 10 SMP']
        );
        $subject = Subject::firstOrCreate(
            ['code' => 'MTK-10'],
            ['school_branch_id' => $branch->id, 'name' => 'Matematika', 'type' => 'wajib', 'order' => 1]
        );

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'code' => 'BIL',
            'name' => 'Bilangan',
            'order' => 1,
        ]);

        $this->assertDatabaseHas('subject_topics', [
            'id' => $topic->id,
            'code' => 'BIL',
            'grade_level_id' => $grade->id,
        ]);

        $level = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi hitung dasar dan pecahan',
            'mastery_indicators' => 'Mampu menjumlahkan dan mengurangkan pecahan campuran',
        ]);

        $this->assertDatabaseHas('topic_levels', [
            'id' => $level->id,
            'subject_topic_id' => $topic->id,
            'code' => 'EASY',
        ]);

        $this->assertEquals(1, $topic->levels()->count());
        $this->assertEquals($topic->id, $level->topic->id);
        $this->assertEquals($subject->id, $topic->subject->id);
        $this->assertEquals($grade->id, $topic->gradeLevel->id);
    }
}


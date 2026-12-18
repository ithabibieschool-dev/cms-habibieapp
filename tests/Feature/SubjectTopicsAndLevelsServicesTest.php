<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Services\SubjectTopicService;
use App\Services\TopicLevelService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class SubjectTopicsAndLevelsServicesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_topic_and_level_service_operations(): void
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

        $topicService = app(SubjectTopicService::class);
        $levelService = app(TopicLevelService::class);

        // 1. Create Topic
        $topic = $topicService->createTopic([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'code' => 'ALJ',
            'name' => 'Aljabar',
            'order' => 2,
        ]);

        $this->assertNotNull($topic->id);
        $this->assertEquals('ALJ', $topic->code);

        // 2. Seed Default Levels (Mudah & Sedang)
        $levels = $levelService->seedDefaultLevels($topic->id);
        $this->assertCount(2, $levels);

        $codes = $levels->pluck('code')->toArray();
        $this->assertContains('EASY', $codes);
        $this->assertContains('MEDIUM', $codes);

        // 3. Update Level
        $firstLevel = $levels->first();
        $levelService->updateLevel($firstLevel, [
            'name' => 'Level 1: Konsep Dasar Aljabar',
            'teaching_scope' => 'Variabel, koefisien, dan konstanta',
        ]);
        $this->assertEquals('Level 1: Konsep Dasar Aljabar', $firstLevel->fresh()->name);

        // 4. Safe delete guard: topic cannot be deleted if it has levels
        $this->expectException(ValidationException::class);
        $topicService->deleteTopic($topic);
    }
}


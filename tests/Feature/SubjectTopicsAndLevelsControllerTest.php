<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SubjectTopicsAndLevelsControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected SchoolBranch $branch;
    protected GradeLevel $gradeLevel;
    protected Subject $subject;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Habibie School Pusat', 'type' => 'pusat']);
        $this->gradeLevel = GradeLevel::firstOrCreate(
            ['school_branch_id' => $this->branch->id, 'level_number' => 10],
            ['name' => 'Kelas 10 SMP']
        );
        $this->subject = Subject::firstOrCreate(
            ['code' => 'MTK-10'],
            ['school_branch_id' => $this->branch->id, 'name' => 'Matematika', 'type' => 'wajib', 'order' => 1]
        );
    }

    public function test_can_manage_subject_topics_via_http(): void
    {
        // 1. Store
        $response = $this->post(route('academic.subject-topics.store'), [
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'code' => 'GEO',
            'name' => 'Geometri & Bangun Datar',
            'order' => 3,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('subject_topics', [
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'code' => 'GEO',
        ]);

        $topic = SubjectTopic::where('code', 'GEO')->first();

        // 2. Update
        $updateResponse = $this->put(route('academic.subject-topics.update', $topic->id), [
            'name' => 'Geometri, Luas & Keliling',
        ]);
        $updateResponse->assertSessionHasNoErrors();
        $this->assertEquals('Geometri, Luas & Keliling', $topic->fresh()->name);

        // 3. Destroy
        $destroyResponse = $this->delete(route('academic.subject-topics.destroy', $topic->id));
        $destroyResponse->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('subject_topics', ['id' => $topic->id]);
    }

    public function test_can_manage_topic_levels_and_seed_defaults(): void
    {
        $topic = SubjectTopic::create([
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'code' => 'UANG',
            'name' => 'Uang & Transaksi Finansial',
            'order' => 4,
        ]);

        // 1. Seed Defaults
        $seedResponse = $this->post(route('academic.subject-topics.seed-levels', $topic->id));
        $seedResponse->assertSessionHasNoErrors();
        $this->assertEquals(2, $topic->levels()->count());

        // 2. Store custom level
        $storeResponse = $this->post(route('academic.subject-topics.levels.store', $topic->id), [
            'subject_topic_id' => $topic->id,
            'code' => 'HARD',
            'name' => 'Level Sulit: Perhitungan Bunga & Investasi',
            'rank_order' => 3,
            'teaching_scope' => 'Perhitungan suku bunga tunggal, diskon bertingkat, dan pajak',
            'mastery_indicators' => 'Mampu menghitung simulasi keuangan riil',
        ]);
        $storeResponse->assertSessionHasNoErrors();
        $this->assertEquals(3, $topic->levels()->count());

        // 3. Destroy level
        $level = TopicLevel::where('subject_topic_id', $topic->id)->where('code', 'HARD')->first();
        $deleteResponse = $this->delete(route('academic.topic-levels.destroy', $level->id));
        $deleteResponse->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('topic_levels', ['id' => $level->id]);
    }
}


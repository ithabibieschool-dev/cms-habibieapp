<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\SubjectTopicModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SubjectTopicModuleTest extends TestCase
{
    use RefreshDatabase;

    protected User $academicUser;
    protected User $regularUser;
    protected SubjectTopic $topic;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('academic.manage', 'web');

        $role = Role::findOrCreate('Kepala TU', 'web');
        $role->givePermissionTo('academic.manage');

        $this->academicUser = User::factory()->create();
        $this->academicUser->assignRole($role);

        $this->regularUser = User::factory()->create();

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 4 SD',
            'level_number' => 4,
        ]);

        $branch = SchoolBranch::first() ?? SchoolBranch::create([
            'name' => 'Pusat',
            'code' => 'PST',
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $branch->id,
            'code' => 'MTK-4',
            'name' => 'Matematika',
            'is_active' => true,
        ]);

        $this->topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => 'Pecahan & Desimal',
            'code' => 'TOP-01',
            'order' => 1,
            'is_active' => true,
        ]);
    }

    public function test_authorized_user_can_crud_subject_topic_modules_and_curriculum_page_loads_them(): void
    {
        // Create
        $storeResponse = $this->actingAs($this->academicUser)
            ->post(route('academic.subject-topics.modules.store', $this->topic), [
                'name' => 'Modul 1: Pengenalan Pecahan',
                'code' => 'MOD-01',
                'description' => 'Konsep pecahan senilai dan penyederhanaan',
                'order' => 1,
            ]);

        $storeResponse->assertRedirect();
        $this->assertDatabaseHas('subject_topic_modules', [
            'subject_topic_id' => $this->topic->id,
            'name' => 'Modul 1: Pengenalan Pecahan',
            'code' => 'MOD-01',
            'order' => 1,
        ]);

        $module = SubjectTopicModule::firstOrFail();

        // Update
        $updateResponse = $this->actingAs($this->academicUser)
            ->put(route('academic.topic-modules.update', $module), [
                'name' => 'Modul 1: Pecahan Dasar',
                'code' => 'MOD-01A',
                'description' => 'Konsep pecahan dasar',
                'order' => 2,
            ]);

        $updateResponse->assertRedirect();
        $this->assertDatabaseHas('subject_topic_modules', [
            'id' => $module->id,
            'name' => 'Modul 1: Pecahan Dasar',
            'order' => 2,
        ]);

        // Load Curriculum page with eager-loaded modules (no LazyLoadingViolationException)
        $indexResponse = $this->actingAs($this->academicUser)->get(route('curriculum.index'));
        $indexResponse->assertOk();
        $indexResponse->assertInertia(fn (Assert $page) => $page
            ->component('Curriculum/Index')
            ->has('subjects.0.topics.0.modules', 1)
            ->where('subjects.0.topics.0.modules.0.name', 'Modul 1: Pecahan Dasar')
            ->has('allSubjectsWithTopics.0.topics.0.modules', 1)
            ->where('allSubjectsWithTopics.0.topics.0.modules.0.name', 'Modul 1: Pecahan Dasar')
        );

        // Delete
        $deleteResponse = $this->actingAs($this->academicUser)
            ->delete(route('academic.topic-modules.destroy', $module));

        $deleteResponse->assertRedirect();
        $this->assertDatabaseMissing('subject_topic_modules', ['id' => $module->id]);
    }

    public function test_unauthorized_user_cannot_manage_subject_topic_modules(): void
    {
        $response = $this->actingAs($this->regularUser)
            ->post(route('academic.subject-topics.modules.store', $this->topic), [
                'name' => 'Modul Ilegal',
            ]);

        $response->assertForbidden();
        $this->assertDatabaseCount('subject_topic_modules', 0);
    }
}

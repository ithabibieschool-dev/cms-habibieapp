<?php

namespace Tests\Feature;

use App\Models\CourseTopic;
use App\Models\LearningCourse;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SelfPacedCourseTopicTest extends TestCase
{
    use RefreshDatabase;

    protected User $teacherUser;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('lms.self_paced.manage');

        $role = Role::findOrCreate('Guru');
        $role->givePermissionTo('lms.self_paced.manage');

        $this->teacherUser = User::factory()->create();
        $this->teacherUser->assignRole($role);
    }

    public function test_storing_and_viewing_course_topic_with_video_and_prerequisite_does_not_violate_lazy_loading(): void
    {
        $subject = Subject::create([
            'code' => 'MTK-01',
            'name' => 'Matematika',
            'is_active' => true,
        ]);

        $course = LearningCourse::create([
            'subject_id' => $subject->id,
            'title' => 'Aljabar Dasar',
            'target_audience' => 'semua',
            'is_published' => true,
        ]);

        $firstTopic = CourseTopic::create([
            'course_id' => $course->id,
            'title' => 'Bab 1: Pengenalan Variabel',
            'order' => 1,
        ]);

        $response = $this->actingAs($this->teacherUser)
            ->from(route('courses.show', $course))
            ->post(route('courses.topics.store', $course), [
                'prerequisite_topic_id' => $firstTopic->id,
                'title' => 'Bab 2: Persamaan Linear',
                'summary' => 'Video pembahasan persamaan linear',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'estimated_minutes' => 30,
            ]);

        $response->assertRedirect(route('courses.show', $course));

        $showResponse = $this->actingAs($this->teacherUser)
            ->get(route('courses.show', $course));

        $showResponse->assertOk();
        $showResponse->assertInertia(fn (Assert $page) => $page
            ->component('LMS/Course/Show')
            ->has('courseData.topics', 2)
            ->where('courseData.topics.1.title', 'Bab 2: Persamaan Linear')
            ->where('courseData.topics.1.video_url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
            ->where('courseData.topics.1.prerequisite_title', 'Bab 1: Pengenalan Variabel')
        );
    }
}

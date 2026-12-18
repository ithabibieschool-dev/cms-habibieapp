<?php

namespace App\Services;

use App\Models\CourseTopic;
use App\Models\LearningCourse;
use App\Models\Student;
use App\Models\StudentTopicProgress;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class SelfPacedCourseService
{
    /**
     * Get paginated self-paced courses.
     */
    public function getCourses(array $filters = [], int $perPage = 12): LengthAwarePaginator
    {
        $query = LearningCourse::with([
            'subject',
            'gradeLevel',
        ])
        ->withCount('topics')
        ->latest();

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('subject', function (Builder $sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('code', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['subject_id'])) {
            $query->where('subject_id', (int) $filters['subject_id']);
        }

        if (!empty($filters['target_audience']) && in_array($filters['target_audience'], ['semua', 'homeschooling', 'reguler'])) {
            $query->where('target_audience', $filters['target_audience']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Get summary statistics for courses.
     */
    public function getStats(): array
    {
        return [
            'total_courses' => LearningCourse::count(),
            'total_topics' => CourseTopic::count(),
            'homeschooling_courses' => LearningCourse::where('target_audience', 'homeschooling')->count(),
            'completed_progress_count' => StudentTopicProgress::where('status', 'completed')->count(),
        ];
    }

    /**
     * Create a new course.
     */
    public function createCourse(array $data): LearningCourse
    {
        return LearningCourse::create([
            'subject_id' => $data['subject_id'],
            'grade_level_id' => !empty($data['grade_level_id']) ? $data['grade_level_id'] : null,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'target_audience' => $data['target_audience'] ?? 'semua',
            'is_published' => isset($data['is_published']) ? (bool) $data['is_published'] : true,
        ]);
    }

    /**
     * Update an existing course.
     */
    public function updateCourse(LearningCourse $course, array $data): LearningCourse
    {
        $course->update([
            'subject_id' => $data['subject_id'] ?? $course->subject_id,
            'grade_level_id' => array_key_exists('grade_level_id', $data) ? ($data['grade_level_id'] ?: null) : $course->grade_level_id,
            'title' => $data['title'] ?? $course->title,
            'description' => $data['description'] ?? $course->description,
            'target_audience' => $data['target_audience'] ?? $course->target_audience,
            'is_published' => isset($data['is_published']) ? (bool) $data['is_published'] : $course->is_published,
        ]);

        return $course;
    }

    /**
     * Delete course and all its topics.
     */
    public function deleteCourse(LearningCourse $course): bool
    {
        return (bool) $course->delete();
    }

    /**
     * Create a topic/module inside a course.
     */
    public function createTopic(LearningCourse $course, array $data): CourseTopic
    {
        $maxOrder = $course->topics()->max('order') ?? 0;

        return CourseTopic::create([
            'course_id' => $course->id,
            'prerequisite_topic_id' => !empty($data['prerequisite_topic_id']) ? $data['prerequisite_topic_id'] : null,
            'title' => $data['title'],
            'summary' => $data['summary'] ?? null,
            'content' => $data['content'] ?? null,
            'video_url' => $data['video_url'] ?? null,
            'estimated_minutes' => (int) ($data['estimated_minutes'] ?? 45),
            'order' => isset($data['order']) ? (int) $data['order'] : ($maxOrder + 1),
        ]);
    }

    /**
     * Update a topic.
     */
    public function updateTopic(CourseTopic $topic, array $data): CourseTopic
    {
        $topic->update([
            'prerequisite_topic_id' => array_key_exists('prerequisite_topic_id', $data) ? ($data['prerequisite_topic_id'] ?: null) : $topic->prerequisite_topic_id,
            'title' => $data['title'] ?? $topic->title,
            'summary' => $data['summary'] ?? $topic->summary,
            'content' => $data['content'] ?? $topic->content,
            'video_url' => $data['video_url'] ?? $topic->video_url,
            'estimated_minutes' => isset($data['estimated_minutes']) ? (int) $data['estimated_minutes'] : $topic->estimated_minutes,
            'order' => isset($data['order']) ? (int) $data['order'] : $topic->order,
        ]);

        return $topic;
    }

    /**
     * Delete a topic.
     */
    public function deleteTopic(CourseTopic $topic): bool
    {
        return (bool) $topic->delete();
    }

    /**
     * Get course structure evaluated against student's progress and prerequisites.
     */
    public function getCourseWithStudentProgress(LearningCourse $course, ?int $studentId = null): array
    {
        $course->load(['subject', 'gradeLevel', 'topics.prerequisite']);

        $topics = $course->topics;

        $studentProgress = collect();
        if ($studentId) {
            $studentProgress = StudentTopicProgress::where('student_id', $studentId)
                ->whereIn('course_topic_id', $topics->pluck('id'))
                ->get()
                ->keyBy('course_topic_id');
        }

        $completedTopicIds = collect();
        if ($studentId) {
            $completedTopicIds = $studentProgress->filter(fn ($p) => $p->status === 'completed')->pluck('course_topic_id');
        }

        $evaluatedTopics = $topics->map(function ($topic) use ($studentProgress, $completedTopicIds, $studentId) {
            $prog = $studentProgress->get($topic->id);
            $isCompleted = $prog && $prog->status === 'completed';

            // Evaluasi prasyarat:
            // Jika ada prerequisite_topic_id, pastikan topik prasyarat tersebut telah berstatus completed
            $isLocked = false;
            if ($topic->prerequisite_topic_id && $studentId) {
                $isLocked = !$completedTopicIds->contains($topic->prerequisite_topic_id);
            }

            return [
                'id' => $topic->id,
                'course_id' => $topic->course_id,
                'prerequisite_topic_id' => $topic->prerequisite_topic_id,
                'prerequisite_title' => $topic->prerequisite?->title,
                'title' => $topic->title,
                'summary' => $topic->summary,
                'content' => $topic->content,
                'video_url' => $topic->video_url,
                'estimated_minutes' => $topic->estimated_minutes,
                'order' => $topic->order,
                'is_locked' => $isLocked,
                'is_completed' => $isCompleted,
                'completed_at' => $prog?->completed_at?->format('Y-m-d H:i'),
                'reflection_notes' => $prog?->reflection_notes,
            ];
        });

        $totalTopics = $evaluatedTopics->count();
        $completedCount = $evaluatedTopics->filter(fn ($t) => $t['is_completed'])->count();
        $progressPercent = $totalTopics > 0 ? round(($completedCount / $totalTopics) * 100) : 0;

        return [
            'course' => $course,
            'topics' => $evaluatedTopics,
            'progress' => [
                'total_topics' => $totalTopics,
                'completed_topics' => $completedCount,
                'percentage' => $progressPercent,
            ],
        ];
    }

    /**
     * Mark a topic as completed or in progress for a student.
     */
    public function toggleTopicCompletion(int $studentId, int $topicId, ?string $reflectionNotes = null): StudentTopicProgress
    {
        $existing = StudentTopicProgress::where('student_id', $studentId)
            ->where('course_topic_id', $topicId)
            ->first();

        if ($existing && $existing->status === 'completed') {
            $existing->update([
                'status' => 'in_progress',
                'completed_at' => null,
            ]);
            return $existing;
        }

        return StudentTopicProgress::updateOrCreate(
            [
                'student_id' => $studentId,
                'course_topic_id' => $topicId,
            ],
            [
                'status' => 'completed',
                'completed_at' => now(),
                'reflection_notes' => $reflectionNotes,
            ]
        );
    }
}

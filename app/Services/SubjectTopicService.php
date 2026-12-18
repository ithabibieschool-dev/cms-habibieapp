<?php

namespace App\Services;

use App\Models\SubjectTopic;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubjectTopicService
{
    /**
     * Get topics for a specific subject and grade level with their levels.
     */
    public function getTopicsBySubjectAndGrade(int $subjectId, int $gradeLevelId): Collection
    {
        return SubjectTopic::query()
            ->with(['levels'])
            ->withCount('levels')
            ->where('subject_id', $subjectId)
            ->where('grade_level_id', $gradeLevelId)
            ->orderBy('order')
            ->get();
    }

    /**
     * Create a new subject topic.
     */
    public function createTopic(array $data): SubjectTopic
    {
        return DB::transaction(function () use ($data) {
            unset($data['grade_level_ids']);
            $data['grade_level_id'] = !empty($data['grade_level_id']) ? (int) $data['grade_level_id'] : null;
            $data['code'] = strtoupper((string) $data['code']);

            if (!isset($data['order'])) {
                $maxOrder = SubjectTopic::where('subject_id', $data['subject_id'])
                    ->when($data['grade_level_id'], fn ($q) => $q->where('grade_level_id', $data['grade_level_id']), fn ($q) => $q->whereNull('grade_level_id'))
                    ->max('order') ?? 0;
                $data['order'] = $maxOrder + 1;
            }

            return SubjectTopic::create($data);
        });
    }

    /**
     * Update an existing subject topic.
     */
    public function updateTopic(SubjectTopic $topic, array $data): SubjectTopic
    {
        return DB::transaction(function () use ($topic, $data) {
            $topic->update($data);
            return $topic->fresh();
        });
    }

    /**
     * Delete a subject topic with safe delete guard.
     */
    public function deleteTopic(SubjectTopic $topic): bool
    {
        if ($topic->levels()->exists()) {
            throw ValidationException::withMessages([
                'topic' => 'Pembagian materi ini tidak dapat dihapus karena masih memiliki ' . $topic->levels()->count() . ' level yang diajarkan.',
            ]);
        }

        return DB::transaction(function () use ($topic) {
            return $topic->delete();
        });
    }
}


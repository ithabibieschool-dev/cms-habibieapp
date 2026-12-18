<?php

namespace App\Services;

use App\Models\Employee;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class TeacherCompetencyService
{
    /**
     * Get detailed competency profile for a teacher.
     */
    public function getTeacherCompetencies(Employee $employee): array
    {
        $employee->loadMissing([
            'branches',
            'subjects',
            'gradeLevels',
            'topicLevels.topic.subject',
            'topicLevels.topic.gradeLevel',
        ]);

        return [
            'employee' => $employee,
            'assigned_subject_ids' => $employee->subjects->pluck('id')->all(),
            'assigned_grade_level_ids' => $employee->gradeLevels->pluck('id')->all(),
            'assigned_topic_level_ids' => $employee->topicLevels->pluck('id')->all(),
        ];
    }

    /**
     * Sync subjects, grade levels, topic levels, and qualitative profile for a teacher.
     */
    public function syncCompetencies(Employee $employee, array $data): Employee
    {
        return DB::transaction(function () use ($employee, $data) {
            $updateData = [];

            if (array_key_exists('specialization_notes', $data)) {
                $updateData['specialization_notes'] = $data['specialization_notes'];
            }

            if (array_key_exists('teaching_styles', $data)) {
                $updateData['teaching_styles'] = $data['teaching_styles'];
            }

            if (array_key_exists('max_student_capacity', $data)) {
                $updateData['max_student_capacity'] = $data['max_student_capacity'];
            }

            if (! empty($updateData)) {
                $employee->update($updateData);
            }

            if (array_key_exists('subject_ids', $data)) {
                $employee->subjects()->sync($data['subject_ids'] ?? []);
            }

            if (array_key_exists('grade_level_ids', $data)) {
                $employee->gradeLevels()->sync($data['grade_level_ids'] ?? []);
            }

            if (array_key_exists('topic_level_ids', $data)) {
                $employee->topicLevels()->sync($data['topic_level_ids'] ?? []);
            }

            return $employee->fresh(['subjects', 'gradeLevels', 'topicLevels']);
        });
    }

    /**
     * Matching engine to find teachers suitable for teaching a subject, grade, and topic level.
     *
     * @param array{
     *     branch_id?: int,
     *     subject_id?: int,
     *     grade_level_id?: int,
     *     topic_level_id?: int,
     *     limit?: int
     * } $filters
     */
    public function findEligibleTeachers(array $filters): Collection
    {
        $branchId = $filters['branch_id'] ?? null;
        $subjectId = $filters['subject_id'] ?? null;
        $gradeLevelId = $filters['grade_level_id'] ?? null;
        $topicLevelId = $filters['topic_level_id'] ?? null;
        $limit = $filters['limit'] ?? 10;

        $query = Employee::query()
            ->where('is_active', true)
            ->where('type', 'guru')
            ->with(['branches', 'subjects', 'gradeLevels', 'topicLevels']);

        if ($branchId) {
            $query->whereHas('branches', fn ($q) => $q->where('school_branches.id', $branchId));
        }

        // Ambil kandidat yang minimal menguasai salah satu kriteria (subject, grade, atau topic level)
        // jika kriteria tersebut dikirimkan.
        if ($subjectId || $gradeLevelId || $topicLevelId) {
            $query->where(function ($q) use ($subjectId, $gradeLevelId, $topicLevelId) {
                if ($subjectId) {
                    $q->orWhereHas('subjects', fn ($sq) => $sq->where('subjects.id', $subjectId));
                }
                if ($gradeLevelId) {
                    $q->orWhereHas('gradeLevels', fn ($gq) => $gq->where('grade_levels.id', $gradeLevelId));
                }
                if ($topicLevelId) {
                    $q->orWhereHas('topicLevels', fn ($tq) => $tq->where('topic_levels.id', $topicLevelId));
                }
            });
        }

        $candidates = $query->get();

        // Hitung matching score & evaluasi kesesuaian
        return $candidates->map(function (Employee $teacher) use ($subjectId, $gradeLevelId, $topicLevelId) {
            $score = 0;
            $reasons = [];

            $hasSubject = $subjectId ? $teacher->subjects->contains('id', $subjectId) : false;
            $hasGrade = $gradeLevelId ? $teacher->gradeLevels->contains('id', $gradeLevelId) : false;
            $hasTopicLevel = $topicLevelId ? $teacher->topicLevels->contains('id', $topicLevelId) : false;

            if ($subjectId) {
                if ($hasSubject) {
                    $score += 35;
                    $reasons[] = 'Menguasai Mata Pelajaran yang dicari (+35%)';
                }
            } else {
                $score += 35; // Netral jika filter tidak spesifik
            }

            if ($gradeLevelId) {
                if ($hasGrade) {
                    $score += 30;
                    $reasons[] = 'Berpengalaman di Tingkatan Kelas ini (+30%)';
                }
            } else {
                $score += 30;
            }

            if ($topicLevelId) {
                if ($hasTopicLevel) {
                    $score += 35;
                    $reasons[] = 'Kompeten pada Level Materi Ajar yang dituju (+35%)';
                }
            } else {
                $score += 35;
            }

            return [
                'teacher' => $teacher,
                'match_score' => min(100, $score),
                'matches_subject' => $hasSubject,
                'matches_grade' => $hasGrade,
                'matches_topic_level' => $hasTopicLevel,
                'is_perfect_match' => ($subjectId ? $hasSubject : true)
                    && ($gradeLevelId ? $hasGrade : true)
                    && ($topicLevelId ? $hasTopicLevel : true),
                'reasons' => $reasons,
            ];
        })
        ->sortByDesc('match_score')
        ->values()
        ->take($limit);
    }
}


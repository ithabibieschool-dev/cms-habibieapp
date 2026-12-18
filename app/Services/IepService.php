<?php

namespace App\Services;

use App\Models\IepGoal;
use App\Models\IndividualizedEducationPlan;
use App\Models\Student;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class IepService
{
    /**
     * Get paginated IEP records with filtering.
     */
    public function getIepList(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = IndividualizedEducationPlan::with([
            'student.currentClass',
            'mentor',
            'academicYear',
            'semester',
        ])->withCount('goals');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('student', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nisn', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['learning_style'])) {
            $query->where('learning_style', $filters['learning_style']);
        }

        return $query->latest()->paginate($perPage)->withQueryString();
    }

    /**
     * Get overview statistics for IEP module.
     */
    public function getStats(): array
    {
        $iepStats = IndividualizedEducationPlan::toBase()
            ->selectRaw("
                COUNT(*) as total_ieps,
                COUNT(CASE WHEN status = 'aktif' THEN 1 END) as active_ieps,
                COUNT(CASE WHEN status = 'ditinjau' THEN 1 END) as review_ieps,
                COUNT(DISTINCT CASE WHEN status = 'aktif' THEN student_id END) as students_with_iep
            ")
            ->first();

        $totalHomeschoolingStudents = Student::where('learning_type', 'homeschooling')
            ->where('status', 'aktif')
            ->count();

        $goalStats = IepGoal::toBase()
            ->selectRaw("
                COUNT(*) as total_goals,
                COUNT(CASE WHEN status = 'tercapai' THEN 1 END) as achieved_goals
            ")
            ->first();

        $totalGoals = (int) ($goalStats->total_goals ?? 0);
        $achievedGoals = (int) ($goalStats->achieved_goals ?? 0);
        $goalAchievementRate = $totalGoals > 0 ? round(($achievedGoals / $totalGoals) * 100) : 0;

        return [
            'total_ieps' => (int) ($iepStats->total_ieps ?? 0),
            'active_ieps' => (int) ($iepStats->active_ieps ?? 0),
            'review_ieps' => (int) ($iepStats->review_ieps ?? 0),
            'total_homeschooling_students' => $totalHomeschoolingStudents,
            'students_with_iep' => (int) ($iepStats->students_with_iep ?? 0),
            'achieved_goals' => $achievedGoals,
            'goal_achievement_rate' => $goalAchievementRate,
        ];
    }

    /**
     * Create a new IEP document.
     */
    public function createIep(array $data): IndividualizedEducationPlan
    {
        return DB::transaction(function () use ($data) {
            $iep = IndividualizedEducationPlan::create([
                'student_id' => $data['student_id'],
                'academic_year_id' => $data['academic_year_id'] ?? null,
                'semester_id' => $data['semester_id'] ?? null,
                'mentor_id' => $data['mentor_id'] ?? null,
                'learning_style' => $data['learning_style'] ?? 'campuran',
                'strengths' => $data['strengths'] ?? null,
                'challenges' => $data['challenges'] ?? null,
                'accommodations' => $data['accommodations'] ?? null,
                'curriculum_focus' => $data['curriculum_focus'] ?? null,
                'status' => $data['status'] ?? 'draft',
                'review_date' => $data['review_date'] ?? null,
                'parent_notes' => $data['parent_notes'] ?? null,
            ]);

            // Jika ada initial goals yang disertakan
            if (!empty($data['goals']) && is_array($data['goals'])) {
                foreach ($data['goals'] as $index => $goalData) {
                    $iep->goals()->create([
                        'subject_id' => $goalData['subject_id'] ?? null,
                        'category' => $goalData['category'] ?? 'akademik',
                        'title' => $goalData['title'],
                        'description' => $goalData['description'] ?? null,
                        'target_date' => $goalData['target_date'] ?? null,
                        'status' => $goalData['status'] ?? 'belum_mulai',
                        'evidence_notes' => $goalData['evidence_notes'] ?? null,
                        'order' => $index + 1,
                    ]);
                }
            }

            return $iep;
        });
    }

    /**
     * Update an IEP document.
     */
    public function updateIep(IndividualizedEducationPlan $iep, array $data): IndividualizedEducationPlan
    {
        $iep->update([
            'academic_year_id' => array_key_exists('academic_year_id', $data) ? ($data['academic_year_id'] ?: null) : $iep->academic_year_id,
            'semester_id' => array_key_exists('semester_id', $data) ? ($data['semester_id'] ?: null) : $iep->semester_id,
            'mentor_id' => array_key_exists('mentor_id', $data) ? ($data['mentor_id'] ?: null) : $iep->mentor_id,
            'learning_style' => $data['learning_style'] ?? $iep->learning_style,
            'strengths' => array_key_exists('strengths', $data) ? $data['strengths'] : $iep->strengths,
            'challenges' => array_key_exists('challenges', $data) ? $data['challenges'] : $iep->challenges,
            'accommodations' => array_key_exists('accommodations', $data) ? $data['accommodations'] : $iep->accommodations,
            'curriculum_focus' => array_key_exists('curriculum_focus', $data) ? $data['curriculum_focus'] : $iep->curriculum_focus,
            'status' => $data['status'] ?? $iep->status,
            'review_date' => array_key_exists('review_date', $data) ? ($data['review_date'] ?: null) : $iep->review_date,
            'parent_notes' => array_key_exists('parent_notes', $data) ? $data['parent_notes'] : $iep->parent_notes,
        ]);

        return $iep;
    }

    /**
     * Delete an IEP document.
     */
    public function deleteIep(IndividualizedEducationPlan $iep): bool
    {
        return (bool) $iep->delete();
    }

    /**
     * Add a target goal to an existing IEP.
     */
    public function addGoal(IndividualizedEducationPlan $iep, array $data): IepGoal
    {
        $maxOrder = $iep->goals()->max('order') ?? 0;

        return $iep->goals()->create([
            'subject_id' => !empty($data['subject_id']) ? $data['subject_id'] : null,
            'category' => $data['category'] ?? 'akademik',
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'target_date' => !empty($data['target_date']) ? $data['target_date'] : null,
            'status' => $data['status'] ?? 'belum_mulai',
            'evidence_notes' => $data['evidence_notes'] ?? null,
            'order' => isset($data['order']) ? (int) $data['order'] : ($maxOrder + 1),
        ]);
    }

    /**
     * Update an IEP goal.
     */
    public function updateGoal(IepGoal $goal, array $data): IepGoal
    {
        $goal->update([
            'subject_id' => array_key_exists('subject_id', $data) ? ($data['subject_id'] ?: null) : $goal->subject_id,
            'category' => $data['category'] ?? $goal->category,
            'title' => $data['title'] ?? $goal->title,
            'description' => array_key_exists('description', $data) ? $data['description'] : $goal->description,
            'target_date' => array_key_exists('target_date', $data) ? ($data['target_date'] ?: null) : $goal->target_date,
            'status' => $data['status'] ?? $goal->status,
            'evidence_notes' => array_key_exists('evidence_notes', $data) ? $data['evidence_notes'] : $goal->evidence_notes,
            'order' => isset($data['order']) ? (int) $data['order'] : $goal->order,
        ]);

        return $goal;
    }

    /**
     * Delete an IEP goal.
     */
    public function deleteGoal(IepGoal $goal): bool
    {
        return (bool) $goal->delete();
    }

    /**
     * Get detailed IEP with evaluated metrics.
     */
    public function getIepDetail(IndividualizedEducationPlan $iep): array
    {
        $iep->load([
            'student.currentClass',
            'mentor',
            'academicYear',
            'semester',
            'goals.subject',
        ]);

        $goals = $iep->goals;
        $totalGoals = $goals->count();
        $achievedGoals = $goals->where('status', 'tercapai')->count();
        $inProgressGoals = $goals->where('status', 'dalam_proses')->count();
        $notStartedGoals = $goals->where('status', 'belum_mulai')->count();
        $needsRevisionGoals = $goals->where('status', 'perlu_penyesuaian')->count();

        $percentage = $totalGoals > 0 ? round(($achievedGoals / $totalGoals) * 100) : 0;

        return [
            'iep' => $iep,
            'metrics' => [
                'total_goals' => $totalGoals,
                'achieved_goals' => $achievedGoals,
                'in_progress_goals' => $inProgressGoals,
                'not_started_goals' => $notStartedGoals,
                'needs_revision_goals' => $needsRevisionGoals,
                'achievement_percentage' => $percentage,
            ],
        ];
    }
}

<?php

namespace App\Services;

use App\Models\TrialClass;
use App\Models\TrialClassDiagnostic;
use App\Models\TrialClassTeacherRecommendation;
use Illuminate\Support\Facades\DB;

class TrialClassDiagnosticService
{
    public function __construct(
        protected TeacherCompetencyService $teacherCompetencyService
    ) {}

    /**
     * Record diagnostic observation items for a trial class and generate teacher recommendations.
     *
     * @param array<int, array{
     *     subject_id: int,
     *     current_grade_level_id?: int|null,
     *     recommended_grade_level_id: int,
     *     subject_topic_id: int,
     *     current_topic_level_id: int,
     *     recommended_topic_level_id: int,
     *     diagnostic_score?: float|null,
     *     observer_notes?: string|null
     * }> $items
     */
    public function recordDiagnostics(TrialClass $trialClass, array $items): TrialClass
    {
        return DB::transaction(function () use ($trialClass, $items) {
            // 1. Simpan item-item observasi diagnostik
            $trialClass->diagnostics()->delete();

            $savedDiagnostics = [];
            foreach ($items as $item) {
                $savedDiagnostics[] = $trialClass->diagnostics()->create([
                    'subject_id' => $item['subject_id'],
                    'current_grade_level_id' => $item['current_grade_level_id'] ?? $trialClass->target_grade_level_id,
                    'recommended_grade_level_id' => $item['recommended_grade_level_id'],
                    'subject_topic_id' => $item['subject_topic_id'],
                    'current_topic_level_id' => $item['current_topic_level_id'],
                    'recommended_topic_level_id' => $item['recommended_topic_level_id'],
                    'diagnostic_score' => $item['diagnostic_score'] ?? null,
                    'observer_notes' => $item['observer_notes'] ?? null,
                ]);
            }

            // 2. Jalankan Matching Engine untuk menghasilkan rekomendasi guru multi-guru
            $branchId = $trialClass->targetGradeLevel?->school_branch_id;

            // Pertahankan guru yang sebelumnya sudah dipilih jika ada
            $previouslySelectedEmpIds = $trialClass->teacherRecommendations()
                ->where('is_selected', true)
                ->pluck('employee_id')
                ->all();

            $trialClass->teacherRecommendations()->delete();

            foreach ($savedDiagnostics as $diagnostic) {
                $eligibleTeachers = $this->teacherCompetencyService->findEligibleTeachers([
                    'branch_id' => $branchId,
                    'subject_id' => $diagnostic->subject_id,
                    'grade_level_id' => $diagnostic->recommended_grade_level_id,
                    'topic_level_id' => $diagnostic->recommended_topic_level_id,
                    'limit' => 5,
                ]);

                foreach ($eligibleTeachers as $match) {
                    $isSelected = in_array($match['teacher']->id, $previouslySelectedEmpIds)
                        || ($trialClass->assigned_teacher_id === $match['teacher']->id);

                    TrialClassTeacherRecommendation::updateOrCreate(
                        [
                            'trial_class_id' => $trialClass->id,
                            'employee_id' => $match['teacher']->id,
                            'subject_id' => $diagnostic->subject_id,
                        ],
                        [
                            'match_score' => $match['match_score'],
                            'match_reasons' => $match['reasons'],
                            'is_selected' => $isSelected,
                        ]
                    );
                }
            }

            // 3. Update status trial class menjadi selesai jika sudah diobservasi
            $updateFields = [];
            if (in_array($trialClass->status, ['terjadwal', 'menunggu_jadwal'])) {
                $updateFields['status'] = 'selesai';
            }

            // Jika belum punya assigned_teacher, otomatis tetapkan guru terbaik (skor tertinggi) sebagai default
            if (! $trialClass->assigned_teacher_id) {
                $topTeacherRec = $trialClass->teacherRecommendations()->orderByDesc('match_score')->first();
                if ($topTeacherRec) {
                    $updateFields['assigned_teacher_id'] = $topTeacherRec->employee_id;
                    $topTeacherRec->update(['is_selected' => true]);
                }
            }

            if (! empty($updateFields)) {
                $trialClass->update($updateFields);
            }

            return $trialClass->fresh([
                'diagnostics.subject',
                'diagnostics.recommendedGradeLevel',
                'diagnostics.topic',
                'diagnostics.currentTopicLevel',
                'diagnostics.recommendedTopicLevel',
                'teacherRecommendations.teacher.subjects',
            ]);
        });
    }

    /**
     * Set a recommended teacher as the official assigned instructor for this student.
     */
    public function selectRecommendedTeacher(TrialClass $trialClass, int $employeeId, ?int $subjectId = null): TrialClass
    {
        return DB::transaction(function () use ($trialClass, $employeeId, $subjectId) {
            // Tandai rekomendasi guru terkait
            $query = $trialClass->teacherRecommendations();
            if ($subjectId) {
                $query->where('subject_id', $subjectId);
            }
            $query->update(['is_selected' => false]);

            $targetRec = $trialClass->teacherRecommendations()
                ->where('employee_id', $employeeId);
            if ($subjectId) {
                $targetRec->where('subject_id', $subjectId);
            }
            $targetRec->update(['is_selected' => true]);

            // Update penetapan assigned_teacher_id di TrialClass
            $trialClass->update([
                'assigned_teacher_id' => $employeeId,
            ]);

            return $trialClass->fresh(['teacherRecommendations.teacher', 'assignedTeacher']);
        });
    }

    /**
     * Get detailed diagnostic report with ranked teacher recommendations.
     */
    public function getDiagnosticsWithRecommendations(TrialClass $trialClass): array
    {
        $trialClass->loadMissing([
            'targetGradeLevel',
            'assignedTeacher',
            'diagnostics.subject',
            'diagnostics.currentGradeLevel',
            'diagnostics.recommendedGradeLevel',
            'diagnostics.topic',
            'diagnostics.currentTopicLevel',
            'diagnostics.recommendedTopicLevel',
            'teacherRecommendations.teacher.subjects',
            'teacherRecommendations.teacher.gradeLevels',
            'teacherRecommendations.subject',
        ]);

        return [
            'trial_class' => $trialClass,
            'diagnostics' => $trialClass->diagnostics,
            'recommendations' => $trialClass->teacherRecommendations,
            'assigned_teacher' => $trialClass->assignedTeacher,
        ];
    }
}


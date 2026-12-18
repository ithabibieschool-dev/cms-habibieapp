<?php

namespace App\Services;

use App\Models\Student;
use App\Models\StudentLevelProgress;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use Illuminate\Support\Facades\DB;

class StudentMasteryProgressService
{
    /**
     * Create or update a student's learning progress for a specific topic level.
     */
    public function updateLevelProgress(Student $student, int $topicLevelId, array $data): StudentLevelProgress
    {
        $level = TopicLevel::with('topic.subject', 'topic.gradeLevel')->findOrFail($topicLevelId);

        $status = $data['status'] ?? 'sedang_belajar';
        $completedAt = $data['completed_at'] ?? null;
        if ($status === 'tuntas' && ! $completedAt) {
            $completedAt = now()->toDateString();
        }

        $startedAt = $data['started_at'] ?? null;
        if (in_array($status, ['sedang_belajar', 'tuntas']) && ! $startedAt) {
            $startedAt = now()->toDateString();
        }

        return DB::transaction(function () use ($student, $level, $data, $status, $startedAt, $completedAt) {
            return StudentLevelProgress::updateOrCreate(
                [
                    'student_id' => $student->id,
                    'topic_level_id' => $level->id,
                ],
                [
                    'subject_id' => $level->topic->subject_id,
                    'grade_level_id' => $level->topic->grade_level_id,
                    'subject_topic_id' => $level->subject_topic_id,
                    'employee_id' => $data['employee_id'] ?? null,
                    'academic_year_id' => $data['academic_year_id'] ?? null,
                    'status' => $status,
                    'mastery_score' => $data['mastery_score'] ?? null,
                    'started_at' => $startedAt,
                    'completed_at' => $completedAt,
                    'teacher_notes' => $data['teacher_notes'] ?? null,
                ]
            )->fresh(['subject', 'gradeLevel', 'topic', 'level', 'teacher']);
        });
    }

    /**
     * Get a comprehensive mastery report for a student across all topics and levels.
     */
    public function getStudentProgressReport(Student $student): array
    {
        $student->loadMissing([
            'currentClass.gradeLevel',
            'levelProgress.subject',
            'levelProgress.gradeLevel',
            'levelProgress.topic',
            'levelProgress.level',
            'levelProgress.teacher',
        ]);

        $progressRecords = $student->levelProgress;

        $totalMastered = $progressRecords->where('status', 'tuntas')->count();
        $totalInProgress = $progressRecords->where('status', 'sedang_belajar')->count();
        $totalRemedial = $progressRecords->where('status', 'remedial')->count();

        $scores = $progressRecords->whereNotNull('mastery_score')->pluck('mastery_score');
        $averageScore = $scores->count() > 0 ? round($scores->average(), 1) : 0;

        // Kelompokkan per mata pelajaran
        $bySubject = $progressRecords->groupBy('subject_id')->map(function ($items, $subjectId) {
            $subject = $items->first()->subject;
            $masteredCount = $items->where('status', 'tuntas')->count();
            $totalCount = $items->count();

            return [
                'subject_id' => $subjectId,
                'subject_name' => $subject ? $subject->name : 'Mata Pelajaran',
                'subject_code' => $subject ? $subject->code : '-',
                'mastered_count' => $masteredCount,
                'total_tracked' => $totalCount,
                'completion_percentage' => $totalCount > 0 ? round(($masteredCount / $totalCount) * 100) : 0,
                'items' => $items,
            ];
        })->values();

        return [
            'student' => $student,
            'summary' => [
                'total_mastered' => $totalMastered,
                'total_in_progress' => $totalInProgress,
                'total_remedial' => $totalRemedial,
                'total_tracked' => $progressRecords->count(),
                'average_score' => $averageScore,
            ],
            'subjects' => $bySubject,
            'all_progress' => $progressRecords,
        ];
    }

    /**
     * Automatically initialize baseline learning progress for a newly enrolled student from their trial class assessment.
     */
    public function initializeBaselineFromTrialClass(Student $student, TrialClass $trialClass): void
    {
        $trialClass->loadMissing(['diagnostics.topic', 'assignedTeacher']);

        DB::transaction(function () use ($student, $trialClass) {
            foreach ($trialClass->diagnostics as $diag) {
                // 1. Level saat diobservasi dianggap telah tuntas (baseline siswa)
                if ($diag->current_topic_level_id) {
                    $this->updateLevelProgress($student, $diag->current_topic_level_id, [
                        'status' => 'tuntas',
                        'mastery_score' => $diag->diagnostic_score ?? 80.0,
                        'completed_at' => now()->toDateString(),
                        'teacher_notes' => 'Baseline penguasaan materi awal terverifikasi saat Trial Class.',
                    ]);
                }

                // 2. Level rekomendasi dipetakan sebagai target belajar aktif ('sedang_belajar') dengan guru yang ditugaskan
                if ($diag->recommended_topic_level_id && $diag->recommended_topic_level_id !== $diag->current_topic_level_id) {
                    $this->updateLevelProgress($student, $diag->recommended_topic_level_id, [
                        'status' => 'sedang_belajar',
                        'employee_id' => $trialClass->assigned_teacher_id,
                        'started_at' => now()->toDateString(),
                        'teacher_notes' => 'Target pembelajaran hasil rekomendasi observasi diagnostik Trial Class.',
                    ]);
                }
            }
        });
    }
}

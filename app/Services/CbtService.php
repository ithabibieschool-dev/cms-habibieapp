<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\CbtExam;
use App\Models\CbtExamAnswer;
use App\Models\CbtExamAttempt;
use App\Models\CbtQuestion;
use App\Models\Employee;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentGrade;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CbtService
{
    public function getDashboardData(User $user, ?int $semesterId = null, ?int $selectedExamId = null): array
    {
        $semesters = Semester::with('academicYear')->orderByDesc('is_active')->orderByDesc('id')->get();
        $activeSemester = $semesterId
            ? $semesters->firstWhere('id', $semesterId)
            : ($semesters->firstWhere('is_active', true) ?? $semesters->first());

        $currentSemesterId = $activeSemester?->id;

        $isStudent = $user->hasRole('Siswa') && !$user->hasRole('Superadmin');
        $studentProfile = $isStudent
            ? Student::where('user_id', $user->id)->first()
            : null;

        $examsQuery = CbtExam::with([
            'subject:id,name,code',
            'schoolClass:id,name',
            'teacher:id,name',
            'assessment:id,title,type,weight',
        ])
            ->withCount(['questions', 'attempts'])
            ->orderByDesc('id');

        if ($currentSemesterId) {
            $examsQuery->where('semester_id', $currentSemesterId);
        }

        if ($isStudent && $studentProfile) {
            $examsQuery->where('status', 'published');
            app(AcademicPlacementService::class)->applyStudentPlacementFilter($examsQuery, $studentProfile, null, false);
        }

        $exams = $examsQuery->get();
        $selectedExam = $selectedExamId
            ? $exams->firstWhere('id', $selectedExamId)
            : $exams->first();

        $questions = [];
        $attempts = [];
        $studentAttemptsMap = [];

        if ($isStudent && $studentProfile) {
            $studentAttemptsMap = CbtExamAttempt::where('student_id', $studentProfile->id)
                ->whereIn('cbt_exam_id', $exams->pluck('id'))
                ->get()
                ->keyBy('cbt_exam_id')
                ->all();
        }

        if ($selectedExam && !$isStudent) {
            $questions = CbtQuestion::where('cbt_exam_id', $selectedExam->id)
                ->orderBy('order')
                ->orderBy('id')
                ->get();

            $attempts = CbtExamAttempt::with([
                'student:id,name,nis,current_class_id',
                'student.currentClass:id,name',
                'answers.question:id,cbt_exam_id,question_type,question_text,points',
            ])
                ->where('cbt_exam_id', $selectedExam->id)
                ->orderByDesc('final_score')
                ->get();
        }

        return [
            'semesters' => $semesters,
            'activeSemester' => $activeSemester,
            'exams' => $exams,
            'selectedExam' => $selectedExam,
            'questions' => $questions,
            'attempts' => $attempts,
            'studentProfile' => $studentProfile,
            'studentAttemptsMap' => $studentAttemptsMap,
            'subjects' => Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']),
            'classes' => SchoolClass::orderBy('name')->get(['id', 'name', 'academic_year_id']),
            'assessments' => Assessment::when($currentSemesterId, fn ($q) => $q->where('semester_id', $currentSemesterId))
                ->orderByDesc('id')
                ->get(['id', 'title', 'subject_id', 'school_class_id', 'semester_id', 'type']),
            'stats' => [
                'total_exams' => $exams->count(),
                'published_exams' => $exams->where('status', 'published')->count(),
                'total_questions' => $exams->sum('questions_count'),
                'total_attempts' => $exams->sum('attempts_count'),
            ],
        ];
    }

    public function createExam(array $data, ?int $userId = null): CbtExam
    {
        if (empty($data['token'])) {
            $data['token'] = strtoupper(Str::random(6));
        } else {
            $data['token'] = strtoupper(trim($data['token']));
        }

        if (empty($data['teacher_id']) && $userId) {
            $emp = Employee::where('user_id', $userId)->first();
            if ($emp) {
                $data['teacher_id'] = $emp->id;
            }
        }

        return CbtExam::create($data);
    }

    public function updateExam(CbtExam $exam, array $data): CbtExam
    {
        if (!empty($data['token'])) {
            $data['token'] = strtoupper(trim($data['token']));
        }
        $exam->update($data);
        return $exam;
    }

    public function deleteExam(CbtExam $exam): void
    {
        $exam->delete();
    }

    public function storeQuestion(CbtExam $exam, array $data): CbtQuestion
    {
        $nextOrder = (int) CbtQuestion::where('cbt_exam_id', $exam->id)->max('order') + 1;

        return CbtQuestion::create([
            'cbt_exam_id' => $exam->id,
            'question_type' => $data['question_type'],
            'question_text' => $data['question_text'],
            'options' => $data['options'] ?? null,
            'correct_answer' => $data['correct_answer'] ?? null,
            'points' => $data['points'] ?? 10,
            'explanation' => $data['explanation'] ?? null,
            'order' => $data['order'] ?? $nextOrder,
        ]);
    }

    public function deleteQuestion(CbtQuestion $question): void
    {
        $question->delete();
    }

    /**
     * Start or resume a student's CBT exam attempt after verifying token.
     */
    public function startAttempt(CbtExam $exam, Student $student, string $token): CbtExamAttempt
    {
        return DB::transaction(function () use ($exam, $student, $token) {
            if ($exam->status !== 'published') {
                throw ValidationException::withMessages([
                    'token' => 'Sesi ujian ini belum dibuka atau sudah ditutup.',
                ]);
            }

            if (strtoupper(trim($token)) !== strtoupper(trim($exam->token))) {
                throw ValidationException::withMessages([
                    'token' => 'Kode token ujian tidak sesuai. Silakan periksa kembali token dari pengawas/guru.',
                ]);
            }

            $existing = CbtExamAttempt::where('cbt_exam_id', $exam->id)
                ->where('student_id', $student->id)
                ->first();

            if ($existing) {
                if ($existing->status !== 'ongoing') {
                    throw ValidationException::withMessages([
                        'token' => 'Anda sudah menyelesaikan atau mengumpulkan ujian ini.',
                    ]);
                }
                return $existing;
            }

            $questionIds = CbtQuestion::where('cbt_exam_id', $exam->id)
                ->orderBy('order')
                ->orderBy('id')
                ->pluck('id')
                ->all();

            if ($exam->randomize_questions) {
                shuffle($questionIds);
            }

            $startedAt = now();
            $expiresAt = $startedAt->copy()->addMinutes(max(1, $exam->duration_minutes));

            return CbtExamAttempt::create([
                'cbt_exam_id' => $exam->id,
                'student_id' => $student->id,
                'started_at' => $startedAt,
                'expires_at' => $expiresAt,
                'question_order' => array_values($questionIds),
                'tab_switch_count' => 0,
                'violation_logs' => [],
                'status' => 'ongoing',
            ]);
        });
    }

    /**
     * Autosave a single question answer while the student is taking the exam.
     */
    public function saveSingleAnswer(CbtExamAttempt $attempt, int $questionId, mixed $answerValue): CbtExamAnswer
    {
        if ($attempt->status !== 'ongoing') {
            throw ValidationException::withMessages([
                'attempt' => 'Sesi ujian telah berakhir atau didiskualifikasi.',
            ]);
        }

        if ($attempt->expires_at && now()->gt($attempt->expires_at->copy()->addSeconds(120))) {
            throw ValidationException::withMessages([
                'attempt' => 'Waktu pengerjaan ujian telah habis.',
            ]);
        }

        return CbtExamAnswer::updateOrCreate(
            [
                'cbt_exam_attempt_id' => $attempt->id,
                'cbt_question_id' => $questionId,
            ],
            [
                'answer_value' => $answerValue,
            ]
        );
    }

    /**
     * Submit and auto-grade objective questions (multiple_choice, multiple_answer, matching) + sync to Gradebook.
     */
    public function submitAttempt(CbtExamAttempt $attempt, array $answersInput, string $targetStatus = 'submitted'): CbtExamAttempt
    {
        return DB::transaction(function () use ($attempt, $answersInput, $targetStatus) {
            $lockedAttempt = CbtExamAttempt::lockForUpdate()->findOrFail($attempt->id);

            if ($lockedAttempt->status !== 'ongoing') {
                throw ValidationException::withMessages([
                    'attempt' => 'Ujian ini tidak dapat dikumpulkan karena status sesi adalah: ' . $lockedAttempt->status,
                ]);
            }

            if ($lockedAttempt->expires_at && now()->gt($lockedAttempt->expires_at->copy()->addSeconds(120))) {
                $lockedAttempt->update([
                    'status' => 'disqualified',
                    'submitted_at' => now(),
                ]);
                throw ValidationException::withMessages([
                    'attempt' => 'Waktu pengerjaan ujian telah berakhir melewati batas toleransi pengumpulan.',
                ]);
            }

            $exam = CbtExam::with('questions')->findOrFail($lockedAttempt->cbt_exam_id);
            $questions = $exam->questions;

            $objectivePoints = 0.0;
            $essayPoints = 0.0;
            $maxTotalPoints = (float) $questions->sum('points');
            $hasEssay = false;

            foreach ($questions as $q) {
                $rawStudentAnswer = $answersInput[$q->id] ?? $answersInput[(string) $q->id] ?? null;
                $qMaxPoints = (float) $q->points;

                if ($q->question_type === 'essay') {
                    $hasEssay = true;
                    $existingAns = CbtExamAnswer::where('cbt_exam_attempt_id', $lockedAttempt->id)
                        ->where('cbt_question_id', $q->id)
                        ->first();

                    $earned = $existingAns ? (float) $existingAns->points_earned : 0.0;
                    $essayPoints += $earned;

                    CbtExamAnswer::updateOrCreate(
                        [
                            'cbt_exam_attempt_id' => $lockedAttempt->id,
                            'cbt_question_id' => $q->id,
                        ],
                        [
                            'answer_value' => $rawStudentAnswer ?? $existingAns?->answer_value,
                            'is_correct' => $existingAns?->is_correct,
                            'points_earned' => $earned,
                        ]
                    );
                    continue;
                }

                // Evaluasi Soal Objektif
                [$isCorrect, $earned] = $this->evaluateObjectiveQuestion($q, $rawStudentAnswer, $qMaxPoints);
                $objectivePoints += $earned;

                CbtExamAnswer::updateOrCreate(
                    [
                        'cbt_exam_attempt_id' => $lockedAttempt->id,
                        'cbt_question_id' => $q->id,
                    ],
                    [
                        'answer_value' => $rawStudentAnswer,
                        'is_correct' => $isCorrect,
                        'points_earned' => $earned,
                    ]
                );
            }

            $totalPointsEarned = $objectivePoints + $essayPoints;
            $finalScore = $maxTotalPoints > 0
                ? round(($totalPointsEarned / $maxTotalPoints) * 100, 2)
                : 0.0;

            $finalStatus = $targetStatus;
            if ($targetStatus === 'submitted' && !$hasEssay) {
                $finalStatus = 'graded';
            }

            $lockedAttempt->update([
                'submitted_at' => $lockedAttempt->submitted_at ?? now(),
                'objective_score' => round($objectivePoints, 2),
                'essay_score' => round($essayPoints, 2),
                'final_score' => $finalScore,
                'status' => $finalStatus,
            ]);

            $this->syncAttemptScoreToGradebook($exam, $lockedAttempt->student_id, $finalScore);

            return $lockedAttempt->fresh();
        });
    }

    /**
     * Evaluate a single objective question (multiple_choice, multiple_answer, matching).
     */
    protected function evaluateObjectiveQuestion(CbtQuestion $question, mixed $studentAnswer, float $maxPoints): array
    {
        $correct = $question->correct_answer;

        if ($studentAnswer === null || $studentAnswer === '' || $studentAnswer === []) {
            return [false, 0.0];
        }

        if ($question->question_type === 'multiple_choice') {
            $expectedStr = is_array($correct) ? (string) ($correct[0] ?? '') : (string) $correct;
            $actualStr = is_array($studentAnswer) ? (string) ($studentAnswer[0] ?? '') : (string) $studentAnswer;
            $isMatch = strtoupper(trim($expectedStr)) === strtoupper(trim($actualStr));

            return [$isMatch, $isMatch ? $maxPoints : 0.0];
        }

        if ($question->question_type === 'multiple_answer') {
            $expectedArr = is_array($correct) ? array_map(fn ($v) => strtoupper(trim((string) $v)), $correct) : [strtoupper(trim((string) $correct))];
            $actualArr = is_array($studentAnswer) ? array_map(fn ($v) => strtoupper(trim((string) $v)), $studentAnswer) : [strtoupper(trim((string) $studentAnswer))];

            sort($expectedArr);
            sort($actualArr);

            $isMatch = $expectedArr === $actualArr;
            return [$isMatch, $isMatch ? $maxPoints : 0.0];
        }

        if ($question->question_type === 'matching') {
            if (!is_array($correct) || !is_array($studentAnswer) || empty($correct)) {
                return [false, 0.0];
            }

            $totalPairs = count($correct);
            $correctPairs = 0;

            foreach ($correct as $leftKey => $expectedRightKey) {
                $actualRightKey = $studentAnswer[$leftKey] ?? $studentAnswer[(string) $leftKey] ?? null;
                if ($actualRightKey !== null && strtoupper(trim((string) $actualRightKey)) === strtoupper(trim((string) $expectedRightKey))) {
                    $correctPairs++;
                }
            }

            $earned = round(($correctPairs / $totalPairs) * $maxPoints, 2);
            return [$correctPairs === $totalPairs, $earned];
        }

        return [false, 0.0];
    }

    /**
     * Teacher grades essay answers and updates final score + Gradebook.
     */
    public function gradeEssayAnswers(CbtExamAttempt $attempt, array $grades): CbtExamAttempt
    {
        return DB::transaction(function () use ($attempt, $grades) {
            $exam = CbtExam::with('questions')->findOrFail($attempt->cbt_exam_id);
            $questionsMap = $exam->questions->keyBy('id');

            foreach ($grades as $g) {
                $qId = (int) $g['cbt_question_id'];
                $question = $questionsMap->get($qId);
                if (!$question) {
                    continue;
                }

                $maxQPoints = (float) $question->points;
                $earned = min($maxQPoints, max(0.0, (float) ($g['points_earned'] ?? 0)));

                CbtExamAnswer::updateOrCreate(
                    [
                        'cbt_exam_attempt_id' => $attempt->id,
                        'cbt_question_id' => $qId,
                    ],
                    [
                        'points_earned' => $earned,
                        'is_correct' => $earned >= ($maxQPoints * 0.5),
                        'teacher_feedback' => $g['teacher_feedback'] ?? null,
                    ]
                );
            }

            $allAnswers = CbtExamAnswer::with('question')->where('cbt_exam_attempt_id', $attempt->id)->get();
            $objectiveScore = 0.0;
            $essayScore = 0.0;

            foreach ($allAnswers as $ans) {
                if ($ans->question?->question_type === 'essay') {
                    $essayScore += (float) $ans->points_earned;
                } else {
                    $objectiveScore += (float) $ans->points_earned;
                }
            }

            $maxTotalPoints = (float) $exam->questions->sum('points');
            $finalScore = $maxTotalPoints > 0
                ? round((($objectiveScore + $essayScore) / $maxTotalPoints) * 100, 2)
                : 0.0;

            $attempt->update([
                'objective_score' => round($objectiveScore, 2),
                'essay_score' => round($essayScore, 2),
                'final_score' => $finalScore,
                'status' => 'graded',
            ]);

            $this->syncAttemptScoreToGradebook($exam, $attempt->student_id, $finalScore);

            return $attempt->fresh();
        });
    }

    /**
     * Log anti-cheat tab switch or fullscreen exit violation; auto-lock/disqualify if limit reached.
     */
    public function logViolation(CbtExamAttempt $attempt, string $violationType, ?string $details = null): CbtExamAttempt
    {
        return DB::transaction(function () use ($attempt, $violationType, $details) {
            if ($attempt->status !== 'ongoing') {
                return $attempt;
            }

            $exam = CbtExam::findOrFail($attempt->cbt_exam_id);
            $newCount = (int) $attempt->tab_switch_count + 1;

            $logs = is_array($attempt->violation_logs) ? $attempt->violation_logs : [];
            $logs[] = [
                'type' => $violationType,
                'details' => $details,
                'timestamp' => now()->toIso8601String(),
            ];

            $newStatus = $attempt->status;
            $submittedAt = $attempt->submitted_at;

            if ($exam->max_tab_switches > 0 && $newCount >= $exam->max_tab_switches) {
                $newStatus = 'disqualified';
                $submittedAt = now();
            }

            $attempt->update([
                'tab_switch_count' => $newCount,
                'violation_logs' => $logs,
                'status' => $newStatus,
                'submitted_at' => $submittedAt,
            ]);

            return $attempt->fresh();
        });
    }

    /**
     * Synchronize a student's CBT final score directly into StudentGrade (Gradebook).
     */
    public function syncAttemptScoreToGradebook(CbtExam $exam, int $studentId, float $finalScore): void
    {
        if (!$exam->assessment_id) {
            return;
        }

        StudentGrade::updateOrCreate(
            [
                'assessment_id' => $exam->assessment_id,
                'student_id' => $studentId,
            ],
            [
                'score' => $finalScore,
                'feedback' => "Skor otomatis dari CBT: {$exam->title}",
            ]
        );
    }

    /**
     * Bulk synchronize all submitted/graded attempts of an exam to its linked Gradebook Assessment.
     */
    public function syncAllAttemptsToGradebook(CbtExam $exam): int
    {
        if (!$exam->assessment_id) {
            throw ValidationException::withMessages([
                'assessment_id' => 'Ujian CBT ini belum dihubungkan ke komponen Penilaian (Assessment) pada Buku Nilai.',
            ]);
        }

        $attempts = CbtExamAttempt::where('cbt_exam_id', $exam->id)
            ->whereIn('status', ['submitted', 'graded', 'disqualified'])
            ->get();

        foreach ($attempts as $att) {
            $this->syncAttemptScoreToGradebook($exam, $att->student_id, (float) $att->final_score);
        }

        return $attempts->count();
    }
}


<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentGrade;
use App\Models\Subject;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class GradebookService
{
    /**
     * Get the full gradebook matrix and analytics for a specific class, subject, and semester.
     * Supports unlimited Grading Tree hierarchy (Parent -> Sub-components), Drop Lowest Grade,
     * and Automatic Attendance Sync.
     */
    public function getGradebook(int $classId, int $subjectId, ?int $semesterId = null): array
    {
        $class = SchoolClass::with(['gradeLevel', 'homeroomTeacher', 'academicYear'])->findOrFail($classId);
        $subject = Subject::findOrFail($subjectId);

        $semester = $semesterId
            ? Semester::findOrFail($semesterId)
            : Semester::where('academic_year_id', $class->academic_year_id)
                ->where('is_active', true)
                ->first()
                ?? Semester::where('academic_year_id', $class->academic_year_id)->first();

        $activeSemesterId = $semester?->id;

        // Ambil semua asesmen untuk kelas, mapel, dan semester ini
        $assessments = Assessment::where('school_class_id', $classId)
            ->where('subject_id', $subjectId)
            ->when($activeSemesterId, function ($q) use ($activeSemesterId) {
                $q->where('semester_id', $activeSemesterId);
            })
            ->with(['teacher', 'parent:id,title'])
            ->orderByRaw('CASE WHEN parent_id IS NULL THEN id ELSE parent_id END')
            ->orderByRaw('CASE WHEN parent_id IS NULL THEN 0 ELSE 1 END')
            ->orderBy('type')
            ->orderBy('date')
            ->orderBy('id')
            ->get();

        // Ambil siswa peserta mapel di kelas ini (termasuk siswa lintas kelas)
        $students = $this->getParticipantStudents($classId, $subjectId, $activeAcademicYearId);

        // Ambil seluruh nilai untuk asesmen-asesmen ini dan indeks dengan composite key O(1)
        $assessmentIds = $assessments->pluck('id');
        $allGrades = StudentGrade::whereIn('assessment_id', $assessmentIds)
            ->get()
            ->keyBy(fn ($g) => "{$g->assessment_id}_{$g->student_id}");

        $rootAssessments = $assessments->whereNull('parent_id');
        $childrenByParent = $assessments->whereNotNull('parent_id')->groupBy('parent_id');

        $finalScores = [];
        $passingCount = 0;
        $totalWeight = $rootAssessments->sum('weight');

        // Susun matriks per siswa dengan dukungan penuh Pohon Komponen Penilaian (Grading Tree)
        $studentRows = $students->map(function ($std) use (
            $rootAssessments,
            $childrenByParent,
            $allGrades,
            &$finalScores,
            &$passingCount
        ) {
            $studentGradesMap = [];
            $formatifScores = [];
            $sumatifScores = [];
            $weightedSum = 0.0;
            $appliedWeight = 0.0;

            foreach ($rootAssessments as $rootAss) {
                $score = $this->evaluateAssessmentNode(
                    $rootAss,
                    $std->id,
                    $childrenByParent,
                    $allGrades,
                    $studentGradesMap
                );

                if ($score !== null) {
                    if ($rootAss->type === 'formatif') {
                        $formatifScores[] = $score;
                    } else {
                        $sumatifScores[] = $score;
                    }

                    $weight = (float) $rootAss->weight;
                    $weightedSum += ($score * $weight);
                    $appliedWeight += $weight;
                }
            }

            $formatifAvg = count($formatifScores) > 0 ? round(array_sum($formatifScores) / count($formatifScores), 1) : null;
            $sumatifAvg = count($sumatifScores) > 0 ? round(array_sum($sumatifScores) / count($sumatifScores), 1) : null;

            $finalScore = null;
            if ($appliedWeight > 0) {
                $finalScore = round($weightedSum / $appliedWeight, 1);
            } elseif ($formatifAvg !== null || $sumatifAvg !== null) {
                $allValid = array_merge($formatifScores, $sumatifScores);
                $finalScore = round(array_sum($allValid) / count($allValid), 1);
            }

            $predicate = '-';
            $isPassing = false;
            if ($finalScore !== null) {
                $finalScores[] = $finalScore;
                if ($finalScore >= 90) $predicate = 'A';
                elseif ($finalScore >= 80) $predicate = 'B';
                elseif ($finalScore >= 75) $predicate = 'C';
                else $predicate = 'D';

                $isPassing = $finalScore >= 75;
                if ($isPassing) $passingCount++;
            }

            return [
                'id' => $std->id,
                'name' => $std->name,
                'gender' => $std->gender,
                'nisn' => $std->nisn,
                'nis' => $std->nis,
                'learning_type' => $std->learning_type,
                'grades' => $studentGradesMap,
                'formatif_avg' => $formatifAvg,
                'sumatif_avg' => $sumatifAvg,
                'final_score' => $finalScore,
                'predicate' => $predicate,
                'is_passing' => $isPassing,
            ];
        });

        $totalStudents = $students->count();
        $classAvg = count($finalScores) > 0 ? round(array_sum($finalScores) / count($finalScores), 1) : 0;
        $highestScore = count($finalScores) > 0 ? max($finalScores) : 0;
        $lowestScore = count($finalScores) > 0 ? min($finalScores) : 0;
        $passingRate = $totalStudents > 0 ? round(($passingCount / $totalStudents) * 100, 1) : 0;

        return [
            'class' => $class,
            'subject' => $subject,
            'semester' => $semester,
            'assessments' => $assessments,
            'students' => $studentRows,
            'stats' => [
                'total_students' => $totalStudents,
                'total_assessments' => $assessments->count(),
                'formatif_count' => $assessments->where('type', 'formatif')->count(),
                'sumatif_count' => $assessments->where('type', 'sumatif')->count(),
                'total_weight' => $totalWeight,
                'class_avg' => $classAvg,
                'highest_score' => $highestScore,
                'lowest_score' => $lowestScore,
                'passing_rate' => $passingRate,
            ],
        ];
    }

    /**
     * Evaluasi rekursif sebuah node komponen penilaian dalam struktur pohon (Grading Tree).
     */
    public function evaluateAssessmentNode(
        Assessment $node,
        int $studentId,
        Collection $childrenByParent,
        Collection $allGrades,
        array &$studentGradesMap
    ): ?float {
        /** @var Collection<int, Assessment> $children */
        $children = $childrenByParent->get($node->id, collect());

        if ($children->isEmpty()) {
            $gradeRecord = $allGrades->get("{$node->id}_{$studentId}");
            $score = $gradeRecord?->score !== null ? (float) $gradeRecord->score : null;

            $studentGradesMap[$node->id] = [
                'id' => $gradeRecord?->id,
                'score' => $score,
                'feedback' => $gradeRecord?->feedback,
                'is_computed_parent' => false,
            ];

            return $score;
        }

        // Node Induk: Evaluasi seluruh sub-komponen anak terlebih dahulu
        $childEvaluations = [];
        foreach ($children as $child) {
            $childScore = $this->evaluateAssessmentNode(
                $child,
                $studentId,
                $childrenByParent,
                $allGrades,
                $studentGradesMap
            );

            if ($childScore !== null) {
                $childEvaluations[] = [
                    'score' => $childScore,
                    'weight' => max(1.0, (float) $child->weight),
                ];
            }
        }

        if (empty($childEvaluations)) {
            $directRecord = $allGrades->get("{$node->id}_{$studentId}");
            $directScore = $directRecord?->score !== null ? (float) $directRecord->score : null;

            $studentGradesMap[$node->id] = [
                'id' => $directRecord?->id,
                'score' => $directScore,
                'feedback' => $directRecord?->feedback,
                'is_computed_parent' => true,
            ];

            return $directScore;
        }

        // Terapkan opsi Drop Lowest Grade (abaikan N nilai sub-komponen terendah)
        $dropCount = (int) ($node->drop_lowest_count ?? 0);
        if ($dropCount > 0 && count($childEvaluations) > $dropCount) {
            usort($childEvaluations, fn (array $a, array $b) => $a['score'] <=> $b['score']);
            $childEvaluations = array_slice($childEvaluations, $dropCount);
        }

        $weightedSum = 0.0;
        $totalWeight = 0.0;
        foreach ($childEvaluations as $item) {
            $weightedSum += $item['score'] * $item['weight'];
            $totalWeight += $item['weight'];
        }

        $computedScore = $totalWeight > 0 ? round($weightedSum / $totalWeight, 1) : null;

        $studentGradesMap[$node->id] = [
            'id' => null,
            'score' => $computedScore,
            'feedback' => $dropCount > 0
                ? "Kompilasi sub-komponen (Drop {$dropCount} nilai terendah)"
                : 'Kompilasi otomatis sub-komponen',
            'is_computed_parent' => true,
        ];

        return $computedScore;
    }

    /**
     * Hitung nilai akhir mata pelajaran seorang siswa dengan memperhitungkan Grading Tree.
     */
    public function calculateStudentSubjectFinalScore(Collection $subAssessments, Collection $studentGrades, int $studentId): ?float
    {
        if ($subAssessments->isEmpty()) {
            return null;
        }

        $allGradesKeyed = $studentGrades->keyBy(fn ($g) => "{$g->assessment_id}_{$g->student_id}");
        $rootAssessments = $subAssessments->whereNull('parent_id');
        $childrenByParent = $subAssessments->whereNotNull('parent_id')->groupBy('parent_id');

        $dummyMap = [];
        $weightedSum = 0.0;
        $appliedWeight = 0.0;
        $allRootScores = [];

        foreach ($rootAssessments as $rootAss) {
            $score = $this->evaluateAssessmentNode(
                $rootAss,
                $studentId,
                $childrenByParent,
                $allGradesKeyed,
                $dummyMap
            );

            if ($score !== null) {
                $allRootScores[] = $score;
                $weight = (float) $rootAss->weight;
                $weightedSum += ($score * $weight);
                $appliedWeight += $weight;
            }
        }

        if ($appliedWeight > 0) {
            return round($weightedSum / $appliedWeight, 1);
        }

        if (count($allRootScores) > 0) {
            return round(array_sum($allRootScores) / count($allRootScores), 1);
        }

        return null;
    }

    /**
     * Sinkronisasi otomatis persentase kehadiran siswa ke dalam komponen penilaian:
     * Nilai Kehadiran = (Total Hadir / Total Sesi) * 100
     */
    public function syncAttendanceGrades(Assessment $assessment): int
    {
        return DB::transaction(function () use ($assessment) {
            $classId = (int) $assessment->school_class_id;
            $students = $this->getParticipantStudents(
                $classId,
                $assessment->subject_id ? (int) $assessment->subject_id : null,
                $assessment->academic_year_id ? (int) $assessment->academic_year_id : null,
                ['id']
            );

            if ($students->isEmpty()) {
                return 0;
            }

            $studentIds = $students->pluck('id')->all();

            // 1 query agregasi SQL untuk menghitung Total Hadir & Total Sesi per siswa
            $attendanceStats = StudentAttendance::whereIn('student_id', $studentIds)
                ->where('school_class_id', $classId)
                ->where('academic_year_id', $assessment->academic_year_id)
                ->selectRaw("student_id, COUNT(*) as total_sessions, SUM(CASE WHEN status IN ('hadir', 'terlambat') THEN 1 ELSE 0 END) as present_sessions")
                ->groupBy('student_id')
                ->get()
                ->keyBy('student_id');

            $syncedCount = 0;
            foreach ($students as $std) {
                $stat = $attendanceStats->get($std->id);
                $totalSessions = (int) ($stat->total_sessions ?? 0);
                $presentSessions = (int) ($stat->present_sessions ?? 0);

                $attendanceScore = $totalSessions > 0
                    ? round(($presentSessions / $totalSessions) * 100, 1)
                    : 100.0;

                StudentGrade::updateOrCreate(
                    [
                        'assessment_id' => $assessment->id,
                        'student_id' => $std->id,
                    ],
                    [
                        'score' => $attendanceScore,
                        'feedback' => "Sinkronisasi kehadiran otomatis ({$presentSessions}/{$totalSessions} sesi)",
                    ]
                );
                $syncedCount++;
            }

            return $syncedCount;
        });
    }

    /**
     * Create a new assessment component and initialize empty grades (or sync attendance if enabled).
     */
    public function createAssessment(array $data, ?int $teacherId = null): Assessment
    {
        return DB::transaction(function () use ($data, $teacherId) {
            $data['teacher_id'] = $teacherId ?? ($data['teacher_id'] ?? null);
            $data['is_attendance_synced'] = (bool) ($data['is_attendance_synced'] ?? false);
            $data['drop_lowest_count'] = (int) ($data['drop_lowest_count'] ?? 0);

            $assessment = Assessment::create($data);

            if ($assessment->is_attendance_synced) {
                $this->syncAttendanceGrades($assessment);
                return $assessment;
            }

            $classId = (int) $assessment->school_class_id;
            $students = $this->getParticipantStudents(
                $classId,
                $assessment->subject_id ? (int) $assessment->subject_id : null,
                $assessment->academic_year_id ? (int) $assessment->academic_year_id : null
            );

            foreach ($students as $std) {
                StudentGrade::firstOrCreate([
                    'assessment_id' => $assessment->id,
                    'student_id' => $std->id,
                ], [
                    'score' => null,
                    'feedback' => null,
                ]);
            }

            return $assessment;
        });
    }

    private function getParticipantStudents(
        int $classId,
        ?int $subjectId,
        ?int $academicYearId = null,
        array $columns = ['*']
    ) {
        if ($subjectId) {
            $participantIds = app(AcademicPlacementService::class)->getParticipantStudentIdsForClassSubject(
                $classId,
                $subjectId,
                $academicYearId
            );

            return Student::where('status', 'aktif')
                ->whereIn('id', $participantIds ?: [0])
                ->orderBy('name')
                ->get($columns);
        }

        return Student::where('status', 'aktif')
            ->where(function ($q) use ($classId) {
                $q->where('current_class_id', $classId)
                  ->orWhereHas('enrollments', function ($en) use ($classId) {
                      $en->where('school_class_id', $classId)
                         ->where('status', 'aktif');
                  });
            })
            ->orderBy('name')
            ->get($columns);
    }

    /**
     * Update an assessment component.
     */
    public function updateAssessment(Assessment $assessment, array $data): Assessment
    {
        $assessment->update($data);

        if ($assessment->is_attendance_synced) {
            $this->syncAttendanceGrades($assessment);
        }

        return $assessment;
    }

    /**
     * Delete an assessment component.
     */
    public function deleteAssessment(Assessment $assessment): bool
    {
        return $assessment->delete();
    }

    /**
     * Save/update bulk student grades for a specific assessment.
     */
    public function saveBulkGrades(Assessment $assessment, array $grades): int
    {
        return DB::transaction(function () use ($assessment, $grades) {
            $saved = 0;

            $existingGrades = StudentGrade::where('assessment_id', $assessment->id)
                ->get()
                ->keyBy('student_id');

            foreach ($grades as $item) {
                if (empty($item['student_id'])) {
                    continue;
                }

                $studentId = (int) $item['student_id'];
                $score = isset($item['score']) && $item['score'] !== '' && $item['score'] !== null
                    ? (float) $item['score']
                    : null;
                $feedback = $item['feedback'] ?? null;

                $existing = $existingGrades->get($studentId);
                if ($existing) {
                    $existing->update([
                        'score' => $score,
                        'feedback' => $feedback,
                    ]);
                } else {
                    $created = StudentGrade::create([
                        'assessment_id' => $assessment->id,
                        'student_id' => $studentId,
                        'score' => $score,
                        'feedback' => $feedback,
                    ]);
                    $existingGrades->put($studentId, $created);
                }

                $saved++;
            }

            return $saved;
        });
    }
}

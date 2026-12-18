<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\Employee;
use App\Models\ReportCardSubjectGrade;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentGrade;
use App\Models\StudentReport;
use App\Models\Subject;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReportCardService
{
    public function __construct(
        protected GradebookService $gradebookService,
        protected ?ExtracurricularService $extracurricularService = null,
        protected ?SettingService $settingService = null
    ) {
        $this->extracurricularService ??= app(ExtracurricularService::class);
        $this->settingService ??= app(SettingService::class);
    }

    /**
     * Get class report cards overview for homeroom monitoring.
     */
    public function getClassReportsOverview(int $classId, ?int $semesterId = null): array
    {
        $class = SchoolClass::with(['gradeLevel', 'homeroomTeacher', 'academicYear'])->findOrFail($classId);

        $semester = $semesterId
            ? Semester::findOrFail($semesterId)
            : Semester::where('academic_year_id', $class->academic_year_id)
                ->where('is_active', true)
                ->first()
                ?? Semester::where('academic_year_id', $class->academic_year_id)->first();

        $activeSemesterId = $semester?->id;

        // Seluruh mata pelajaran aktif ditampilkan untuk monitoring wali kelas dan pengisian nilai
        $subjects = Subject::where('is_active', true)
            ->orderBy('order')
            ->orderBy('name')
            ->get();

        $subjectIds = $subjects->pluck('id');

        $students = Student::where('status', 'aktif')
            ->where(function ($q) use ($classId) {
                $q->where('current_class_id', $classId)
                  ->orWhereHas('enrollments', function ($en) use ($classId) {
                      $en->where('school_class_id', $classId)
                         ->where('status', 'aktif');
                  });
            })
            ->with(['reports' => function ($q) use ($activeSemesterId) {
                if ($activeSemesterId) {
                    $q->where('semester_id', $activeSemesterId);
                }
            }])
            ->orderBy('name')
            ->get();

        $studentIds = $students->pluck('id');

        // Fetch all subject grades for this class and semester
        $allSubjectGrades = ReportCardSubjectGrade::where('school_class_id', $classId)
            ->where('semester_id', $activeSemesterId)
            ->whereIn('student_id', $studentIds)
            ->get()
            ->groupBy('student_id');

        $totalSubjectsCount = $subjects->count();

        $items = $students->map(function ($std) use ($allSubjectGrades, $totalSubjectsCount, $subjects) {
            $rep = $std->reports->first();
            $studentGrades = $allSubjectGrades->get($std->id, collect());

            // Count filled subjects
            $filledGrades = $studentGrades->filter(fn ($g) => $g->final_score !== null);
            $filledCount = $filledGrades->count();

            // Map each subject to its current grade
            $subjectGradesMap = [];
            foreach ($subjects as $s) {
                $g = $studentGrades->firstWhere('subject_id', $s->id);
                $subjectGradesMap[$s->id] = $g ? [
                    'id' => $g->id,
                    'final_score' => $g->final_score,
                    'teacher_score' => $g->teacher_score ?? $g->final_score,
                    'predicate' => $g->predicate,
                    'competence_achieved' => $g->competence_achieved,
                    'competence_improved' => $g->competence_improved,
                    'notes' => $g->notes,
                    'updated_by_homeroom' => (bool) $g->updated_by_homeroom,
                    'homeroom_change_reason' => $g->homeroom_change_reason,
                ] : null;
            }

            return [
                'id' => $std->id,
                'name' => $std->name,
                'gender' => $std->gender,
                'nisn' => $std->nisn,
                'nis' => $std->nis,
                'learning_type' => $std->learning_type,
                'filled_subjects_count' => $filledCount,
                'total_subjects_count' => $totalSubjectsCount,
                'subject_grades_map' => $subjectGradesMap,
                'report' => $rep ? [
                    'id' => $rep->id,
                    'status' => $rep->status,
                    'format_type' => $rep->format_type ?? 'nasional',
                    'paper_size' => $rep->paper_size ?? 'A4',
                    'is_locked' => (bool) $rep->is_locked,
                    'locked_at' => $rep->locked_at ? $rep->locked_at->format('Y-m-d H:i') : null,
                    'homeroom_notes' => $rep->homeroom_notes,
                    'character_notes' => $rep->character_notes,
                    'extra_curricular_notes' => $rep->extra_curricular_notes,
                    'school_custom_data' => $rep->school_custom_data ?? [],
                    'extracurricular_data' => $rep->extracurricular_data ?? [],
                    'attendance_data' => $rep->attendance_data ?? [],
                    'issued_date' => $rep->issued_date ? $rep->issued_date->format('Y-m-d') : null,
                ] : null,
            ];
        });

        $totalStudents = $items->count();
        $publishedCount = $items->filter(fn ($i) => $i['report'] && $i['report']['status'] === 'published')->count();
        $draftCount = $items->filter(fn ($i) => $i['report'] && $i['report']['status'] === 'draft')->count();
        $lockedCount = $items->filter(fn ($i) => $i['report'] && !empty($i['report']['is_locked']))->count();

        return [
            'class' => $class,
            'semester' => $semester,
            'subjects' => $subjects,
            'students' => $items,
            'settings' => $this->getReportCardSettings(),
            'stats' => [
                'total_students' => $totalStudents,
                'published' => $publishedCount,
                'draft' => $draftCount,
                'locked' => $lockedCount,
                'not_created' => max(0, $totalStudents - ($publishedCount + $draftCount)),
            ],
        ];
    }

    /**
     * Get subject grades list for teacher subject grading view.
     */
    public function getSubjectGradesForClass(int $classId, int $subjectId, int $semesterId): array
    {
        $class = SchoolClass::with(['gradeLevel', 'academicYear', 'homeroomTeacher'])->findOrFail($classId);
        $subject = Subject::findOrFail($subjectId);
        $semester = Semester::findOrFail($semesterId);

        $participantIds = app(AcademicPlacementService::class)->getParticipantStudentIdsForClassSubject(
            $classId,
            $subjectId,
            $semester->academic_year_id
        );
        $students = Student::where('status', 'aktif')
            ->whereIn('id', $participantIds ?: [0])
            ->orderBy('name')
            ->get();

        $existingGrades = ReportCardSubjectGrade::where('school_class_id', $classId)
            ->where('subject_id', $subjectId)
            ->where('semester_id', $semesterId)
            ->get()
            ->keyBy('student_id');

        // Optional pre-calculation from Gradebook for students who don't have saved grades yet
        $assessments = Assessment::where('school_class_id', $classId)
            ->where('subject_id', $subjectId)
            ->where('semester_id', $semesterId)
            ->get();
        $studentGrades = StudentGrade::whereIn('assessment_id', $assessments->pluck('id'))
            ->whereIn('student_id', $students->pluck('id'))
            ->get();

        $rows = $students->map(function ($std) use ($existingGrades, $assessments, $studentGrades, $subject) {
            $grade = $existingGrades->get($std->id);

            if ($grade) {
                return [
                    'student_id' => $std->id,
                    'nis' => $std->nis,
                    'nisn' => $std->nisn,
                    'name' => $std->name,
                    'gender' => $std->gender,
                    'final_score' => $grade->final_score,
                    'predicate' => $grade->predicate,
                    'competence_achieved' => $grade->competence_achieved,
                    'competence_improved' => $grade->competence_improved,
                    'notes' => $grade->notes,
                    'updated_by_homeroom' => (bool) $grade->updated_by_homeroom,
                    'has_saved_grade' => true,
                ];
            }

            // Fallback preview from Gradebook
            $gbScore = $this->gradebookService->calculateStudentSubjectFinalScore(
                $assessments,
                $studentGrades,
                $std->id
            );

            $predicate = null;
            $competenceAchieved = null;
            $competenceImproved = null;
            if ($gbScore !== null) {
                if ($gbScore >= 90) {
                    $predicate = 'A';
                    $competenceAchieved = "Menunjukkan penguasaan sangat baik dalam seluruh tujuan pembelajaran {$subject->name}.";
                } elseif ($gbScore >= 80) {
                    $predicate = 'B';
                    $competenceAchieved = "Menunjukkan penguasaan baik dalam capaian pembelajaran {$subject->name}.";
                } elseif ($gbScore >= 75) {
                    $predicate = 'C';
                    $competenceAchieved = "Cukup menguasai capaian pembelajaran {$subject->name}.";
                    $competenceImproved = "Perlu peningkatan dan pendampingan pada materi lanjutan.";
                } else {
                    $predicate = 'D';
                    $competenceImproved = "Perlu bimbingan dan remedial intensif pada materi dasar {$subject->name}.";
                }
            }

            return [
                'student_id' => $std->id,
                'nis' => $std->nis,
                'nisn' => $std->nisn,
                'name' => $std->name,
                'gender' => $std->gender,
                'final_score' => $gbScore,
                'predicate' => $predicate,
                'competence_achieved' => $competenceAchieved,
                'competence_improved' => $competenceImproved,
                'notes' => null,
                'updated_by_homeroom' => false,
                'has_saved_grade' => false,
            ];
        });

        return [
            'class' => $class,
            'subject' => $subject,
            'semester' => $semester,
            'students' => $rows,
        ];
    }

    /**
     * Batch save or update subject grades for a class.
     */
    public function batchSaveSubjectGrades(
        int $classId,
        int $subjectId,
        int $semesterId,
        ?int $teacherId,
        array $grades,
        bool $isHomeroom = false
    ): int {
        return DB::transaction(function () use ($classId, $subjectId, $semesterId, $teacherId, $grades, $isHomeroom) {
            $savedCount = 0;
            foreach ($grades as $item) {
                $studentId = (int) ($item['student_id'] ?? 0);
                if (!$studentId) {
                    continue;
                }

                $existing = ReportCardSubjectGrade::where('student_id', $studentId)
                    ->where('school_class_id', $classId)
                    ->where('semester_id', $semesterId)
                    ->where('subject_id', $subjectId)
                    ->first();

                $hasScoreInput = isset($item['final_score']) && $item['final_score'] !== '' && $item['final_score'] !== null;
                // If homeroom leaves score blank, do not wipe out existing teacher grade
                if ($isHomeroom && !$hasScoreInput && $existing && $existing->final_score !== null) {
                    continue;
                }

                $finalScore = $hasScoreInput ? (float) $item['final_score'] : null;

                $predicate = $item['predicate'] ?? null;
                if (!$predicate && $finalScore !== null) {
                    if ($finalScore >= 90) {
                        $predicate = 'A';
                    } elseif ($finalScore >= 80) {
                        $predicate = 'B';
                    } elseif ($finalScore >= 75) {
                        $predicate = 'C';
                    } else {
                        $predicate = 'D';
                    }
                }

                $data = [
                    'final_score' => $finalScore,
                    'predicate' => $predicate,
                    'competence_achieved' => $item['competence_achieved'] ?? null,
                    'competence_improved' => $item['competence_improved'] ?? null,
                    'notes' => $item['notes'] ?? null,
                ];

                if (!$isHomeroom) {
                    // Submitted by Subject Teacher
                    if ($teacherId) {
                        $data['teacher_id'] = $teacherId;
                    }
                    $data['teacher_score'] = $finalScore;
                    $data['updated_by_homeroom'] = false;
                    $data['homeroom_change_reason'] = null;
                } else {
                    // Submitted by Homeroom Teacher
                    $origTeacherScore = $existing ? ($existing->teacher_score ?? $existing->final_score) : null;
                    $isScoreChanged = $existing && $existing->final_score !== null && $finalScore !== null && (float) $existing->final_score !== (float) $finalScore;
                    $isDescChanged = $existing && (
                        ($item['competence_achieved'] ?? null) !== $existing->competence_achieved ||
                        ($item['competence_improved'] ?? null) !== $existing->competence_improved
                    );

                    if ($isScoreChanged || $isDescChanged || ($existing && $existing->updated_by_homeroom)) {
                        $data['updated_by_homeroom'] = true;
                        $data['teacher_score'] = $origTeacherScore ?? ($existing ? $existing->final_score : null);
                        $defaultReason = $isScoreChanged
                            ? "Nilai diubah oleh Wali Kelas ({$existing->final_score} → {$finalScore})"
                            : "Deskripsi capaian disesuaikan oleh Wali Kelas";
                        $data['homeroom_change_reason'] = $item['homeroom_change_reason'] ?? $defaultReason;
                    }
                }

                ReportCardSubjectGrade::updateOrCreate(
                    [
                        'student_id' => $studentId,
                        'school_class_id' => $classId,
                        'semester_id' => $semesterId,
                        'subject_id' => $subjectId,
                    ],
                    $data
                );

                $savedCount++;
            }

            return $savedCount;
        });
    }

    /**
     * Compile complete digital report card data for a single student.
     * If the report card is locked (snapshot), returns the immutable snapshot data.
     */
    public function generateStudentReport(
        int $studentId,
        int $semesterId,
        bool $forceLiveCalculation = false,
        string $requestedFormat = 'nasional',
        string $requestedPaper = 'A4'
    ): array {
        $student = Student::with(['currentClass.gradeLevel', 'currentClass.homeroomTeacher'])->findOrFail($studentId);
        $semester = Semester::with('academicYear')->findOrFail($semesterId);
        $class = $student->currentClass ?? SchoolClass::first();
        $principal = Employee::where('type', 'kepala_sekolah')->where('is_active', true)->first();

        $reportRecord = StudentReport::where('student_id', $student->id)
            ->where('semester_id', $semesterId)
            ->first();

        // If report card is locked (snapshot), return data from snapshot_data
        if (!$forceLiveCalculation && $reportRecord && $reportRecord->is_locked && !empty($reportRecord->snapshot_data)) {
            $snapshot = $reportRecord->snapshot_data;
            return [
                'student' => $student,
                'class' => $class,
                'semester' => $semester,
                'principal' => $principal,
                'subjects' => $snapshot['subjects'] ?? [],
                'overall_average' => $snapshot['overall_average'] ?? 0,
                'attendance_summary' => $snapshot['attendance_summary'] ?? [
                    'hadir' => 0,
                    'sakit' => 0,
                    'izin' => 0,
                    'alpa' => 0,
                ],
                'extracurricular_activities' => $snapshot['extracurricular_activities'] ?? [],
                'report' => $reportRecord,
                'settings' => $this->getReportCardSettings(),
                'format_type' => $reportRecord->format_type ?? $requestedFormat,
                'paper_size' => $reportRecord->paper_size ?? $requestedPaper,
                'school_custom_data' => $reportRecord->school_custom_data ?? [],
                'is_snapshot' => true,
            ];
        }

        // 1. Ambil mata pelajaran efektif siswa (default mapel kelas + penempatan lintas kelas); fallback ke seluruh mapel aktif jika kelas belum diset mapelnya
        $effectivePlacements = app(AcademicPlacementService::class)->getEffectiveSubjectsForStudent($student, $semester->academic_year_id);
        $subjects = $effectivePlacements->isNotEmpty()
            ? $effectivePlacements->pluck('subject')->filter()->unique('id')->values()
            : Subject::where('is_active', true)->orderBy('order')->orderBy('name')->get();

        // 2. Ambil nilai semi-manual guru mapel (lintas kelas maupun kelas induk)
        $manualGrades = ReportCardSubjectGrade::where('student_id', $student->id)
            ->where('semester_id', $semesterId)
            ->get()
            ->keyBy('subject_id');

        // 3. Ambil asesmen dan nilai gradebook sebagai fallback (termasuk dari kelas tujuan jika lintas kelas)
        $placementClassIds = $effectivePlacements->pluck('school_class_id')->filter()->push($class?->id)->filter()->unique()->values()->all();
        $assessments = Assessment::whereIn('school_class_id', $placementClassIds ?: [0])
            ->where('semester_id', $semesterId)
            ->get();
        $studentGrades = StudentGrade::whereIn('assessment_id', $assessments->pluck('id'))
            ->where('student_id', $student->id)
            ->get();

        $subjectScores = [];
        $totalAllFinal = 0;
        $gradedSubjectCount = 0;

        foreach ($subjects as $sub) {
            $manual = $manualGrades->get($sub->id);
            $finalScore = null;
            $teacherScore = null;
            $predicate = '-';
            $competenceAchieved = null;
            $competenceImproved = null;
            $notes = null;
            $updatedByHomeroom = false;
            $homeroomChangeReason = null;

            if ($manual && $manual->final_score !== null) {
                $finalScore = (float) $manual->final_score;
                $teacherScore = $manual->teacher_score !== null ? (float) $manual->teacher_score : $finalScore;
                $predicate = $manual->predicate ?: ($finalScore >= 90 ? 'A' : ($finalScore >= 80 ? 'B' : ($finalScore >= 75 ? 'C' : 'D')));
                $competenceAchieved = $manual->competence_achieved;
                $competenceImproved = $manual->competence_improved;
                $notes = $manual->notes;
                $updatedByHomeroom = (bool) $manual->updated_by_homeroom;
                $homeroomChangeReason = $manual->homeroom_change_reason;
            } else {
                $subAssessments = $assessments->where('subject_id', $sub->id);
                $finalScore = $this->gradebookService->calculateStudentSubjectFinalScore(
                    $subAssessments,
                    $studentGrades,
                    $student->id
                );

                if ($finalScore !== null) {
                    $teacherScore = $finalScore;
                    if ($finalScore >= 90) {
                        $predicate = 'A';
                        $competenceAchieved = "Menunjukkan penguasaan sangat baik dalam capaian pembelajaran {$sub->name}.";
                    } elseif ($finalScore >= 80) {
                        $predicate = 'B';
                        $competenceAchieved = "Menunjukkan penguasaan baik dalam capaian pembelajaran {$sub->name}.";
                    } elseif ($finalScore >= 75) {
                        $predicate = 'C';
                        $competenceAchieved = "Cukup menguasai capaian pembelajaran {$sub->name}.";
                        $competenceImproved = "Perlu sedikit pendampingan pada materi lanjutan.";
                    } else {
                        $predicate = 'D';
                        $competenceImproved = "Perlu bimbingan dan remedial intensif pada kompetensi dasar {$sub->name}.";
                    }
                }
            }

            if ($finalScore !== null) {
                $totalAllFinal += $finalScore;
                $gradedSubjectCount++;
            }

            $description = $competenceAchieved
                ? ($competenceImproved ? "{$competenceAchieved} {$competenceImproved}" : $competenceAchieved)
                : ($competenceImproved ?: '');

            $subjectScores[] = [
                'subject_id' => $sub->id,
                'code' => $sub->code,
                'name' => $sub->name,
                'type' => $sub->type,
                'final_score' => $finalScore,
                'teacher_score' => $teacherScore,
                'predicate' => $predicate,
                'passing_score' => 75.0,
                'competence_achieved' => $competenceAchieved,
                'competence_improved' => $competenceImproved,
                'description' => $description,
                'notes' => $notes,
                'updated_by_homeroom' => $updatedByHomeroom,
                'homeroom_change_reason' => $homeroomChangeReason,
            ];
        }

        // Rata-rata nilai = total nilai yang diinput dibagi jumlah mata pelajaran total (yang diinput + belum diinput)
        $totalSubjectsCount = $subjects->count();
        $overallAverage = $totalSubjectsCount > 0 ? round($totalAllFinal / $totalSubjectsCount, 1) : 0;

        // 4. Rekapitulasi Presensi Kehadiran Siswa
        $attendanceData = $reportRecord?->attendance_data;
        if (!$attendanceData) {
            $attendanceCounts = StudentAttendance::where('student_id', $student->id)
                ->where('academic_year_id', $semester->academic_year_id)
                ->where('attendance_type', 'harian')
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $attendanceData = [
                'hadir' => (int) ($attendanceCounts['hadir'] ?? 0) + (int) ($attendanceCounts['terlambat'] ?? 0),
                'sakit' => (int) ($attendanceCounts['sakit'] ?? 0),
                'izin' => (int) ($attendanceCounts['izin'] ?? 0),
                'alpa' => (int) ($attendanceCounts['alpa'] ?? 0),
            ];
        }

        // 5. Rekapitulasi Capaian & Kehadiran Ekstrakurikuler
        $extracurricularActivities = !empty($reportRecord?->extracurricular_data)
            ? $reportRecord->extracurricular_data
            : ($this->extracurricularService
                ? $this->extracurricularService->getStudentExtracurricularReport($student->id, $semesterId)
                : []);

        $settings = $this->getReportCardSettings();

        return [
            'student' => $student,
            'class' => $class,
            'semester' => $semester,
            'principal' => $principal,
            'subjects' => $subjectScores,
            'overall_average' => $overallAverage,
            'attendance_summary' => $attendanceData,
            'extracurricular_activities' => $extracurricularActivities,
            'report' => $reportRecord,
            'settings' => $settings,
            'format_type' => $reportRecord?->format_type ?? $requestedFormat,
            'paper_size' => $reportRecord?->paper_size ?? $requestedPaper,
            'school_custom_data' => $reportRecord?->school_custom_data ?? [],
            'is_snapshot' => false,
        ];
    }

    /**
     * Kunci arsip (snapshot) rapor siswa agar nilai & mata pelajaran tidak berubah saat kurikulum masa depan dimodifikasi.
     */
    public function lockStudentReportSnapshot(int $studentId, int $semesterId, ?int $userId = null): StudentReport
    {
        return DB::transaction(function () use ($studentId, $semesterId, $userId) {
            $liveData = $this->generateStudentReport($studentId, $semesterId, true);
            $student = $liveData['student'];
            $semester = $liveData['semester'];
            $classId = $student->current_class_id ?? SchoolClass::first()?->id ?? 1;

            $snapshotPayload = [
                'frozen_at' => now()->toIso8601String(),
                'format_type' => $liveData['format_type'],
                'paper_size' => $liveData['paper_size'],
                'subjects' => $liveData['subjects'],
                'overall_average' => $liveData['overall_average'],
                'attendance_summary' => $liveData['attendance_summary'],
                'extracurricular_activities' => $liveData['extracurricular_activities'] ?? [],
                'school_custom_data' => $liveData['school_custom_data'] ?? [],
                'class_name' => $liveData['class']?->name,
                'homeroom_teacher_name' => $liveData['class']?->homeroomTeacher?->name,
                'principal_name' => $liveData['principal']?->name,
            ];

            return StudentReport::updateOrCreate(
                [
                    'student_id' => $studentId,
                    'semester_id' => $semesterId,
                ],
                [
                    'school_class_id' => $classId,
                    'academic_year_id' => $semester->academic_year_id,
                    'status' => 'published',
                    'format_type' => $liveData['format_type'],
                    'paper_size' => $liveData['paper_size'],
                    'issued_date' => $liveData['report']?->issued_date ?? now()->toDateString(),
                    'is_locked' => true,
                    'locked_at' => now(),
                    'locked_by' => $userId,
                    'snapshot_data' => $snapshotPayload,
                    'school_custom_data' => $liveData['school_custom_data'] ?? null,
                    'extracurricular_data' => $liveData['extracurricular_activities'] ?? null,
                    'attendance_data' => $liveData['attendance_summary'] ?? null,
                ]
            );
        });
    }

    /**
     * Save or update student report card notes and publishing status.
     */
    public function saveStudentReportNotes(int $studentId, int $semesterId, array $data): StudentReport
    {
        $existing = StudentReport::where('student_id', $studentId)
            ->where('semester_id', $semesterId)
            ->first();

        if ($existing && $existing->is_locked) {
            throw ValidationException::withMessages([
                'report' => 'Arsip rapor siswa ini sudah dikunci (Snapshot) dan tidak dapat diubah.',
            ]);
        }

        $student = Student::findOrFail($studentId);
        $semester = Semester::findOrFail($semesterId);
        $classId = $student->current_class_id ?? SchoolClass::first()?->id ?? 1;

        // If homeroom teacher submitted subject grades modifications in the modal
        if (!empty($data['subject_grades']) && is_array($data['subject_grades'])) {
            foreach ($data['subject_grades'] as $subItem) {
                if (empty($subItem['subject_id'])) continue;
                $this->batchSaveSubjectGrades(
                    $classId,
                    (int) $subItem['subject_id'],
                    $semesterId,
                    null,
                    [
                        [
                            'student_id' => $studentId,
                            'final_score' => $subItem['final_score'] ?? null,
                            'predicate' => $subItem['predicate'] ?? null,
                            'competence_achieved' => $subItem['competence_achieved'] ?? null,
                            'competence_improved' => $subItem['competence_improved'] ?? null,
                            'notes' => $subItem['notes'] ?? null,
                            'homeroom_change_reason' => $subItem['homeroom_change_reason'] ?? null,
                        ]
                    ],
                    true
                );
            }
        }

        return StudentReport::updateOrCreate(
            [
                'student_id' => $studentId,
                'semester_id' => $semesterId,
            ],
            [
                'school_class_id' => $classId,
                'academic_year_id' => $semester->academic_year_id,
                'homeroom_notes' => $data['homeroom_notes'] ?? null,
                'character_notes' => $data['character_notes'] ?? null,
                'extra_curricular_notes' => $data['extra_curricular_notes'] ?? null,
                'status' => $data['status'] ?? 'published',
                'format_type' => $data['format_type'] ?? 'nasional',
                'paper_size' => $data['paper_size'] ?? 'A4',
                'issued_date' => $data['issued_date'] ?? now()->toDateString(),
                'school_custom_data' => $data['school_custom_data'] ?? null,
                'extracurricular_data' => $data['extracurricular_data'] ?? null,
                'attendance_data' => $data['attendance_data'] ?? null,
            ]
        );
    }

    /**
     * Get report card settings for both National and School standard.
     */
    public function getReportCardSettings(): array
    {
        $custom = $this->settingService->get('report_card_config');

        $defaults = [
            'national' => [
                'default_paper_size' => 'A4',
                'show_kkm' => true,
                'show_predicate' => true,
                'show_competence' => true,
                'show_extracurricular' => true,
                'show_attendance' => true,
            ],
            'school' => [
                'default_paper_size' => 'F4',
                'character_aspects' => [
                    ['id' => '1', 'name' => 'Adab & Sopan Santun', 'description' => 'Menunjukkan adab mulia kepada guru dan sesama teman'],
                    ['id' => '2', 'name' => 'Kemandirian Belajar', 'description' => 'Mampu mengelola waktu dan inisiatif belajar mandiri'],
                    ['id' => '3', 'name' => 'Kejujuran & Tanggung Jawab', 'description' => 'Menjunjung integritas dalam berbicara dan bertindak'],
                    ['id' => '4', 'name' => 'Kedisiplinan & Kerapian', 'description' => 'Disiplin waktu dan tertib terhadap tata tertib sekolah'],
                    ['id' => '5', 'name' => 'Tahfidz & Ibadah Harian', 'description' => 'Istiqamah dalam menjalankan ibadah dan capaian hafalan'],
                ],
                'scale_options' => ['Sangat Baik', 'Baik', 'Cukup', 'Perlu Bimbingan'],
            ],
            'school_identity' => [
                'city' => 'Jakarta',
                'headmaster_name' => '',
                'headmaster_nip' => '',
                'signature_date' => now()->toDateString(),
            ],
        ];

        if (is_array($custom)) {
            return array_replace_recursive($defaults, $custom);
        }

        return $defaults;
    }

    /**
     * Save report card settings.
     */
    public function saveReportCardSettings(array $settings): array
    {
        $current = $this->getReportCardSettings();
        $merged = array_replace_recursive($current, $settings);

        $this->settingService->set('report_card_config', $merged, 'academic', 'json');

        return $merged;
    }
}

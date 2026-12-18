<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\SchoolClassSubject;
use App\Models\Student;
use App\Models\StudentSubjectEnrollment;
use App\Models\Subject;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Resolver & pengelola mapel per kelas serta pengecualian mapel lintas kelas/tingkatan per siswa.
 */
class AcademicPlacementService
{
    /**
     * Sinkronisasi daftar mapel khusus untuk suatu kelas/rombel.
     *
     * @param array<int, array{subject_id:int, grade_level_id?:int|null, hours_per_week?:int|null, is_active?:bool}> $items
     */
    public function syncClassSubjects(SchoolClass $schoolClass, array $items): void
    {
        DB::transaction(function () use ($schoolClass, $items) {
            $subjectIds = [];

            foreach ($items as $item) {
                $subjectId = (int) $item['subject_id'];
                $subjectIds[] = $subjectId;
                $subjectDefaultHours = Subject::where('id', $subjectId)->value('hours_per_week') ?? 2;

                SchoolClassSubject::updateOrCreate(
                    [
                        'school_class_id' => $schoolClass->id,
                        'subject_id' => $subjectId,
                    ],
                    [
                        'grade_level_id' => !empty($item['grade_level_id']) ? (int) $item['grade_level_id'] : null,
                        'hours_per_week' => max(1, (int) ($item['hours_per_week'] ?? $subjectDefaultHours)),
                        'is_active' => $item['is_active'] ?? true,
                    ]
                );
            }

            SchoolClassSubject::where('school_class_id', $schoolClass->id)
                ->when(!empty($subjectIds), fn ($q) => $q->whereNotIn('subject_id', $subjectIds))
                ->when(empty($subjectIds), fn ($q) => $q)
                ->delete();
        });
    }

    /**
     * Mengisi otomatis mapel kelas berdasarkan tingkatan (grade_levels) yang ada di kelas tersebut.
     */
    public function autofillClassSubjectsFromGrades(SchoolClass $schoolClass): int
    {
        $gradeIds = $schoolClass->gradeLevels()->pluck('grade_levels.id')->all();
        if (empty($gradeIds) && $schoolClass->grade_level_id) {
            $gradeIds = [$schoolClass->grade_level_id];
        }

        if (empty($gradeIds)) {
            return 0;
        }

        $subjects = Subject::with(['gradeLevels' => fn ($q) => $q->whereIn('grade_levels.id', $gradeIds)])
            ->where('is_active', true)
            ->whereHas('gradeLevels', fn ($q) => $q->whereIn('grade_levels.id', $gradeIds))
            ->get();

        $added = 0;
        DB::transaction(function () use ($schoolClass, $subjects, &$added) {
            foreach ($subjects as $subject) {
                $firstGrade = $subject->gradeLevels->first();
                $exists = SchoolClassSubject::where('school_class_id', $schoolClass->id)
                    ->where('subject_id', $subject->id)
                    ->exists();

                if (!$exists) {
                    SchoolClassSubject::create([
                        'school_class_id' => $schoolClass->id,
                        'subject_id' => $subject->id,
                        'grade_level_id' => $firstGrade?->id,
                        'hours_per_week' => (int) ($firstGrade?->pivot?->hours_per_week ?? $subject->hours_per_week ?? 2),
                        'is_active' => true,
                    ]);
                    $added++;
                }
            }
        });

        return $added;
    }

    /**
     * Simpan atau perbarui pengecualian mapel siswa (lintas kelas / ganti mapel / bebas mapel).
     */
    public function storeStudentEnrollment(Student $student, array $data): StudentSubjectEnrollment
    {
        $academicYearId = !empty($data['academic_year_id'])
            ? (int) $data['academic_year_id']
            : (AcademicYear::where('is_active', true)->value('id') ?? AcademicYear::latest('id')->value('id'));

        return StudentSubjectEnrollment::create([
            'academic_year_id' => $academicYearId,
            'student_id' => $student->id,
            'replaced_subject_id' => !empty($data['replaced_subject_id']) ? (int) $data['replaced_subject_id'] : null,
            'subject_id' => ($data['enrollment_type'] ?? 'cross_class') === 'exempt'
                ? (!empty($data['replaced_subject_id']) ? (int) $data['replaced_subject_id'] : null)
                : (!empty($data['subject_id']) ? (int) $data['subject_id'] : null),
            'target_school_class_id' => ($data['enrollment_type'] ?? 'cross_class') === 'cross_class' && !empty($data['target_school_class_id'])
                ? (int) $data['target_school_class_id']
                : null,
            'target_grade_level_id' => !empty($data['target_grade_level_id']) ? (int) $data['target_grade_level_id'] : null,
            'enrollment_type' => $data['enrollment_type'] ?? 'cross_class',
            'notes' => $data['notes'] ?? null,
            'is_active' => true,
        ]);
    }

    /**
     * Menghasilkan daftar efektif mata pelajaran untuk banyak siswa sekaligus (batch-loaded, bebas N+1).
     *
     * @param  Collection<int, Student>  $students
     * @return Collection<int, Collection<int, array<string, mixed>>>
     */
    public function getEffectiveSubjectsForStudents(Collection $students, ?int $academicYearId = null): Collection
    {
        if ($students->isEmpty()) {
            return collect();
        }

        $academicYearId = $academicYearId
            ?? AcademicYear::where('is_active', true)->value('id')
            ?? AcademicYear::latest('id')->value('id');

        $classIds = $students->pluck('current_class_id')->filter()->unique()->values()->all();
        $studentIds = $students->pluck('id')->filter()->unique()->values()->all();

        $baseByClass = !empty($classIds)
            ? SchoolClassSubject::with(['subject.category.curriculumCategory', 'gradeLevel', 'schoolClass'])
                ->whereIn('school_class_id', $classIds)
                ->where('is_active', true)
                ->get()
                ->groupBy('school_class_id')
            : collect();

        $overridesByStudent = !empty($studentIds)
            ? StudentSubjectEnrollment::with([
                'replacedSubject',
                'subject.category.curriculumCategory',
                'targetSchoolClass',
                'targetGradeLevel',
            ])
                ->whereIn('student_id', $studentIds)
                ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
                ->where('is_active', true)
                ->get()
                ->groupBy('student_id')
            : collect();

        return $students->mapWithKeys(function (Student $student) use ($baseByClass, $overridesByStudent) {
            $baseClassSubjects = $student->current_class_id
                ? $baseByClass->get($student->current_class_id, collect())
                : collect();
            $overrides = $overridesByStudent->get($student->id, collect());

            return [$student->id => $this->buildEffectiveSubjects($baseClassSubjects, $overrides)];
        });
    }

    /**
     * Menghasilkan daftar efektif mata pelajaran yang diikuti siswa (default kelas induk + override).
     *
     * @return Collection<int, array<string, mixed>>
     */
    public function getEffectiveSubjectsForStudent(Student $student, ?int $academicYearId = null): Collection
    {
        $academicYearId = $academicYearId
            ?? AcademicYear::where('is_active', true)->value('id')
            ?? AcademicYear::latest('id')->value('id');

        $baseClassSubjects = $student->current_class_id
            ? SchoolClassSubject::with(['subject.category.curriculumCategory', 'gradeLevel', 'schoolClass'])
                ->where('school_class_id', $student->current_class_id)
                ->where('is_active', true)
                ->get()
            : collect();

        $overrides = StudentSubjectEnrollment::with([
            'replacedSubject',
            'subject.category.curriculumCategory',
            'targetSchoolClass',
            'targetGradeLevel',
        ])
            ->where('student_id', $student->id)
            ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
            ->where('is_active', true)
            ->get();

        return $this->buildEffectiveSubjects($baseClassSubjects, $overrides);
    }

    /**
     * Menyusun koleksi mata pelajaran efektif dari daftar mapel kelas induk dan override siswa.
     *
     * @return Collection<int, array<string, mixed>>
     */
    protected function buildEffectiveSubjects(Collection $baseClassSubjects, Collection $overrides): Collection
    {
        $replacedIds = $overrides->pluck('replaced_subject_id')->filter()->all();
        $exemptIds = $overrides->where('enrollment_type', 'exempt')->pluck('subject_id')->filter()->all();
        $excludedIds = array_unique(array_merge($replacedIds, $exemptIds));

        $effective = collect();

        foreach ($baseClassSubjects as $cs) {
            if (in_array($cs->subject_id, $excludedIds, true)) {
                continue;
            }
            $effective->push([
                'subject_id' => $cs->subject_id,
                'subject' => $cs->subject,
                'school_class_id' => $cs->school_class_id,
                'school_class' => $cs->schoolClass,
                'grade_level_id' => $cs->grade_level_id,
                'grade_level' => $cs->gradeLevel,
                'hours_per_week' => $cs->hours_per_week,
                'is_override' => false,
                'enrollment' => null,
            ]);
        }

        foreach ($overrides->where('enrollment_type', 'cross_class') as $ov) {
            if (!$ov->subject_id) {
                continue;
            }
            $effective->push([
                'subject_id' => $ov->subject_id,
                'subject' => $ov->subject,
                'school_class_id' => $ov->target_school_class_id,
                'school_class' => $ov->targetSchoolClass,
                'grade_level_id' => $ov->target_grade_level_id,
                'grade_level' => $ov->targetGradeLevel,
                'hours_per_week' => $ov->subject?->hours_per_week ?? 2,
                'is_override' => true,
                'enrollment' => $ov,
            ]);
        }

        return $effective->values();
    }

    /**
     * Menghasilkan daftar ID siswa aktif yang mengikuti mapel tertentu di kelas tertentu.
     *
     * @return array<int, int>
     */
    public function getParticipantStudentIdsForClassSubject(int $schoolClassId, int $subjectId, ?int $academicYearId = null): array
    {
        $academicYearId = $academicYearId
            ?? AcademicYear::where('is_active', true)->value('id')
            ?? AcademicYear::latest('id')->value('id');

        $homeStudentIds = Student::where('current_class_id', $schoolClassId)
            ->where('status', 'aktif')
            ->pluck('id')
            ->all();

        // Siswa kelas ini yang melepas/mengganti mapel $subjectId atau exempt dari $subjectId
        $excludedHomeIds = StudentSubjectEnrollment::whereIn('student_id', $homeStudentIds ?: [0])
            ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
            ->where('is_active', true)
            ->where(function ($q) use ($subjectId) {
                $q->where('replaced_subject_id', $subjectId)
                    ->orWhere(function ($sub) use ($subjectId) {
                        $sub->where('enrollment_type', 'exempt')->where('subject_id', $subjectId);
                    });
            })
            ->pluck('student_id')
            ->all();

        // Siswa kelas lain yang masuk ke kelas ini khusus untuk mapel $subjectId
        $incomingStudentIds = StudentSubjectEnrollment::where('target_school_class_id', $schoolClassId)
            ->where('subject_id', $subjectId)
            ->where('enrollment_type', 'cross_class')
            ->where('is_active', true)
            ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
            ->pluck('student_id')
            ->all();

        return array_values(array_unique(array_merge(
            array_diff($homeStudentIds, $excludedHomeIds),
            $incomingStudentIds
        )));
    }

    /**
     * Terapkan filter visibilitas Tugas / Materi / CBT untuk akun Siswa (kelas induk - mapel diganti + mapel lintas kelas).
     */
    public function applyStudentPlacementFilter(
        Builder $query,
        Student $student,
        ?int $academicYearId = null,
        bool $includeGradeFallback = true
    ): void {
        $academicYearId = $academicYearId
            ?? AcademicYear::where('is_active', true)->value('id')
            ?? AcademicYear::latest('id')->value('id');

        $overrides = StudentSubjectEnrollment::where('student_id', $student->id)
            ->where('is_active', true)
            ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
            ->get();

        $excludedSubjectIds = array_unique(array_merge(
            $overrides->pluck('replaced_subject_id')->filter()->all(),
            $overrides->where('enrollment_type', 'exempt')->pluck('subject_id')->filter()->all()
        ));

        $crossClassPairs = $overrides->where('enrollment_type', 'cross_class')
            ->filter(fn ($ov) => $ov->target_school_class_id && $ov->subject_id)
            ->values();

        $studentClassId = $student->current_class_id;
        $studentGradeLevelId = $student->currentClass?->grade_level_id;

        $query->where(function (Builder $q) use ($studentClassId, $studentGradeLevelId, $excludedSubjectIds, $crossClassPairs, $includeGradeFallback) {
            if ($studentClassId) {
                $q->where(function (Builder $home) use ($studentClassId, $excludedSubjectIds) {
                    $home->where('school_class_id', $studentClassId);
                    if (!empty($excludedSubjectIds)) {
                        $home->whereNotIn('subject_id', $excludedSubjectIds);
                    }
                });
            }

            foreach ($crossClassPairs as $pair) {
                $q->orWhere(function (Builder $cross) use ($pair) {
                    $cross->where('school_class_id', $pair->target_school_class_id)
                        ->where('subject_id', $pair->subject_id);
                });
            }

            if ($includeGradeFallback && $studentGradeLevelId) {
                $q->orWhere(function (Builder $sub) use ($studentGradeLevelId, $excludedSubjectIds) {
                    $sub->where('grade_level_id', $studentGradeLevelId)
                        ->whereNull('school_class_id');
                    if (!empty($excludedSubjectIds)) {
                        $sub->whereNotIn('subject_id', $excludedSubjectIds);
                    }
                });
            }

            $q->orWhere(function (Builder $sub) use ($includeGradeFallback, $excludedSubjectIds) {
                if ($includeGradeFallback) {
                    $sub->whereNull('grade_level_id');
                }
                $sub->whereNull('school_class_id');
                if (!empty($excludedSubjectIds)) {
                    $sub->whereNotIn('subject_id', $excludedSubjectIds);
                }
            });
        });
    }
}

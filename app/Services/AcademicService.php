<?php

namespace App\Services;

use App\Models\AcademicQuarter;
use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Semester;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class AcademicService
{
    /**
     * Get currently active academic year with semesters.
     */
    public function getActiveAcademicYear(): ?AcademicYear
    {
        return AcademicYear::with(['semesters.quarters', 'quarters'])->where('is_active', true)->first();
    }

    /**
     * Get all academic years with semesters count and classes count.
     */
    public function getAllAcademicYears(): Collection
    {
        return AcademicYear::with([
            'semesters.quarters',
            'quarters',
            'schoolClasses' => fn ($q) => $q->select(['id', 'academic_year_id', 'school_branch_id', 'grade_level_id', 'homeroom_teacher_id', 'name', 'capacity'])
                ->with(['gradeLevel:id,name,level_number', 'branch:id,name,code,type']),
        ])
            ->withCount('schoolClasses')
            ->orderByDesc('start_date')
            ->get();
    }

    /**
     * Get all grade levels.
     */
    public function getAllGradeLevels(): Collection
    {
        return GradeLevel::withCount('schoolClasses')
            ->orderBy('level_number')
            ->get();
    }

    /**
     * Create a new grade level.
     *
     * @param array<string, mixed> $data
     */
    public function createGradeLevel(array $data): GradeLevel
    {
        return GradeLevel::create([
            'name' => $data['name'],
            'level_number' => $data['level_number'],
        ]);
    }

    /**
     * Update an existing grade level.
     *
     * @param array<string, mixed> $data
     */
    public function updateGradeLevel(int $id, array $data): GradeLevel
    {
        $gradeLevel = GradeLevel::findOrFail($id);
        $gradeLevel->update([
            'name' => $data['name'],
            'level_number' => $data['level_number'],
        ]);

        return $gradeLevel;
    }

    /**
     * Delete a grade level.
     */
    public function deleteGradeLevel(int $id): void
    {
        $gradeLevel = GradeLevel::findOrFail($id);

        if ($gradeLevel->schoolClasses()->exists()) {
            throw new \Exception('Jenjang/Tingkat tidak dapat dihapus karena masih digunakan oleh rombel/kelas.');
        }

        if (DB::table('subject_grade_levels')->where('grade_level_id', $gradeLevel->id)->exists()) {
            throw new \Exception('Jenjang/Tingkat tidak dapat dihapus karena masih terikat dengan mata pelajaran kurikulum.');
        }

        if (\App\Models\FeeTariff::where('grade_level_id', $gradeLevel->id)->exists()) {
            throw new \Exception('Jenjang/Tingkat tidak dapat dihapus karena masih terikat dengan tarif biaya/SPP.');
        }

        $gradeLevel->delete();
    }

    /**
     * Get school classes for a given academic year with student occupancy and details.
     */
    public function getClassesForAcademicYear(int $academicYearId, ?int $branchId = null): Collection
    {
        $query = SchoolClass::with([
            'branch',
            'gradeLevel',
            'gradeLevels',
            'homeroomTeacher',
            'classSubjects.subject.category.curriculumCategory',
            'classSubjects.gradeLevel',
            'students' => fn ($q) => $q->orderBy('name')->select(['id', 'current_class_id', 'school_branch_id', 'nisn', 'nis', 'name', 'gender', 'learning_type', 'status']),
            'enrollments.student' => fn ($q) => $q->orderBy('name')->select(['id', 'current_class_id', 'school_branch_id', 'nisn', 'nis', 'name', 'gender', 'learning_type', 'status']),
        ])
        ->where('academic_year_id', $academicYearId);

        if ($branchId) {
            $query->where('school_branch_id', $branchId);
        }

        $classes = $query->orderBy('grade_level_id')
            ->orderBy('name')
            ->get();

        return $classes->map(function (SchoolClass $cls) {
            $enrolledStudents = $cls->enrollments->pluck('student')->filter();
            $directStudents = $cls->students;

            $uniqueStudents = $directStudents->concat($enrolledStudents)
                ->unique('id')
                ->values();

            $cls->students_count = $uniqueStudents->count();
            $cls->active_students_count = $uniqueStudents->where('status', 'aktif')->count();
            $cls->enrolled_students = $uniqueStudents;

            return $cls;
        });
    }

    /**
     * Create a new academic year and optionally generate 2 standard semesters.
     *
     * @param array<string, mixed> $data
     */
    public function createAcademicYear(array $data): AcademicYear
    {
        return DB::transaction(function () use ($data) {
            $isActive = !empty($data['is_active']);

            if ($isActive) {
                AcademicYear::query()->update(['is_active' => false]);
            }

            $academicYear = AcademicYear::create([
                'name' => $data['name'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                'is_active' => $isActive,
            ]);

            // Auto create standard 2 semesters + 4 quarters (divided every 3 months)
            $sem1Start = $data['start_date'];
            $sem1End = date('Y-m-d', strtotime($sem1Start . ' + 6 months - 1 day'));
            $sem1 = Semester::create([
                'academic_year_id' => $academicYear->id,
                'name' => 'Semester Ganjil',
                'semester_number' => 1,
                'is_active' => $isActive,
                'start_date' => $sem1Start,
                'end_date' => $sem1End,
            ]);

            $sem2Start = date('Y-m-d', strtotime($sem1Start . ' + 6 months'));
            $sem2 = Semester::create([
                'academic_year_id' => $academicYear->id,
                'name' => 'Semester Genap',
                'semester_number' => 2,
                'is_active' => false,
                'start_date' => $sem2Start,
                'end_date' => $data['end_date'],
            ]);

            $q1End = date('Y-m-d', strtotime($sem1Start . ' + 3 months - 1 day'));
            $q2Start = date('Y-m-d', strtotime($sem1Start . ' + 3 months'));
            $q3End = date('Y-m-d', strtotime($sem2Start . ' + 3 months - 1 day'));
            $q4Start = date('Y-m-d', strtotime($sem2Start . ' + 3 months'));

            AcademicQuarter::create([
                'academic_year_id' => $academicYear->id,
                'semester_id' => $sem1->id,
                'name' => 'Q1',
                'quarter_number' => 1,
                'is_active' => $isActive,
                'start_date' => $sem1Start,
                'end_date' => $q1End,
            ]);
            AcademicQuarter::create([
                'academic_year_id' => $academicYear->id,
                'semester_id' => $sem1->id,
                'name' => 'Q2',
                'quarter_number' => 2,
                'is_active' => false,
                'start_date' => $q2Start,
                'end_date' => $sem1End,
            ]);
            AcademicQuarter::create([
                'academic_year_id' => $academicYear->id,
                'semester_id' => $sem2->id,
                'name' => 'Q3',
                'quarter_number' => 3,
                'is_active' => false,
                'start_date' => $sem2Start,
                'end_date' => $q3End,
            ]);
            AcademicQuarter::create([
                'academic_year_id' => $academicYear->id,
                'semester_id' => $sem2->id,
                'name' => 'Q4',
                'quarter_number' => 4,
                'is_active' => false,
                'start_date' => $q4Start,
                'end_date' => $data['end_date'],
            ]);

            return $academicYear;
        });
    }

    /**
     * Set a specific academic year as active.
     */
    public function setActiveAcademicYear(int $id): AcademicYear
    {
        return DB::transaction(function () use ($id) {
            AcademicYear::query()->update(['is_active' => false]);

            $academicYear = AcademicYear::findOrFail($id);
            $academicYear->update(['is_active' => true]);

            // Ensure at least one semester is active
            if (!$academicYear->semesters()->where('is_active', true)->exists()) {
                $firstSemester = $academicYear->semesters()->orderBy('semester_number')->first();
                if ($firstSemester) {
                    $firstSemester->update(['is_active' => true]);
                }
            }

            return $academicYear;
        });
    }

    /**
     * Set active semester within an academic year.
     */
    public function setActiveSemester(int $semesterId): Semester
    {
        return DB::transaction(function () use ($semesterId) {
            $semester = Semester::findOrFail($semesterId);

            Semester::where('academic_year_id', $semester->academic_year_id)
                ->update(['is_active' => false]);

            $semester->update(['is_active' => true]);

            if (!$semester->quarters()->where('is_active', true)->exists()) {
                AcademicQuarter::where('academic_year_id', $semester->academic_year_id)
                    ->update(['is_active' => false]);
                $firstQuarter = $semester->quarters()->orderBy('quarter_number')->first();
                if ($firstQuarter) {
                    $firstQuarter->update(['is_active' => true]);
                }
            }

            return $semester;
        });
    }

    /**
     * Set active quarter within an academic year (and activate its parent semester).
     */
    public function setActiveQuarter(int $quarterId): AcademicQuarter
    {
        return DB::transaction(function () use ($quarterId) {
            $quarter = AcademicQuarter::findOrFail($quarterId);

            AcademicQuarter::where('academic_year_id', $quarter->academic_year_id)
                ->update(['is_active' => false]);
            $quarter->update(['is_active' => true]);

            Semester::where('academic_year_id', $quarter->academic_year_id)
                ->update(['is_active' => false]);
            Semester::where('id', $quarter->semester_id)
                ->update(['is_active' => true]);

            return $quarter;
        });
    }

    /**
     * Update an existing quarter's details.
     */
    public function updateQuarter(int $id, array $data): AcademicQuarter
    {
        $quarter = AcademicQuarter::findOrFail($id);
        $quarter->update([
            'name' => $data['name'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
        ]);

        return $quarter;
    }

    /**
     * Update an existing academic year.
     *
     * @param array<string, mixed> $data
     */
    public function updateAcademicYear(int $id, array $data): AcademicYear
    {
        return DB::transaction(function () use ($id, $data) {
            $academicYear = AcademicYear::findOrFail($id);
            $isActive = !empty($data['is_active']);

            if ($isActive && !$academicYear->is_active) {
                AcademicYear::where('id', '!=', $id)->update(['is_active' => false]);
            }

            $academicYear->update([
                'name' => $data['name'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                'is_active' => $isActive,
            ]);

            return $academicYear;
        });
    }

    /**
     * Delete an academic year and its default semesters.
     */
    public function deleteAcademicYear(int $id): void
    {
        DB::transaction(function () use ($id) {
            $academicYear = AcademicYear::findOrFail($id);
            $academicYear->semesters()->delete();
            $academicYear->delete();
        });
    }

    /**
     * Update an existing semester's details.
     *
     * @param array<string, mixed> $data
     */
    public function updateSemester(int $id, array $data): Semester
    {
        $semester = Semester::findOrFail($id);
        $semester->update([
            'name' => $data['name'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
        ]);

        return $semester;
    }

    /**
     * Create a new school class.
     *
     * @param array<string, mixed> $data
     */
    public function createSchoolClass(array $data): SchoolClass
    {
        return DB::transaction(function () use ($data) {
            $branchId = $data['school_branch_id'] ?? null;
            if (!$branchId) {
                $branchId = \App\Models\SchoolBranch::where('type', 'pusat')->value('id');
            }

            $gradeLevelIds = !empty($data['grade_level_ids'])
                ? array_values(array_unique(array_map('intval', $data['grade_level_ids'])))
                : (!empty($data['grade_level_id']) ? [(int) $data['grade_level_id']] : []);

            $class = SchoolClass::create([
                'academic_year_id' => $data['academic_year_id'],
                'school_branch_id' => $branchId,
                'grade_level_id' => $gradeLevelIds[0] ?? null,
                'homeroom_teacher_id' => $data['homeroom_teacher_id'] ?? null,
                'name' => $data['name'],
                'capacity' => $data['capacity'] ?? 30,
            ]);

            $class->gradeLevels()->sync($gradeLevelIds);

            return $class;
        });
    }

    /**
     * Update an existing school class.
     *
     * @param array<string, mixed> $data
     */
    public function updateSchoolClass(int $id, array $data): SchoolClass
    {
        return DB::transaction(function () use ($id, $data) {
            $class = SchoolClass::findOrFail($id);

            $gradeLevelIds = !empty($data['grade_level_ids'])
                ? array_values(array_unique(array_map('intval', $data['grade_level_ids'])))
                : (!empty($data['grade_level_id']) ? [(int) $data['grade_level_id']] : []);

            $updateData = [
                'grade_level_id' => $gradeLevelIds[0] ?? $class->grade_level_id,
                'homeroom_teacher_id' => $data['homeroom_teacher_id'] ?? null,
                'name' => $data['name'],
                'capacity' => $data['capacity'] ?? 30,
            ];

            if (array_key_exists('school_branch_id', $data)) {
                $updateData['school_branch_id'] = $data['school_branch_id'];
            }

            $class->update($updateData);
            $class->gradeLevels()->sync($gradeLevelIds);

            return $class;
        });
    }

    /**
     * Delete a school class with protection checks.
     */
    public function deleteSchoolClass(int $id): void
    {
        $class = SchoolClass::findOrFail($id);

        if ($class->students()->exists() || $class->enrollments()->exists()) {
            throw new \Exception('Rombel/Kelas tidak dapat dihapus karena masih memiliki siswa terdaftar.');
        }

        if ($class->schedules()->exists()) {
            throw new \Exception('Rombel/Kelas tidak dapat dihapus karena memiliki jadwal pelajaran aktif.');
        }

        $class->delete();
    }

    /**
     * Clone classes from a source academic year to a target academic year.
     *
     * @param array<string, mixed> $params
     * @return array{copied: int, skipped: int, updated: int}
     */
    public function cloneClasses(array $params): array
    {
        $sourceYearId = (int) $params['source_academic_year_id'];
        $targetYearId = (int) $params['target_academic_year_id'];
        $copyHomeroom = !empty($params['copy_homeroom_teacher']);
        $onDuplicate = $params['on_duplicate'] ?? 'skip';

        $sourceClasses = SchoolClass::where('academic_year_id', $sourceYearId)->get();

        if ($sourceClasses->isEmpty()) {
            return ['copied' => 0, 'skipped' => 0, 'updated' => 0];
        }

        $copied = 0;
        $skipped = 0;
        $updated = 0;

        DB::transaction(function () use ($sourceClasses, $targetYearId, $copyHomeroom, $onDuplicate, &$copied, &$skipped, &$updated) {
            foreach ($sourceClasses as $sourceClass) {
                $existing = SchoolClass::where('academic_year_id', $targetYearId)
                    ->where('name', $sourceClass->name)
                    ->first();

                if ($existing) {
                    if ($onDuplicate === 'update') {
                        $existing->update([
                            'grade_level_id' => $sourceClass->grade_level_id,
                            'capacity' => $sourceClass->capacity,
                            'homeroom_teacher_id' => $copyHomeroom ? $sourceClass->homeroom_teacher_id : $existing->homeroom_teacher_id,
                        ]);
                        $updated++;
                    } else {
                        $skipped++;
                    }
                } else {
                    SchoolClass::create([
                        'academic_year_id' => $targetYearId,
                        'grade_level_id' => $sourceClass->grade_level_id,
                        'homeroom_teacher_id' => $copyHomeroom ? $sourceClass->homeroom_teacher_id : null,
                        'name' => $sourceClass->name,
                        'capacity' => $sourceClass->capacity,
                    ]);
                    $copied++;
                }
            }
        });

        return [
            'copied' => $copied,
            'skipped' => $skipped,
            'updated' => $updated,
        ];
    }
}

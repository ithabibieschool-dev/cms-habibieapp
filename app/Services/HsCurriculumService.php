<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\Curriculum;
use App\Models\CurriculumCategory;
use App\Models\HsActionModule;
use App\Models\HsClassCurriculumDefault;
use App\Models\HsCurriculumAssignment;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\SubjectTopic;
use App\Models\User;
use App\Policies\HsCurriculumPolicy;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class HsCurriculumService
{
    public function __construct(
        protected HsCurriculumPolicy $policy
    ) {}

    /**
     * Ambil data kelas (sesuai hak akses wali kelas vs TU), default kelas, siswa, pemetaan HS Curriculum, dan katalog kurikulum.
     */
    public function getWorkspaceData(User $user, ?int $academicYearId = null): array
    {
        $academicYears = AcademicYear::orderByDesc('start_date')->get(['id', 'name', 'is_active']);
        $activeYear = $academicYears->firstWhere('is_active', true) ?? $academicYears->first();
        $selectedYearId = $academicYearId ?: ($activeYear?->id ?? 0);

        $isFullAccess = $this->policy->hasFullAccess($user);
        $employee = $this->policy->resolveEmployee($user);

        $classesQuery = SchoolClass::with([
            'gradeLevel:id,name',
            'branch:id,name',
            'homeroomTeacher:id,name',
            'students' => fn ($q) => $q->where('status', 'aktif')
                ->with('gradeLevel:id,name')
                ->orderBy('name')
                ->select(['id', 'nisn', 'name', 'gender', 'current_class_id', 'grade_level_id', 'learning_type', 'status']),
        ])
            ->when($selectedYearId > 0, fn ($q) => $q->where('academic_year_id', $selectedYearId))
            ->orderBy('name');

        if (! $isFullAccess) {
            if ($employee) {
                $classesQuery->where('homeroom_teacher_id', $employee->id);
            } else {
                $classesQuery->whereRaw('1 = 0');
            }
        }

        $classes = $classesQuery->get(['id', 'academic_year_id', 'school_branch_id', 'grade_level_id', 'homeroom_teacher_id', 'name']);

        $classIds = $classes->pluck('id')->values();
        $studentIds = $classes->flatMap(fn ($c) => $c->students->pluck('id'))->unique()->values();

        $defaultsByClass = collect();
        if ($classIds->isNotEmpty() && $selectedYearId > 0) {
            $defaultsByClass = HsClassCurriculumDefault::with([
                'curriculum:id,name,code',
                'curriculumCategory:id,name,code',
                'subjectCategory:id,name,code',
                'subject:id,name,code',
                'topics:id,subject_id,grade_level_id,name,code,order',
                'topics.gradeLevel:id,name',
            ])
                ->where('academic_year_id', $selectedYearId)
                ->whereIn('school_class_id', $classIds)
                ->orderBy('id')
                ->get()
                ->groupBy('school_class_id');
        }

        $assignmentsByStudent = collect();
        if ($studentIds->isNotEmpty() && $selectedYearId > 0) {
            $assignmentsByStudent = HsCurriculumAssignment::with([
                'curriculum:id,name,code',
                'curriculumCategory:id,name,code',
                'subjectCategory:id,name,code',
                'subject:id,name,code',
                'topics:id,subject_id,grade_level_id,name,code,order',
                'topics.gradeLevel:id,name',
                'topics.modules' => fn ($q) => $q->where('is_active', true)->orderBy('order')->select(['id', 'subject_topic_id', 'name', 'code', 'description', 'order']),
                'actionModules:id,hs_curriculum_assignment_id,subject_topic_id,subject_topic_module_id,status,notes',
            ])
                ->where('academic_year_id', $selectedYearId)
                ->whereIn('student_id', $studentIds)
                ->orderBy('id')
                ->get()
                ->groupBy('student_id');
        }

        $formattedClasses = $classes->map(function (SchoolClass $class) use ($defaultsByClass, $assignmentsByStudent) {
            $classDefaults = $defaultsByClass->get($class->id, collect());

            return [
                'id' => $class->id,
                'name' => $class->name,
                'branch_name' => $class->branch?->name,
                'grade_level_name' => $class->gradeLevel?->name,
                'homeroom_teacher_name' => $class->homeroomTeacher?->name,
                'default_assignments' => $this->formatAssignments($classDefaults),
                'students' => $class->students->map(function (Student $student) use ($assignmentsByStudent) {
                    $studentAssignments = $assignmentsByStudent->get($student->id, collect());

                    return [
                        'id' => $student->id,
                        'nisn' => $student->nisn,
                        'name' => $student->name,
                        'gender' => $student->gender,
                        'learning_type' => $student->learning_type,
                        'grade_level_name' => $student->gradeLevel?->name,
                        'assignments' => $this->formatAssignments($studentAssignments),
                    ];
                })->values()->all(),
            ];
        })->values()->all();

        return [
            'classes' => $formattedClasses,
            'academicYears' => $academicYears,
            'selectedAcademicYearId' => $selectedYearId,
            'isFullAccess' => $isFullAccess,
            'catalog' => $this->getCurriculumCatalog(),
        ];
    }

    /**
     * Ambil hierarki Kurikulum -> Kategori Kurikulum -> Kategori Mapel -> Mapel -> Topik Materi.
     */
    public function getCurriculumCatalog(): array
    {
        $curriculums = Curriculum::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        $curriculumCategories = CurriculumCategory::where('is_active', true)
            ->orderBy('order')
            ->orderBy('name')
            ->get(['id', 'curriculum_id', 'name', 'code', 'order']);

        $subjectCategories = SubjectCategory::where('is_active', true)
            ->orderBy('order')
            ->orderBy('name')
            ->get(['id', 'curriculum_category_id', 'school_branch_id', 'grade_level_id', 'name', 'code', 'order']);

        $subjects = Subject::where('is_active', true)
            ->with([
                'topics' => fn ($q) => $q->where('is_active', true)
                    ->with('gradeLevel:id,name')
                    ->orderBy('order')
                    ->orderBy('name')
                    ->select(['id', 'subject_id', 'grade_level_id', 'name', 'code', 'order']),
            ])
            ->orderBy('order')
            ->orderBy('name')
            ->get(['id', 'curriculum_id', 'subject_category_id', 'school_branch_id', 'name', 'code', 'order'])
            ->map(fn (Subject $s) => [
                'id' => $s->id,
                'curriculum_id' => $s->curriculum_id,
                'subject_category_id' => $s->subject_category_id,
                'school_branch_id' => $s->school_branch_id,
                'name' => $s->name,
                'code' => $s->code,
                'topics' => $s->topics->map(fn (SubjectTopic $t) => [
                    'id' => $t->id,
                    'subject_id' => $t->subject_id,
                    'grade_level_id' => $t->grade_level_id,
                    'grade_level_name' => $t->gradeLevel?->name,
                    'name' => $t->name,
                    'code' => $t->code,
                    'order' => $t->order,
                ])->values()->all(),
            ])->values()->all();

        return [
            'curriculums' => $curriculums,
            'curriculumCategories' => $curriculumCategories,
            'subjectCategories' => $subjectCategories,
            'subjects' => $subjects,
        ];
    }

    /**
     * Simpan pemetaan HS Curriculum & Topik Materi untuk seorang siswa pada tahun ajaran tertentu.
     */
    public function syncStudentCurriculum(Student $student, int $academicYearId, array $assignments, int $userId): void
    {
        DB::transaction(function () use ($student, $academicYearId, $assignments, $userId) {
            $validTopicsBySubject = $this->getValidTopicsBySubject($assignments);
            $this->replaceStudentAssignments($student, $academicYearId, $assignments, $validTopicsBySubject, $userId);
        });
    }

    /**
     * Simpan default HS Curriculum untuk kelas, dan opsional terapkan ke siswa di kelas tersebut.
     */
    public function syncClassDefault(
        SchoolClass $schoolClass,
        int $academicYearId,
        array $assignments,
        string $applyMode,
        int $userId
    ): int {
        return DB::transaction(function () use ($schoolClass, $academicYearId, $assignments, $applyMode, $userId) {
            HsClassCurriculumDefault::where('school_class_id', $schoolClass->id)
                ->where('academic_year_id', $academicYearId)
                ->delete();

            $validTopicsBySubject = $this->getValidTopicsBySubject($assignments);

            foreach ($assignments as $item) {
                $defaultRecord = HsClassCurriculumDefault::create([
                    'academic_year_id' => $academicYearId,
                    'school_class_id' => $schoolClass->id,
                    'curriculum_id' => (int) $item['curriculum_id'],
                    'curriculum_category_id' => ! empty($item['curriculum_category_id']) ? (int) $item['curriculum_category_id'] : null,
                    'subject_category_id' => ! empty($item['subject_category_id']) ? (int) $item['subject_category_id'] : null,
                    'subject_id' => (int) $item['subject_id'],
                    'notes' => $item['notes'] ?? null,
                    'created_by' => $userId,
                    'updated_by' => $userId,
                ]);

                $this->syncTopicsForRecord($defaultRecord, $item, $validTopicsBySubject);
            }

            if ($applyMode === 'none') {
                return 0;
            }

            $students = Student::where('current_class_id', $schoolClass->id)
                ->where('status', 'aktif')
                ->get(['id', 'current_class_id']);

            if ($students->isEmpty()) {
                return 0;
            }

            $existingStudentIds = collect();
            if ($applyMode === 'missing_only') {
                $existingStudentIds = HsCurriculumAssignment::where('academic_year_id', $academicYearId)
                    ->whereIn('student_id', $students->pluck('id'))
                    ->distinct()
                    ->pluck('student_id');
            }

            $appliedCount = 0;
            foreach ($students as $student) {
                if ($applyMode === 'missing_only' && $existingStudentIds->contains($student->id)) {
                    continue;
                }

                $this->replaceStudentAssignments($student, $academicYearId, $assignments, $validTopicsBySubject, $userId);
                $appliedCount++;
            }

            return $appliedCount;
        });
    }

    /**
     * Simpan pilihan modul (HS Action) per topik berdasarkan HS Curriculum yang dimiliki siswa.
     */
    public function syncStudentAction(Student $student, int $academicYearId, array $actions, int $userId): void
    {
        DB::transaction(function () use ($student, $academicYearId, $actions, $userId) {
            $studentAssignments = HsCurriculumAssignment::with([
                'topics:id',
                'topics.modules:id,subject_topic_id',
            ])
                ->where('student_id', $student->id)
                ->where('academic_year_id', $academicYearId)
                ->get()
                ->keyBy('id');

            if ($studentAssignments->isEmpty()) {
                return;
            }

            HsActionModule::whereIn('hs_curriculum_assignment_id', $studentAssignments->keys())->delete();

            $seenKeys = [];
            foreach ($actions as $actionItem) {
                $assignmentId = (int) $actionItem['hs_curriculum_assignment_id'];
                /** @var HsCurriculumAssignment|null $assignment */
                $assignment = $studentAssignments->get($assignmentId);

                if (! $assignment) {
                    continue;
                }

                $allowedTopics = $assignment->topics->keyBy('id');

                foreach ($actionItem['modules'] ?? [] as $modItem) {
                    $topicId = (int) $modItem['subject_topic_id'];
                    $moduleId = (int) $modItem['subject_topic_module_id'];

                    $topic = $allowedTopics->get($topicId);
                    if (! $topic) {
                        continue;
                    }

                    $moduleExistsInTopic = $topic->modules->contains('id', $moduleId);
                    if (! $moduleExistsInTopic) {
                        continue;
                    }

                    $dedupKey = "{$assignmentId}-{$topicId}-{$moduleId}";
                    if (isset($seenKeys[$dedupKey])) {
                        continue;
                    }
                    $seenKeys[$dedupKey] = true;

                    HsActionModule::create([
                        'hs_curriculum_assignment_id' => $assignmentId,
                        'subject_topic_id' => $topicId,
                        'subject_topic_module_id' => $moduleId,
                        'status' => 'planned',
                        'notes' => $modItem['notes'] ?? null,
                        'created_by' => $userId,
                        'updated_by' => $userId,
                    ]);
                }
            }
        });
    }

    private function formatAssignments(Collection $records): array
    {
        return $records->map(function ($a) {
            $isStudentAssignment = $a instanceof HsCurriculumAssignment;

            return [
                'id' => $a->id,
                'curriculum_id' => $a->curriculum_id,
                'curriculum_name' => $a->curriculum?->name,
                'curriculum_category_id' => $a->curriculum_category_id,
                'curriculum_category_name' => $a->curriculumCategory?->name,
                'subject_category_id' => $a->subject_category_id,
                'subject_category_name' => $a->subjectCategory?->name,
                'subject_id' => $a->subject_id,
                'subject_name' => $a->subject?->name,
                'subject_code' => $a->subject?->code,
                'notes' => $a->notes,
                'topic_ids' => $a->topics->pluck('id')->values()->all(),
                'topics' => $a->topics->map(fn ($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'code' => $t->code,
                    'grade_level_name' => $t->gradeLevel?->name,
                    'modules' => $isStudentAssignment && $t->relationLoaded('modules')
                        ? $t->modules->map(fn ($m) => [
                            'id' => $m->id,
                            'subject_topic_id' => $m->subject_topic_id,
                            'name' => $m->name,
                            'code' => $m->code,
                            'description' => $m->description,
                            'order' => $m->order,
                        ])->values()->all()
                        : [],
                ])->values()->all(),
                'action_modules' => $isStudentAssignment && $a->relationLoaded('actionModules')
                    ? $a->actionModules->map(fn (HsActionModule $am) => [
                        'id' => $am->id,
                        'subject_topic_id' => $am->subject_topic_id,
                        'subject_topic_module_id' => $am->subject_topic_module_id,
                        'status' => $am->status,
                        'notes' => $am->notes,
                    ])->values()->all()
                    : [],
            ];
        })->values()->all();
    }

    private function getValidTopicsBySubject(array $assignments): Collection
    {
        if (empty($assignments)) {
            return collect();
        }

        $subjectIds = collect($assignments)->pluck('subject_id')->unique()->values();

        return SubjectTopic::whereIn('subject_id', $subjectIds)
            ->get(['id', 'subject_id'])
            ->groupBy('subject_id')
            ->map(fn ($items) => $items->pluck('id')->all());
    }

    private function replaceStudentAssignments(
        Student $student,
        int $academicYearId,
        array $assignments,
        Collection $validTopicsBySubject,
        int $userId
    ): void {
        HsCurriculumAssignment::where('student_id', $student->id)
            ->where('academic_year_id', $academicYearId)
            ->delete();

        foreach ($assignments as $item) {
            $assignment = HsCurriculumAssignment::create([
                'academic_year_id' => $academicYearId,
                'student_id' => $student->id,
                'school_class_id' => $student->current_class_id,
                'curriculum_id' => (int) $item['curriculum_id'],
                'curriculum_category_id' => ! empty($item['curriculum_category_id']) ? (int) $item['curriculum_category_id'] : null,
                'subject_category_id' => ! empty($item['subject_category_id']) ? (int) $item['subject_category_id'] : null,
                'subject_id' => (int) $item['subject_id'],
                'notes' => $item['notes'] ?? null,
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);

            $this->syncTopicsForRecord($assignment, $item, $validTopicsBySubject);
        }
    }

    private function syncTopicsForRecord(
        HsCurriculumAssignment|HsClassCurriculumDefault $record,
        array $item,
        Collection $validTopicsBySubject
    ): void {
        $allowedTopicIds = $validTopicsBySubject->get((int) $item['subject_id'], []);
        $requestedTopicIds = collect($item['topic_ids'] ?? [])
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => in_array($id, $allowedTopicIds, true))
            ->unique()
            ->values();

        if ($requestedTopicIds->isNotEmpty()) {
            $syncPayload = [];
            foreach ($requestedTopicIds as $index => $topicId) {
                $syncPayload[$topicId] = ['order' => $index + 1];
            }
            $record->topics()->sync($syncPayload);
        }
    }
}

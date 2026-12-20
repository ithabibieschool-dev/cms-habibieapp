<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLearningMaterialRequest;
use App\Http\Requests\UpdateLearningMaterialRequest;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\LearningLkpd;
use App\Models\LearningMaterial;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Services\LearningMaterialService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class LearningMaterialController extends Controller
{
    public function __construct(
        protected LearningMaterialService $materialService
    ) {}

    /**
     * Display a listing of the learning materials.
     */
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->query('search'),
            'subject_id' => $request->query('subject_id'),
            'type' => $request->query('type'),
            'grade_level_id' => $request->query('grade_level_id'),
            'school_class_id' => $request->query('school_class_id'),
        ];

        $materials = $this->materialService->getMaterials($filters);
        $stats = $this->materialService->getStats(
            $filters['subject_id'] ? (int) $filters['subject_id'] : null
        );

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);
        $classes = SchoolClass::with('gradeLevel')->orderBy('name')->get(['id', 'name', 'grade_level_id']);

        // Data LKPD Guru (berdasarkan mata pelajaran, materi, modul, dan jadwal)
        $user = $request->user();
        $employee = Employee::where('user_id', $user->id)->first();
        $canManageAllLkpd = $user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Kepala TU',
            'Wakil Kepala Sekolah',
            'Wakil Kurikulum',
            'Tata Kelola Non-Keuangan',
        ]);

        $lkpdFilters = [
            'lkpd_search' => $request->query('lkpd_search'),
            'lkpd_subject_id' => $request->query('lkpd_subject_id'),
            'lkpd_schedule_id' => $request->query('lkpd_schedule_id'),
            'lkpd_date' => $request->query('lkpd_date'),
        ];

        $lkpdQuery = LearningLkpd::with([
            'employee:id,name',
            'user:id,name',
            'subject:id,name,code',
            'topic:id,subject_id,name,code',
            'module:id,subject_topic_id,name,code',
            'schedule.schoolClass:id,name',
            'schedule.subject:id,name,code',
        ]);

        if (! $canManageAllLkpd) {
            $lkpdQuery->where(function ($q) use ($user, $employee) {
                $q->where('user_id', $user->id);
                if ($employee) {
                    $q->orWhere('employee_id', $employee->id);
                }
            });
        }

        if (! empty($lkpdFilters['lkpd_search'])) {
            $term = '%' . trim((string) $lkpdFilters['lkpd_search']) . '%';
            $lkpdQuery->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                    ->orWhere('description', 'like', $term)
                    ->orWhere('file_name', 'like', $term);
            });
        }

        if (! empty($lkpdFilters['lkpd_subject_id'])) {
            $lkpdQuery->where('subject_id', (int) $lkpdFilters['lkpd_subject_id']);
        }

        if (! empty($lkpdFilters['lkpd_schedule_id'])) {
            $lkpdQuery->where('teaching_schedule_id', (int) $lkpdFilters['lkpd_schedule_id']);
        }

        if (! empty($lkpdFilters['lkpd_date'])) {
            $lkpdQuery->whereDate('lesson_date', $lkpdFilters['lkpd_date']);
        }

        $lkpds = $lkpdQuery
            ->orderByRaw('lesson_date IS NULL, lesson_date DESC')
            ->orderByDesc('created_at')
            ->paginate(12, ['*'], 'lkpd_page')
            ->withQueryString();

        $teacherSchedules = Schedule::with(['schoolClass:id,name', 'subject:id,name,code'])
            ->active()
            ->when(! $canManageAllLkpd && $employee, fn ($q) => $q->where('employee_id', $employee->id))
            ->when(! $canManageAllLkpd && ! $employee, fn ($q) => $q->whereRaw('1 = 0'))
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get(['id', 'school_class_id', 'subject_id', 'employee_id', 'day_of_week', 'start_time', 'end_time']);

        $scheduledSubjectIds = $teacherSchedules->pluck('subject_id')->unique()->filter()->values()->all();

        $lkpdSubjects = Subject::where('is_active', true)
            ->when(! $canManageAllLkpd && ! empty($scheduledSubjectIds), fn ($q) => $q->whereIn('id', $scheduledSubjectIds))
            ->with([
                'topics' => fn ($q) => $q->where('is_active', true)->orderBy('order')->orderBy('name'),
                'topics.modules' => fn ($q) => $q->where('is_active', true)->orderBy('order')->orderBy('name'),
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('LMS/Material/Index', [
            'materials' => $materials,
            'stats' => $stats,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'classes' => $classes,
            'filters' => $filters,
            'activeTab' => $request->query('tab', 'materials'),
            'lkpds' => $lkpds,
            'lkpdSubjects' => $lkpdSubjects,
            'teacherSchedules' => $teacherSchedules,
            'lkpdFilters' => $lkpdFilters,
        ]);
    }

    /**
     * Display the specified learning material for interactive study.
     */
    public function show(LearningMaterial $learningMaterial): Response
    {
        $learningMaterial->load([
            'subject.category',
            'schoolClass.gradeLevel',
            'gradeLevel',
            'uploader',
            'branch',
            'items.difficultyLevel',
        ]);

        $branchId = $learningMaterial->school_branch_id
            ?? $learningMaterial->subject?->school_branch_id
            ?? \App\Models\SchoolBranch::first()?->id;

        $difficultyLevels = \App\Models\MaterialDifficultyLevel::where('school_branch_id', $branchId)
            ->where('is_active', true)
            ->orderBy('rank_order')
            ->get();

        return Inertia::render('LMS/Material/Show', [
            'material' => $learningMaterial,
            'difficultyLevels' => $difficultyLevels,
        ]);
    }

    /**
     * Download the attached learning material file safely.
     */
    public function download(LearningMaterial $learningMaterial)
    {
        if (!$learningMaterial->file_path) {
            abort(404, 'Materi pembelajaran ini tidak memiliki berkas lampiran.');
        }

        if (Storage::disk('public')->exists($learningMaterial->file_path)) {
            return Storage::disk('public')->download(
                $learningMaterial->file_path,
                $learningMaterial->file_name ?? basename($learningMaterial->file_path)
            );
        }

        abort(404, 'Berkas fisik materi ajar tidak ditemukan di server.');
    }

    /**
     * Store a newly created learning material in storage.
     */
    public function store(StoreLearningMaterialRequest $request): RedirectResponse
    {
        $this->materialService->createMaterial(
            $request->validated(),
            $request->file('file'),
            $request->user()->id
        );

        return redirect()->back()->with('success', 'Materi ajar berhasil ditambahkan ke repositori.');
    }

    /**
     * Update the specified learning material in storage.
     */
    public function update(UpdateLearningMaterialRequest $request, LearningMaterial $learningMaterial): RedirectResponse
    {
        $this->materialService->updateMaterial(
            $learningMaterial,
            $request->validated(),
            $request->file('file')
        );

        return redirect()->back()->with('success', 'Materi ajar berhasil diperbarui.');
    }

    /**
     * Remove the specified learning material from storage.
     */
    public function destroy(LearningMaterial $learningMaterial): RedirectResponse
    {
        $this->materialService->deleteMaterial($learningMaterial);

        return redirect()->back()->with('success', 'Materi ajar berhasil dihapus dari repositori.');
    }
}

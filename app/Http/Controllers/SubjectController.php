<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBulkSubjectRequest;
use App\Http\Requests\StoreCurriculumRequest;
use App\Http\Requests\StoreSubjectRequest;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Services\AcademicService;
use App\Services\CurriculumCategoryService;
use App\Services\MaterialDifficultyLevelService;
use App\Services\SubjectCategoryService;
use App\Services\SubjectService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubjectController extends Controller
{
    public function __construct(
        protected SubjectService $subjectService,
        protected AcademicService $academicService,
        protected CurriculumCategoryService $curriculumCategoryService,
        protected SubjectCategoryService $categoryService,
        protected MaterialDifficultyLevelService $difficultyService
    ) {}

    /**
     * Display the curriculums and subjects page.
     */
    public function index(Request $request): Response
    {
        $branches = SchoolBranch::select(['id', 'name', 'code', 'type'])->get();
        $selectedBranchId = $request->query('branch_id');
        $selectedBranchId = $selectedBranchId ? (int) $selectedBranchId : ($branches->first()?->id ?? null);

        $curriculums = $this->subjectService->getAllCurriculums();
        $selectedCurriculumId = $request->query('curriculum_id');
        $selectedCurriculumId = $selectedCurriculumId ? (int) $selectedCurriculumId : null;

        $subjects = $this->subjectService->getSubjects($selectedCurriculumId, $selectedBranchId);
        
        $gradeLevelsQuery = \App\Models\GradeLevel::query()->with(['branch', 'topics.levels', 'topics.modules'])->orderBy('level_number');
        if ($selectedBranchId) {
            $gradeLevelsQuery->where(function ($q) use ($selectedBranchId) {
                $q->where('school_branch_id', $selectedBranchId)
                    ->orWhereNull('school_branch_id');
            });
        }
        $gradeLevels = $gradeLevelsQuery->get();

        $selectedGradeLevelId = $request->query('grade_level_id');
        $selectedGradeLevelId = $selectedGradeLevelId ? (int) $selectedGradeLevelId : ($gradeLevels->first()?->id ?? null);

        $curriculumCategories = $this->curriculumCategoryService->getAll($selectedCurriculumId);
        $categories = $this->categoryService->getCategoriesByBranch($selectedBranchId);
        $difficultyLevels = $this->difficultyService->getLevelsByBranch($selectedBranchId);

        $teachers = \App\Models\Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk'])
            ->with(['subjects:id,code,name', 'gradeLevels:id,name', 'topicLevels.topic', 'branches:id,name'])
            ->when($selectedBranchId, function ($q) use ($selectedBranchId) {
                $q->where(function ($sub) use ($selectedBranchId) {
                    $sub->whereHas('branches', fn ($b) => $b->where('school_branches.id', $selectedBranchId))
                        ->orWhereDoesntHave('branches');
                });
            })
            ->orderBy('name')
            ->get();

        $allSubjectsWithTopics = Subject::with(['topics.levels', 'topics.modules'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $subjectTypes = \App\Models\SubjectType::where('is_active', true)
            ->orderBy('order')
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'description', 'order', 'is_active']);

        $activeYearId = \App\Models\AcademicYear::where('is_active', true)->value('id');
        $schoolClasses = \App\Models\SchoolClass::query()
            ->with(['gradeLevel:id,name', 'academicYear:id,name,is_active'])
            ->when($activeYearId, fn ($q) => $q->where('academic_year_id', $activeYearId))
            ->when($selectedBranchId, fn ($q) => $q->where('school_branch_id', $selectedBranchId))
            ->orderBy('name')
            ->get(['id', 'school_branch_id', 'academic_year_id', 'grade_level_id', 'name']);

        return Inertia::render('Curriculum/Index', [
            'branches' => $branches,
            'selectedBranchId' => $selectedBranchId,
            'curriculums' => $curriculums,
            'selectedCurriculumId' => $selectedCurriculumId,
            'curriculumCategories' => $curriculumCategories,
            'subjects' => $subjects,
            'subjectTypes' => $subjectTypes,
            'gradeLevels' => $gradeLevels,
            'schoolClasses' => $schoolClasses,
            'selectedGradeLevelId' => $selectedGradeLevelId,
            'categories' => $categories,
            'difficultyLevels' => $difficultyLevels,
            'teachers' => $teachers,
            'allSubjectsWithTopics' => $allSubjectsWithTopics,
        ]);
    }

    /**
     * Store a new curriculum.
     */
    public function storeCurriculum(StoreCurriculumRequest $request): RedirectResponse
    {
        $this->subjectService->createCurriculum($request->validated());

        return redirect()->back()->with('success', 'Kurikulum baru berhasil ditambahkan.');
    }

    /**
     * Store a new subject.
     */
    public function store(StoreSubjectRequest $request): RedirectResponse
    {
        $this->subjectService->createSubject($request->validated());

        return redirect()->back()->with('success', 'Mata pelajaran berhasil ditambahkan.');
    }

    /**
     * Generate multiple subjects (one per selected grade level / class).
     */
    public function storeBulk(StoreBulkSubjectRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $count = $this->subjectService->createBulkSubjects($validated);

        return redirect()->back()->with('success', "{$count} mata pelajaran berhasil digenerate.");
    }

    /**
     * Update an existing subject.
     */
    public function update(StoreSubjectRequest $request, Subject $subject): RedirectResponse
    {
        $this->subjectService->updateSubject($subject->id, $request->validated());

        return redirect()->back()->with('success', 'Data mata pelajaran berhasil diperbarui.');
    }

    /**
     * Delete a subject.
     */
    public function destroy(Subject $subject): RedirectResponse
    {
        $this->subjectService->deleteSubject($subject->id);

        return redirect()->back()->with('success', 'Mata pelajaran berhasil dihapus.');
    }
}

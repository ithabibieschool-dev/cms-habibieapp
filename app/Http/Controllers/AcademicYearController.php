<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAcademicYearRequest;
use App\Http\Requests\UpdateAcademicYearRequest;
use App\Http\Requests\UpdateQuarterRequest;
use App\Http\Requests\UpdateSemesterRequest;
use App\Models\AcademicQuarter;
use App\Models\AcademicYear;
use App\Models\AdmissionBatch;
use App\Models\ClassEnrollment;
use App\Models\Semester;
use App\Models\StudentInvoice;
use App\Services\AcademicService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AcademicYearController extends Controller
{
    public function __construct(
        protected AcademicService $academicService
    ) {}

    /**
     * Display academic structure overview.
     */
    public function index(Request $request): Response
    {
        $academicYears = $this->academicService->getAllAcademicYears();
        $selectedYearId = $request->query(
            'academic_year_id',
            $academicYears->firstWhere('is_active', true)?->id ?? $academicYears->first()?->id
        );

        $selectedYearId = $selectedYearId ? (int) $selectedYearId : null;
        $selectedBranchId = $request->query('branch_id');
        $selectedBranchId = $selectedBranchId ? (int) $selectedBranchId : null;

        $classes = $selectedYearId
            ? $this->academicService->getClassesForAcademicYear($selectedYearId, $selectedBranchId)
            : collect();

        $gradeLevels = $this->academicService->getAllGradeLevels();
        $branches = app(\App\Services\SchoolBranchService::class)->getAllBranches();
        $teachers = \App\Models\Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk'])
            ->with(['subjects:id,code,name', 'gradeLevels:id,name', 'branches:id,name'])
            ->orderBy('name')
            ->get(['id', 'name', 'nip', 'nuptk', 'type', 'specialization_notes', 'teaching_styles']);
        $subjects = \App\Models\Subject::with([
            'curriculum:id,name,code',
            'category:id,name,code,curriculum_category_id',
            'category.curriculumCategory:id,name,code',
            'gradeLevels:id,name',
        ])
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'school_branch_id', 'subject_category_id', 'curriculum_id', 'code', 'name', 'type', 'hours_per_week']);

        $curriculums = \App\Models\Curriculum::withCount('subjects')
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'description', 'is_active']);

        $curriculumCategories = \App\Models\CurriculumCategory::with('curriculum:id,name,code')
            ->withCount('subjectCategories')
            ->orderBy('order')
            ->get(['id', 'curriculum_id', 'code', 'name', 'order', 'is_active']);

        $subjectTypeUsage = \App\Models\Subject::query()
            ->selectRaw('type, count(*) as total')
            ->groupBy('type')
            ->pluck('total', 'type');

        $subjectTypes = \App\Models\SubjectType::orderBy('order')
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'description', 'order', 'is_active'])
            ->map(function ($st) use ($subjectTypeUsage) {
                $st->subjects_count = (int) ($subjectTypeUsage[$st->code] ?? 0);
                return $st;
            });

        return Inertia::render('Academic/Index', [
            'academicYears' => $academicYears,
            'selectedYearId' => $selectedYearId,
            'selectedBranchId' => $selectedBranchId,
            'classes' => $classes,
            'gradeLevels' => $gradeLevels,
            'branches' => $branches,
            'teachers' => $teachers,
            'subjects' => $subjects,
            'curriculums' => $curriculums,
            'curriculumCategories' => $curriculumCategories,
            'subjectTypes' => $subjectTypes,
        ]);
    }

    /**
     * Store a newly created academic year.
     */
    public function store(StoreAcademicYearRequest $request): RedirectResponse
    {
        $this->academicService->createAcademicYear($request->validated());

        return redirect()->back()->with('success', 'Tahun ajaran berhasil ditambahkan.');
    }

    /**
     * Set the selected academic year as active.
     */
    public function setActive(AcademicYear $academicYear): RedirectResponse
    {
        $this->academicService->setActiveAcademicYear($academicYear->id);

        return redirect()->back()->with('success', 'Tahun ajaran aktif berhasil diperbarui.');
    }

    /**
     * Set the selected semester as active.
     */
    public function setActiveSemester(Semester $semester): RedirectResponse
    {
        $this->academicService->setActiveSemester($semester->id);

        return redirect()->back()->with('success', 'Semester aktif berhasil diperbarui.');
    }

    /**
     * Update the specified academic year.
     */
    public function update(UpdateAcademicYearRequest $request, AcademicYear $academicYear): RedirectResponse
    {
        $validated = $request->validated();

        $this->academicService->updateAcademicYear($academicYear->id, $validated);

        return redirect()->back()->with('success', 'Tahun ajaran berhasil diperbarui.');
    }

    /**
     * Remove the specified academic year from storage.
     */
    public function destroy(AcademicYear $academicYear): RedirectResponse
    {
        if ($academicYear->is_active) {
            return redirect()->back()->with('error', 'Tahun ajaran aktif tidak dapat dihapus. Silakan aktifkan tahun ajaran lain terlebih dahulu.');
        }

        if ($academicYear->schoolClasses()->exists()) {
            return redirect()->back()->with('error', 'Tahun ajaran tidak dapat dihapus karena masih memiliki data rombel/kelas.');
        }

        $hasEnrollments = ClassEnrollment::where('academic_year_id', $academicYear->id)->exists();
        $hasInvoices = StudentInvoice::where('academic_year_id', $academicYear->id)->exists();
        $hasBatches = AdmissionBatch::where('academic_year_id', $academicYear->id)->exists();

        if ($hasEnrollments || $hasInvoices || $hasBatches) {
            return redirect()->back()->with('error', 'Tahun ajaran tidak dapat dihapus karena sudah memiliki riwayat siswa atau data keuangan.');
        }

        $this->academicService->deleteAcademicYear($academicYear->id);

        return redirect()->route('academic.index')->with('success', 'Tahun ajaran berhasil dihapus.');
    }

    /**
     * Update the specified semester.
     */
    public function updateSemester(UpdateSemesterRequest $request, Semester $semester): RedirectResponse
    {
        $validated = $request->validated();

        $this->academicService->updateSemester($semester->id, $validated);

        return redirect()->back()->with('success', 'Data semester berhasil diperbarui.');
    }

    /**
     * Set the selected quarter as active.
     */
    public function setActiveQuarter(AcademicQuarter $quarter): RedirectResponse
    {
        $this->academicService->setActiveQuarter($quarter->id);

        return redirect()->back()->with('success', 'Quarter aktif berhasil diperbarui.');
    }

    /**
     * Update the specified quarter.
     */
    public function updateQuarter(UpdateQuarterRequest $request, AcademicQuarter $quarter): RedirectResponse
    {
        $validated = $request->validated();

        $this->academicService->updateQuarter($quarter->id, $validated);

        return redirect()->back()->with('success', 'Data quarter berhasil diperbarui.');
    }
}

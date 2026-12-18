<?php

namespace App\Http\Controllers;

use App\Http\Requests\CloneSchoolClassesRequest;
use App\Http\Requests\StoreSchoolClassRequest;
use App\Http\Requests\SyncSchoolClassSubjectsRequest;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Services\AcademicService;
use App\Services\SchoolBranchService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolClassController extends Controller
{
    public function __construct(
        protected AcademicService $academicService
    ) {}

    /**
     * Menampilkan direktori kelas beserta detail murid, wali murid, wali kelas, dan jadwal kelas.
     */
    public function index(Request $request): Response
    {
        $academicYearId = $request->query('academic_year_id');
        $branchId = $request->query('branch_id');

        $activeAcademicYear = $academicYearId
            ? AcademicYear::find($academicYearId)
            : (AcademicYear::where('is_active', true)->first() ?? AcademicYear::latest('id')->first());

        $dayOrderSql = "CASE day_of_week WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 ELSE 7 END";

        $classes = SchoolClass::with([
            'academicYear:id,name,is_active',
            'branch:id,name',
            'gradeLevel:id,name',
            'gradeLevels:id,name',
            'homeroomTeacher:id,name,nip,phone,email',
            'subjects:id,code,name',
            'classSubjects:id,school_class_id,subject_id,grade_level_id,hours_per_week,is_active',
            'students' => fn ($q) => $q
                ->where('status', 'aktif')
                ->orderBy('name')
                ->select([
                    'id',
                    'current_class_id',
                    'name',
                    'nis',
                    'nisn',
                    'gender',
                    'learning_type',
                    'phone',
                    'email',
                    'father_name',
                    'father_phone',
                    'mother_name',
                    'mother_phone',
                    'guardian_name',
                    'guardian_phone',
                ]),
            'schedules' => fn ($q) => $q
                ->where('is_active', true)
                ->with(['subject:id,code,name', 'employee:id,name', 'roomDetail:id,name'])
                ->orderByRaw($dayOrderSql)
                ->orderBy('start_time'),
        ])
            ->when($activeAcademicYear, fn ($q) => $q->where('academic_year_id', $activeAcademicYear->id))
            ->when(!empty($branchId), fn ($q) => $q->where('school_branch_id', $branchId))
            ->orderBy('name')
            ->get();

        $allSubjects = \App\Models\Subject::with(['curriculum:id,name,code', 'category:id,name,code'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'school_branch_id', 'subject_category_id', 'curriculum_id', 'code', 'name', 'type', 'hours_per_week']);

        return Inertia::render('Classes/Index', [
            'classes' => $classes,
            'allSubjects' => $allSubjects,
            'academicYears' => AcademicYear::orderByDesc('is_active')->orderByDesc('name')->get(['id', 'name', 'is_active']),
            'activeAcademicYear' => $activeAcademicYear,
            'branches' => app(SchoolBranchService::class)->getAllBranches(),
            'filters' => [
                'academic_year_id' => $activeAcademicYear?->id,
                'branch_id' => $branchId ?? '',
            ],
        ]);
    }

    /**
     * Store a newly created class.
     */
    public function store(StoreSchoolClassRequest $request): RedirectResponse
    {
        $this->academicService->createSchoolClass($request->validated());

        return redirect()->back()->with('success', 'Rombel/Kelas baru berhasil ditambahkan.');
    }

    /**
     * Update the specified class.
     */
    public function update(StoreSchoolClassRequest $request, SchoolClass $class): RedirectResponse
    {
        $this->academicService->updateSchoolClass($class->id, $request->validated());

        return redirect()->back()->with('success', 'Data rombel/kelas berhasil diperbarui.');
    }

    /**
     * Remove the specified class.
     */
    public function destroy(SchoolClass $class): RedirectResponse
    {
        try {
            $this->academicService->deleteSchoolClass($class->id);

            return redirect()->back()->with('success', 'Rombel/Kelas berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Clone classes from another academic year.
     */
    public function clone(CloneSchoolClassesRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $result = $this->academicService->cloneClasses($validated);

        $msg = "Proses kloning selesai. {$result['copied']} rombel baru berhasil disalin";
        if ($result['updated'] > 0) {
            $msg .= ", {$result['updated']} rombel diperbarui";
        }
        if ($result['skipped'] > 0) {
            $msg .= ", {$result['skipped']} dilewati karena sudah ada";
        }
        $msg .= '.';

        return redirect()->back()->with('success', $msg);
    }

    /**
     * Sinkronisasi mata pelajaran khusus untuk rombel/kelas.
     */
    public function syncSubjects(SyncSchoolClassSubjectsRequest $request, SchoolClass $class): RedirectResponse
    {
        $validated = $request->validated();

        app(\App\Services\AcademicPlacementService::class)->syncClassSubjects($class, $validated['items']);

        return redirect()->back()->with('success', "Daftar mata pelajaran kelas {$class->name} berhasil diperbarui.");
    }

    /**
     * Isi otomatis mapel kelas berdasarkan tingkatan (grade levels) pada kelas tersebut.
     */
    public function autofillSubjects(SchoolClass $class): RedirectResponse
    {
        $added = app(\App\Services\AcademicPlacementService::class)->autofillClassSubjectsFromGrades($class);

        return redirect()->back()->with(
            'success',
            $added > 0
                ? "{$added} mata pelajaran berhasil diisi otomatis dari tingkatan kelas."
                : 'Semua mata pelajaran dari tingkatan kelas sudah terdaftar di kelas ini.'
        );
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreIepGoalRequest;
use App\Http\Requests\StoreIepRequest;
use App\Http\Requests\UpdateIepGoalRequest;
use App\Http\Requests\UpdateIepRequest;
use App\Models\AcademicYear;
use App\Models\IepGoal;
use App\Models\IndividualizedEducationPlan;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Models\User;
use App\Services\IepService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IepController extends Controller
{
    public function __construct(
        protected IepService $iepService
    ) {}

    /**
     * Display a listing of Individualized Education Plans (IEP).
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status', 'learning_style']);
        $ieps = $this->iepService->getIepList($filters, 10);
        $stats = $this->iepService->getStats();

        // Data untuk formulir pembuatan IEP baru
        $students = Student::where('status', 'aktif')
            ->orderBy('name')
            ->get(['id', 'name', 'nisn', 'learning_type', 'current_class_id']);

        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $semesters = Semester::all();
        $mentors = User::orderBy('name')->get(['id', 'name', 'email']);
        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('LMS/Iep/Index', [
            'ieps' => $ieps,
            'stats' => $stats,
            'filters' => $filters,
            'students' => $students,
            'academicYears' => $academicYears,
            'semesters' => $semesters,
            'mentors' => $mentors,
            'subjects' => $subjects,
        ]);
    }

    /**
     * Store a newly created IEP document.
     */
    public function store(StoreIepRequest $request): RedirectResponse
    {
        $iep = $this->iepService->createIep($request->validated());

        return redirect()->route('ieps.show', $iep->id)
            ->with('success', 'Rencana Pendidikan Individual (IEP) berhasil disusun.');
    }

    /**
     * Display the specified IEP detail and goal roadmap.
     */
    public function show(IndividualizedEducationPlan $iep): Response
    {
        $iepDetail = $this->iepService->getIepDetail($iep);

        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $semesters = Semester::all();
        $mentors = User::orderBy('name')->get(['id', 'name', 'email']);
        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('LMS/Iep/Show', [
            'iepData' => $iepDetail,
            'academicYears' => $academicYears,
            'semesters' => $semesters,
            'mentors' => $mentors,
            'subjects' => $subjects,
        ]);
    }

    /**
     * Update the specified IEP document.
     */
    public function update(UpdateIepRequest $request, IndividualizedEducationPlan $iep): RedirectResponse
    {
        $this->iepService->updateIep($iep, $request->validated());

        return redirect()->back()->with('success', 'Dokumen IEP berhasil diperbarui.');
    }

    /**
     * Remove the specified IEP document.
     */
    public function destroy(IndividualizedEducationPlan $iep): RedirectResponse
    {
        $this->iepService->deleteIep($iep);

        return redirect()->route('ieps.index')->with('success', 'Dokumen IEP berhasil dihapus.');
    }

    /**
     * Store a new goal inside an IEP document.
     */
    public function storeGoal(StoreIepGoalRequest $request, IndividualizedEducationPlan $iep): RedirectResponse
    {
        $this->iepService->addGoal($iep, $request->validated());

        return redirect()->back()->with('success', 'Sasaran target pembelajaran baru berhasil ditambahkan ke IEP.');
    }

    /**
     * Update an IEP goal.
     */
    public function updateGoal(UpdateIepGoalRequest $request, IepGoal $goal): RedirectResponse
    {
        $this->iepService->updateGoal($goal, $request->validated());

        return redirect()->back()->with('success', 'Target capaian IEP berhasil diperbarui.');
    }

    /**
     * Remove an IEP goal.
     */
    public function destroyGoal(IepGoal $goal): RedirectResponse
    {
        $this->iepService->deleteGoal($goal);

        return redirect()->back()->with('success', 'Target capaian IEP berhasil dihapus.');
    }
}

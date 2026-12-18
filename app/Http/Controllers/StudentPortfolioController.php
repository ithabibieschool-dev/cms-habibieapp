<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReviewPortfolioRequest;
use App\Http\Requests\StorePortfolioRequest;
use App\Http\Requests\UpdatePortfolioRequest;
use App\Models\AcademicYear;
use App\Models\IepGoal;
use App\Models\Student;
use App\Models\StudentPortfolio;
use App\Models\Subject;
use App\Services\PortfolioService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentPortfolioController extends Controller
{
    public function __construct(
        protected PortfolioService $portfolioService
    ) {}

    /**
     * Display portfolio gallery and activity logs.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $filters = $request->only(['search', 'student_id', 'category', 'status', 'is_featured']);

        if ($user && ($user->hasRole('Siswa') || !$user->can('lms.portfolio.manage'))) {
            $ownStudentId = Student::where('user_id', $user->id)->value('id');
            $filters['student_id'] = $ownStudentId ?? 0;
        }

        $portfolios = $this->portfolioService->getPortfolios($filters, 9);
        $stats = $this->portfolioService->getStats();

        $studentsQuery = Student::where('status', 'aktif')->orderBy('name');
        if ($user && ($user->hasRole('Siswa') || !$user->can('lms.portfolio.manage'))) {
            $studentsQuery->where('user_id', $user->id);
        }
        $students = $studentsQuery->get(['id', 'name', 'nisn', 'learning_type', 'current_class_id']);

        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $subjects = Subject::where('is_active', true)->orderBy('name')->get();

        // Ambil IEP Goals aktif untuk relasi
        $iepGoals = IepGoal::with('iep.student')
            ->whereIn('status', ['belum_mulai', 'dalam_proses', 'perlu_penyesuaian'])
            ->get(['id', 'iep_id', 'title', 'category']);

        return Inertia::render('LMS/Portfolio/Index', [
            'portfolios' => $portfolios,
            'stats' => $stats,
            'filters' => $filters,
            'students' => $students,
            'academicYears' => $academicYears,
            'subjects' => $subjects,
            'iepGoals' => $iepGoals,
        ]);
    }

    /**
     * Store a newly created portfolio entry.
     */
    public function store(StorePortfolioRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        if ($user && ($user->hasRole('Siswa') || !$user->can('lms.portfolio.manage'))) {
            $student = Student::where('user_id', $user->id)->first();
            if (!$student) {
                abort(403, 'Data siswa tidak ditemukan untuk akun ini.');
            }
            $validated['student_id'] = $student->id;
            $validated['status'] = 'draft';
            $validated['is_featured'] = false;
        }

        $this->portfolioService->createPortfolio(
            $validated,
            $request->file('file')
        );

        return redirect()->back()->with('success', 'Dokumentasi karya portofolio mandiri berhasil diunggah.');
    }

    /**
     * Display the specified portfolio item.
     */
    public function show(Request $request, StudentPortfolio $portfolio): Response
    {
        $user = $request->user();
        if ($user && ($user->hasRole('Siswa') || !$user->can('lms.portfolio.manage'))) {
            $student = Student::where('user_id', $user->id)->first();
            if (!$student || $portfolio->student_id !== $student->id) {
                abort(403, 'Anda tidak berhak melihat portofolio siswa lain.');
            }
        }

        $portfolio->load([
            'student.currentClass',
            'subject',
            'iepGoal.iep',
            'reviewer',
            'academicYear',
        ]);

        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $subjects = Subject::where('is_active', true)->orderBy('name')->get();
        $iepGoals = IepGoal::where('status', '!=', 'tercapai')->get(['id', 'title', 'category']);

        return Inertia::render('LMS/Portfolio/Show', [
            'portfolio' => $portfolio,
            'academicYears' => $academicYears,
            'subjects' => $subjects,
            'iepGoals' => $iepGoals,
        ]);
    }

    /**
     * Update the specified portfolio entry.
     */
    public function update(UpdatePortfolioRequest $request, StudentPortfolio $portfolio): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        if ($user && ($user->hasRole('Siswa') || !$user->can('lms.portfolio.manage'))) {
            $student = Student::where('user_id', $user->id)->first();
            if (!$student || $portfolio->student_id !== $student->id) {
                abort(403, 'Anda tidak berhak mengubah portofolio ini.');
            }
            $validated['student_id'] = $student->id;
            unset($validated['status'], $validated['is_featured']);
        }

        $this->portfolioService->updatePortfolio(
            $portfolio,
            $validated,
            $request->file('file')
        );

        return redirect()->back()->with('success', 'Dokumentasi karya portofolio berhasil diperbarui.');
    }

    /**
     * Remove the specified portfolio item.
     */
    public function destroy(Request $request, StudentPortfolio $portfolio): RedirectResponse
    {
        $user = $request->user();
        if ($user && ($user->hasRole('Siswa') || !$user->can('lms.portfolio.manage'))) {
            $student = Student::where('user_id', $user->id)->first();
            if (!$student || $portfolio->student_id !== $student->id) {
                abort(403, 'Anda tidak berhak menghapus portofolio ini.');
            }
        }

        $this->portfolioService->deletePortfolio($portfolio);

        return redirect()->route('portfolios.index')->with('success', 'Karya portofolio berhasil dihapus.');
    }

    /**
     * Review, validate, and give teacher feedback on portfolio item.
     */
    public function review(ReviewPortfolioRequest $request, StudentPortfolio $portfolio): RedirectResponse
    {
        $this->portfolioService->reviewPortfolio(
            $portfolio,
            $request->validated(),
            $request->user()->id
        );

        return redirect()->back()->with('success', 'Validasi dan umpan balik pembimbing berhasil disimpan.');
    }
}

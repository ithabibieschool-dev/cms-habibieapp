<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveMentoringNotesRequest;
use App\Http\Requests\StoreMentoringSessionRequest;
use App\Http\Requests\UpdateMentoringSessionRequest;
use App\Models\AcademicYear;
use App\Models\MentoringSession;
use App\Models\Student;
use App\Models\User;
use App\Services\MentoringSessionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MentoringSessionController extends Controller
{
    public function __construct(
        protected MentoringSessionService $sessionService
    ) {}

    /**
     * Display a listing of mentoring sessions.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isStudentOnly = $user && $user->hasRole('Siswa') && !$user->can('lms.mentoring.manage');

        $filters = $request->only(['search', 'student_id', 'mentor_id', 'status', 'session_type', 'date']);
        if ($isStudentOnly) {
            $ownStudentId = Student::where('user_id', $user->id)->value('id');
            $filters['student_id'] = $ownStudentId ?? 0;
        }

        $sessions = $this->sessionService->getSessions($filters, 10);
        $stats = $this->sessionService->getStats();

        $studentsQuery = Student::where('status', 'aktif')->orderBy('name');
        if ($isStudentOnly) {
            $studentsQuery->where('user_id', $user->id);
        }
        $students = $studentsQuery->get(['id', 'name', 'nisn', 'learning_type', 'current_class_id']);

        $mentors = User::orderBy('name')->get(['id', 'name', 'email']);
        $academicYears = AcademicYear::orderByDesc('start_date')->get();

        return Inertia::render('LMS/Mentoring/Index', [
            'sessions' => $sessions,
            'stats' => $stats,
            'filters' => $filters,
            'students' => $students,
            'mentors' => $mentors,
            'academicYears' => $academicYears,
        ]);
    }

    /**
     * Store a newly created mentoring session.
     */
    public function store(StoreMentoringSessionRequest $request): RedirectResponse
    {
        $this->sessionService->createSession($request->validated());

        return redirect()->back()->with('success', 'Jadwal sesi konsultasi mentoring 1-on-1 berhasil dibuat.');
    }

    /**
     * Display the specified mentoring session detail.
     */
    public function show(Request $request, MentoringSession $mentoringSession): Response
    {
        $user = $request->user();
        if ($user && $user->hasRole('Siswa') && !$user->can('lms.mentoring.manage')) {
            $ownStudentId = Student::where('user_id', $user->id)->value('id');
            if (!$ownStudentId || $mentoringSession->student_id !== $ownStudentId) {
                abort(403, 'Anda tidak berhak melihat sesi mentoring siswa lain.');
            }
        }

        $mentoringSession->load([
            'student.currentClass',
            'mentor',
            'academicYear',
        ]);

        $mentors = User::orderBy('name')->get(['id', 'name', 'email']);
        $academicYears = AcademicYear::orderByDesc('start_date')->get();

        return Inertia::render('LMS/Mentoring/Show', [
            'session' => $mentoringSession,
            'mentors' => $mentors,
            'academicYears' => $academicYears,
        ]);
    }

    /**
     * Update the specified mentoring session.
     */
    public function update(UpdateMentoringSessionRequest $request, MentoringSession $mentoringSession): RedirectResponse
    {
        $this->sessionService->updateSession($mentoringSession, $request->validated());

        return redirect()->back()->with('success', 'Jadwal sesi mentoring berhasil diperbarui.');
    }

    /**
     * Remove the specified mentoring session.
     */
    public function destroy(MentoringSession $mentoringSession): RedirectResponse
    {
        $this->sessionService->deleteSession($mentoringSession);

        return redirect()->route('mentoring.index')->with('success', 'Sesi mentoring berhasil dihapus.');
    }

    /**
     * Save mentor consultation notes and action items.
     */
    public function saveNotes(SaveMentoringNotesRequest $request, MentoringSession $mentoringSession): RedirectResponse
    {
        $this->sessionService->saveNotes($mentoringSession, $request->validated());

        return redirect()->back()->with('success', 'Notula evaluasi mentoring dan tindak lanjut berhasil disimpan.');
    }
}

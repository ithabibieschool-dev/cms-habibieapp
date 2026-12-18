<?php

namespace App\Http\Controllers;

use App\Http\Requests\BulkStudentGradeRequest;
use App\Http\Requests\StoreAssessmentRequest;
use App\Http\Requests\UpdateAssessmentRequest;
use App\Models\Assessment;
use App\Models\Employee;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Subject;
use App\Services\GradebookService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GradebookController extends Controller
{
    public function __construct(
        protected GradebookService $gradebookService
    ) {}

    /**
     * Display the gradebook matrix and analytics.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isRestricted = $user?->isRestrictedTeacher();
        $employee = $isRestricted ? $user->employee : null;

        $classQuery = SchoolClass::with(['gradeLevel', 'academicYear'])->orderBy('name');
        $subjectQuery = Subject::where('is_active', true)->orderBy('name');

        if ($isRestricted && $employee) {
            $allowedClassIds = $employee->getAuthorizedClassIds();
            $allowedSubjectIds = $employee->getAuthorizedSubjectIds();

            $classQuery->whereIn('id', $allowedClassIds);
            $subjectQuery->whereIn('id', $allowedSubjectIds);
        }

        $classes = $classQuery->get();
        $subjects = $subjectQuery->get(['id', 'code', 'name', 'type']);

        $semesters = Semester::with('academicYear')->orderBy('id')->get();
        $activeSemester = $semesters->firstWhere('is_active', true) ?? $semesters->first();

        $selectedClassId = (int) $request->query('class_id', 0);
        if ($classes->isNotEmpty() && (!$selectedClassId || !$classes->contains('id', $selectedClassId))) {
            $selectedClassId = $classes->first()->id;
        }

        $selectedSubjectId = (int) $request->query('subject_id', 0);
        if ($subjects->isNotEmpty() && (!$selectedSubjectId || !$subjects->contains('id', $selectedSubjectId))) {
            $selectedSubjectId = $subjects->first()->id;
        }

        $selectedSemesterId = $request->query('semester_id')
            ? (int) $request->query('semester_id')
            : ($activeSemester?->id ?? null);

        $teachers = Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah'])
            ->orderBy('name')
            ->get(['id', 'name']);

        $gradebookData = null;
        if ($selectedClassId > 0 && $selectedSubjectId > 0) {
            $gradebookData = $this->gradebookService->getGradebook(
                $selectedClassId,
                $selectedSubjectId,
                $selectedSemesterId
            );
        }

        return Inertia::render('Gradebook/Index', [
            'classes' => $classes,
            'subjects' => $subjects,
            'semesters' => $semesters,
            'teachers' => $teachers,
            'selectedClassId' => $selectedClassId,
            'selectedSubjectId' => $selectedSubjectId,
            'selectedSemesterId' => $selectedSemesterId,
            'gradebookData' => $gradebookData,
        ]);
    }

    /**
     * Store a new assessment component.
     */
    public function storeAssessment(StoreAssessmentRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $classId = (int) $validated['school_class_id'];
        $subjectId = (int) $validated['subject_id'];

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canTeachSubjectInClass($classId, $subjectId)) {
                abort(403, 'Anda tidak memiliki hak akses untuk menambah komponen nilai pada rombel/mata pelajaran ini.');
            }
        }

        $teacher = Employee::where('user_id', $user?->id)->first();

        $this->gradebookService->createAssessment(
            $validated,
            $teacher?->id
        );

        return redirect()->back()->with('success', 'Komponen penilaian berhasil ditambahkan ke Buku Nilai.');
    }

    /**
     * Update an assessment component.
     */
    public function updateAssessment(UpdateAssessmentRequest $request, Assessment $assessment): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canTeachSubjectInClass((int) $assessment->school_class_id, (int) $assessment->subject_id)) {
                abort(403, 'Anda tidak memiliki hak akses untuk mengubah komponen nilai ini.');
            }
        }

        $this->gradebookService->updateAssessment($assessment, $request->validated());

        return redirect()->back()->with('success', 'Komponen penilaian berhasil diperbarui.');
    }

    /**
     * Delete an assessment component.
     */
    public function destroyAssessment(Assessment $assessment): RedirectResponse
    {
        $user = auth()->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canTeachSubjectInClass((int) $assessment->school_class_id, (int) $assessment->subject_id)) {
                abort(403, 'Anda tidak memiliki hak akses untuk menghapus komponen nilai ini.');
            }
        }

        $this->gradebookService->deleteAssessment($assessment);

        return redirect()->back()->with('success', 'Komponen penilaian berhasil dihapus.');
    }

    /**
     * Save student grades for an assessment.
     */
    public function updateGrades(BulkStudentGradeRequest $request, Assessment $assessment): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canTeachSubjectInClass((int) $assessment->school_class_id, (int) $assessment->subject_id)) {
                abort(403, 'Anda tidak memiliki hak akses untuk menginput nilai pada rombel/mata pelajaran ini.');
            }
        }

        $count = $this->gradebookService->saveBulkGrades(
            $assessment,
            $request->validated()['grades']
        );

        return redirect()->back()->with('success', "Nilai {$count} siswa berhasil disimpan.");
    }

    /**
     * Sinkronisasi persentase kehadiran siswa ke komponen penilaian ini.
     */
    public function syncAttendance(Request $request, Assessment $assessment): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canTeachSubjectInClass((int) $assessment->school_class_id, (int) $assessment->subject_id)) {
                abort(403, 'Anda tidak memiliki hak akses untuk menyinkronkan kehadiran pada mata pelajaran ini.');
            }
        }

        $count = $this->gradebookService->syncAttendanceGrades($assessment);

        return redirect()->back()->with('success', "Persentase kehadiran {$count} siswa berhasil disinkronkan ke komponen nilai.");
    }
}

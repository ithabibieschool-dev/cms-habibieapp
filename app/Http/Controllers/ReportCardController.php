<?php

namespace App\Http\Controllers;

use App\Http\Requests\BatchSaveSubjectGradesRequest;
use App\Http\Requests\GetReportCardSubjectGradesRequest;
use App\Http\Requests\LockReportCardSnapshotRequest;
use App\Http\Requests\SaveReportNotesRequest;
use App\Http\Requests\UpdateReportCardSettingsRequest;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Services\ReportCardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportCardController extends Controller
{
    public function __construct(
        protected ReportCardService $reportCardService
    ) {}

    /**
     * Display a listing of student report cards for a class.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isRestricted = $user?->isRestrictedTeacher();
        $employee = $isRestricted ? $user->employee : null;

        $homeroomClassIds = [];
        $authorizedClassIds = [];

        if ($isRestricted) {
            if ($employee) {
                $homeroomClassIds = $employee->homeroomClasses()->pluck('id')->all();
                $authorizedClassIds = $employee->getAuthorizedClassIds();
            }

            $homeroomClasses = SchoolClass::with(['gradeLevel', 'academicYear', 'homeroomTeacher'])
                ->whereIn('id', $homeroomClassIds ?: [0])
                ->orderBy('name')
                ->get();

            $classes = SchoolClass::with(['gradeLevel', 'academicYear', 'homeroomTeacher'])
                ->whereIn('id', $authorizedClassIds ?: [0])
                ->orderBy('name')
                ->get();
        } else {
            $classes = SchoolClass::with(['gradeLevel', 'academicYear', 'homeroomTeacher'])
                ->orderBy('name')
                ->get();
            $homeroomClasses = $classes;
        }

        $canManageHomeroom = !$isRestricted || $homeroomClasses->isNotEmpty();
        $canManageSettings = !$isRestricted;

        $semesters = Semester::with('academicYear')->orderBy('id')->get();
        $activeSemester = $semesters->firstWhere('is_active', true) ?? $semesters->first();

        $requestedClassId = (int) $request->query('class_id', 0);
        $requestedTab = $request->query('tab');
        $preferHomeroom = $canManageHomeroom && $requestedTab !== 'subject';
        $defaultClassPool = $preferHomeroom ? $homeroomClasses : $classes;

        if ($requestedClassId > 0 && $classes->contains('id', $requestedClassId)) {
            $selectedClassId = $requestedClassId;
        } else {
            $selectedClassId = $defaultClassPool->first()?->id ?? $classes->first()?->id ?? 0;
        }

        $selectedSemesterId = $request->query('semester_id')
            ? (int) $request->query('semester_id')
            : ($activeSemester?->id ?? null);

        $subjectsQuery = Subject::where('is_active', true)
            ->orderBy('order')
            ->orderBy('name');

        if ($isRestricted) {
            if ($employee && $selectedClassId > 0) {
                if (!$employee->isHomeroomTeacherOf($selectedClassId)) {
                    $allowedSubjectIds = $employee->getAuthorizedSubjectIds($selectedClassId);
                    $subjectsQuery->whereIn('id', $allowedSubjectIds ?: [0]);
                }
            } else {
                $subjectsQuery->whereRaw('1 = 0');
            }
        }

        $subjects = $subjectsQuery->get();

        $requestedSubjectId = (int) $request->query('subject_id', 0);
        $selectedSubjectId = ($requestedSubjectId > 0 && $subjects->contains('id', $requestedSubjectId))
            ? $requestedSubjectId
            : ($subjects->first()?->id ?? 0);

        $overviewData = null;
        if ($selectedClassId > 0 && (!$isRestricted || in_array($selectedClassId, $homeroomClassIds, true))) {
            $overviewData = $this->reportCardService->getClassReportsOverview(
                $selectedClassId,
                $selectedSemesterId
            );
        }

        $subjectGradingData = null;
        if (
            $selectedClassId > 0 &&
            $selectedSubjectId > 0 &&
            $selectedSemesterId > 0 &&
            (!$isRestricted || ($employee && $employee->canManageGradeFor($selectedClassId, $selectedSubjectId)))
        ) {
            $subjectGradingData = $this->reportCardService->getSubjectGradesForClass(
                $selectedClassId,
                $selectedSubjectId,
                $selectedSemesterId
            );
        }

        $settings = $this->reportCardService->getReportCardSettings();

        return Inertia::render('ReportCard/Index', [
            'classes' => $classes,
            'homeroomClasses' => $homeroomClasses,
            'semesters' => $semesters,
            'subjects' => $subjects,
            'selectedClassId' => $selectedClassId,
            'selectedSemesterId' => $selectedSemesterId,
            'selectedSubjectId' => $selectedSubjectId,
            'overviewData' => $overviewData,
            'subjectGradingData' => $subjectGradingData,
            'settings' => $settings,
            'canManageHomeroom' => $canManageHomeroom,
            'canManageSettings' => $canManageSettings,
        ]);
    }

    /**
     * JSON endpoint to fetch subject grades for async tab updates.
     */
    public function getSubjectGrades(GetReportCardSubjectGradesRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canManageGradeFor((int) $validated['class_id'], (int) $validated['subject_id'])) {
                abort(403, 'Anda tidak memiliki hak akses untuk melihat nilai pada kelas/mata pelajaran ini.');
            }
        }

        $data = $this->reportCardService->getSubjectGradesForClass(
            (int) $validated['class_id'],
            (int) $validated['subject_id'],
            (int) $validated['semester_id']
        );

        return response()->json($data);
    }

    /**
     * Batch save subject grades (submitted by subject teacher or admin).
     */
    public function batchSaveSubjectGrades(BatchSaveSubjectGradesRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canManageGradeFor((int) $validated['school_class_id'], (int) $validated['subject_id'])) {
                abort(403, 'Anda tidak memiliki hak akses untuk menyimpan nilai pada kelas/mata pelajaran ini.');
            }
        }

        $teacherId = $user?->employee?->id;

        $savedCount = $this->reportCardService->batchSaveSubjectGrades(
            (int) $validated['school_class_id'],
            (int) $validated['subject_id'],
            (int) $validated['semester_id'],
            $teacherId,
            $validated['grades'],
            false
        );

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Berhasil menyimpan nilai untuk {$savedCount} siswa.",
            ]);
        }

        return redirect()->back()->with('success', "Berhasil menyimpan nilai untuk {$savedCount} siswa.");
    }

    /**
     * Save report card settings (National & School config, aspects, default paper size).
     */
    public function saveSettings(UpdateReportCardSettingsRequest $request): RedirectResponse
    {
        if ($request->user()?->isRestrictedTeacher()) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengubah pengaturan format rapor.');
        }

        $this->reportCardService->saveReportCardSettings($request->validated('settings'));

        return redirect()->back()->with('success', 'Pengaturan format komponen rapor berhasil disimpan.');
    }

    /**
     * Show printable / digital report card view for a single student.
     */
    public function show(Request $request, Student $student): Response
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$student->current_class_id || !$employee->isHomeroomTeacherOf((int) $student->current_class_id)) {
                abort(403, 'Anda hanya dapat mengelola rapor siswa pada kelas yang Anda ampu sebagai wali kelas.');
            }
        }
        $semesterId = $request->query('semester_id')
            ? (int) $request->query('semester_id')
            : Semester::where('is_active', true)->first()?->id ?? Semester::first()?->id;

        $format = $request->query('format', 'nasional');
        if (!in_array($format, ['nasional', 'sekolah'])) {
            $format = 'nasional';
        }

        $paper = $request->query('paper', 'A4');
        if (!in_array($paper, ['A4', 'F4'])) {
            $paper = 'A4';
        }

        $reportData = $this->reportCardService->generateStudentReport(
            $student->id,
            $semesterId,
            false,
            $format,
            $paper
        );

        return Inertia::render('ReportCard/Show', [
            'reportData' => $reportData,
        ]);
    }

    /**
     * Save student report notes and publish status.
     */
    public function saveNotes(SaveReportNotesRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            $student = Student::findOrFail((int) $validated['student_id']);
            if (!$employee || !$student->current_class_id || !$employee->isHomeroomTeacherOf((int) $student->current_class_id)) {
                abort(403, 'Anda hanya dapat menyimpan catatan rapor untuk siswa pada kelas wali Anda.');
            }
        }

        $this->reportCardService->saveStudentReportNotes(
            (int) $validated['student_id'],
            (int) $validated['semester_id'],
            $validated
        );

        return redirect()->back()->with('success', 'Catatan rapor siswa berhasil disimpan.');
    }

    /**
     * Kunci arsip (snapshot) rapor siswa agar tidak berubah saat kurikulum masa depan dimodifikasi.
     */
    public function lockSnapshot(LockReportCardSnapshotRequest $request, Student $student): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$student->current_class_id || !$employee->isHomeroomTeacherOf((int) $student->current_class_id)) {
                abort(403, 'Anda hanya dapat mengunci arsip rapor siswa pada kelas wali Anda.');
            }
        }

        $validated = $request->validated();

        $this->reportCardService->lockStudentReportSnapshot(
            $student->id,
            (int) $validated['semester_id'],
            $request->user()?->id
        );

        return redirect()->back()->with('success', 'Arsip rapor siswa berhasil dikunci (Snapshot permanen).');
    }
}
